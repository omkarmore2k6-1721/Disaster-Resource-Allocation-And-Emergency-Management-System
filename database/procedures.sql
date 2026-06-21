-- Stored Procedures for Disaster Resource Allocation & Emergency Management System

USE disaster_management;

DELIMITER //

-- 1. allocate_resource
-- ACID transaction to check availability, allocate resources, and update the request status.
CREATE PROCEDURE allocate_resource(
    IN p_request_id INT,
    IN p_volunteer_id INT
)
BEGIN
    DECLARE v_status VARCHAR(50);
    DECLARE v_all_available BOOLEAN DEFAULT TRUE;
    DECLARE done INT DEFAULT FALSE;
    DECLARE v_resource_id INT;
    DECLARE v_quantity_requested INT;
    DECLARE v_available_quantity INT;
    DECLARE v_allocation_id INT;

    -- Cursor to iterate through all items requested in this specific request
    DECLARE cur_items CURSOR FOR 
        SELECT resource_id, quantity_requested 
        FROM request_items 
        WHERE request_id = p_request_id;
        
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = TRUE;

    -- SQL exception handler for rollback
    DECLARE EXIT HANDLER FOR SQLEXCEPTION 
    BEGIN
        ROLLBACK;
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Transaction failed. Rolled back.';
    END;

    START TRANSACTION;

    -- Check if request exists and is pending
    SELECT status INTO v_status FROM requests WHERE request_id = p_request_id FOR UPDATE;
    
    IF v_status != 'Pending' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Request is not pending.';
    END IF;

    -- First pass: Check if ALL requested items are available
    OPEN cur_items;
    check_loop: LOOP
        FETCH cur_items INTO v_resource_id, v_quantity_requested;
        IF done THEN
            LEAVE check_loop;
        END IF;

        SELECT available_quantity INTO v_available_quantity 
        FROM resources 
        WHERE resource_id = v_resource_id FOR UPDATE;

        IF v_available_quantity < v_quantity_requested THEN
            SET v_all_available = FALSE;
        END IF;
    END LOOP;
    CLOSE cur_items;

    IF NOT v_all_available THEN
        ROLLBACK;
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Insufficient resources for one or more items. Rolled back.';
    END IF;

    -- Second pass: Deduct inventory and create allocation records
    SET done = FALSE;
    
    -- Create the master allocation record
    INSERT INTO allocations (request_id, status) VALUES (p_request_id, 'Dispatched');
    SET v_allocation_id = LAST_INSERT_ID();

    OPEN cur_items;
    allocate_loop: LOOP
        FETCH cur_items INTO v_resource_id, v_quantity_requested;
        IF done THEN
            LEAVE allocate_loop;
        END IF;

        -- Create the allocation item
        INSERT INTO allocation_items (allocation_id, resource_id, allocated_quantity) 
        VALUES (v_allocation_id, v_resource_id, v_quantity_requested);

        -- Note: Deducting resource quantity is handled by Trigger 1 automatically upon allocation_items INSERT.
        -- But since user prompt requested it via procedure/trigger mix, let's keep Trigger 1 focused on AFTER INSERT ON allocation_items
        
    END LOOP;
    CLOSE cur_items;

    -- Update request status
    UPDATE requests SET status = 'Approved' WHERE request_id = p_request_id;

    -- Create delivery record assigned to the volunteer
    INSERT INTO deliveries (allocation_id, volunteer_id, status)
    VALUES (v_allocation_id, p_volunteer_id, 'En_Route');

    COMMIT;
END //


-- 2. generate_disaster_report
-- Generates a summary for a specific disaster
CREATE PROCEDURE generate_disaster_report(
    IN p_disaster_id INT
)
BEGIN
    SELECT 
        d.name AS disaster_name,
        d.severity,
        d.location,
        COUNT(DISTINCT v.victim_id) AS total_victims,
        COUNT(DISTINCT r.request_id) AS total_requests,
        SUM(CASE WHEN r.status = 'Approved' THEN 1 ELSE 0 END) AS approved_requests,
        SUM(CASE WHEN r.status = 'Pending' THEN 1 ELSE 0 END) AS pending_requests
    FROM 
        disasters d
    LEFT JOIN 
        victims v ON d.disaster_id = v.disaster_id
    LEFT JOIN 
        requests r ON d.disaster_id = r.disaster_id
    WHERE 
        d.disaster_id = p_disaster_id
    GROUP BY 
        d.disaster_id;
END //

DELIMITER ;
