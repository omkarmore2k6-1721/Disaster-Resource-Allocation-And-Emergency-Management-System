-- Database Triggers for Disaster Resource Allocation & Emergency Management System

USE disaster_management;

DELIMITER //

-- ==========================================
-- Trigger 1: After resource allocation (allocation_items insert)
-- Reduces available resource quantity and creates an audit log
-- ==========================================
CREATE TRIGGER after_allocation_item_insert
AFTER INSERT ON allocation_items
FOR EACH ROW
BEGIN
    -- Reduce available quantity
    UPDATE resources 
    SET available_quantity = available_quantity - NEW.allocated_quantity
    WHERE resource_id = NEW.resource_id;

    -- Create audit log
    INSERT INTO audit_logs (action, table_name, record_id, new_values)
    VALUES (
        'ALLOCATION', 
        'resources', 
        NEW.resource_id, 
        JSON_OBJECT('quantity_deducted', NEW.allocated_quantity, 'allocation_id', NEW.allocation_id)
    );
END //


-- ==========================================
-- Trigger 2: Prevent shelter over-capacity
-- Runs before updating shelters directly, or updating victims
-- ==========================================
CREATE TRIGGER before_shelter_update
BEFORE UPDATE ON shelters
FOR EACH ROW
BEGIN
    IF NEW.current_occupancy > NEW.capacity THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Error: Cannot update shelter. Occupancy exceeds maximum capacity.';
    END IF;
END //

-- Keep the original victim triggers to maintain the occupancy count
CREATE TRIGGER after_victim_insert
AFTER INSERT ON victims
FOR EACH ROW
BEGIN
    IF NEW.shelter_id IS NOT NULL THEN
        UPDATE shelters SET current_occupancy = current_occupancy + 1 WHERE shelter_id = NEW.shelter_id;
    END IF;
END //

CREATE TRIGGER after_victim_delete
AFTER DELETE ON victims
FOR EACH ROW
BEGIN
    IF OLD.shelter_id IS NOT NULL THEN
        UPDATE shelters SET current_occupancy = current_occupancy - 1 WHERE shelter_id = OLD.shelter_id;
    END IF;
END //

CREATE TRIGGER after_victim_update
AFTER UPDATE ON victims
FOR EACH ROW
BEGIN
    IF OLD.shelter_id != NEW.shelter_id OR (OLD.shelter_id IS NULL AND NEW.shelter_id IS NOT NULL) OR (OLD.shelter_id IS NOT NULL AND NEW.shelter_id IS NULL) THEN
        IF OLD.shelter_id IS NOT NULL THEN
            UPDATE shelters SET current_occupancy = current_occupancy - 1 WHERE shelter_id = OLD.shelter_id;
        END IF;
        IF NEW.shelter_id IS NOT NULL THEN
            UPDATE shelters SET current_occupancy = current_occupancy + 1 WHERE shelter_id = NEW.shelter_id;
        END IF;
    END IF;
END //

CREATE TRIGGER before_victim_insert
BEFORE INSERT ON victims
FOR EACH ROW
BEGIN
    DECLARE s_capacity INT;
    DECLARE s_occupancy INT;
    
    IF NEW.shelter_id IS NOT NULL THEN
        SELECT capacity, current_occupancy INTO s_capacity, s_occupancy FROM shelters WHERE shelter_id = NEW.shelter_id;
        IF s_occupancy >= s_capacity THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Shelter is at full capacity. Cannot assign victim.';
        END IF;
    END IF;
END //

CREATE TRIGGER before_victim_update
BEFORE UPDATE ON victims
FOR EACH ROW
BEGIN
    DECLARE s_capacity INT;
    DECLARE s_occupancy INT;
    
    IF NEW.shelter_id IS NOT NULL AND NEW.shelter_id != COALESCE(OLD.shelter_id, -1) THEN
        SELECT capacity, current_occupancy INTO s_capacity, s_occupancy FROM shelters WHERE shelter_id = NEW.shelter_id;
        IF s_occupancy >= s_capacity THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Target shelter is at full capacity. Cannot reassign victim.';
        END IF;
    END IF;
END //


-- ==========================================
-- Trigger 3: After important updates (store old value and new value in audit_logs)
-- Implemented for disasters and resources
-- ==========================================
CREATE TRIGGER after_disaster_update
AFTER UPDATE ON disasters
FOR EACH ROW
BEGIN
    INSERT INTO audit_logs (action, table_name, record_id, old_values, new_values)
    VALUES (
        'UPDATE', 'disasters', NEW.disaster_id, 
        JSON_OBJECT('name', OLD.name, 'severity', OLD.severity, 'is_active', OLD.is_active),
        JSON_OBJECT('name', NEW.name, 'severity', NEW.severity, 'is_active', NEW.is_active)
    );
END //

CREATE TRIGGER after_resource_update
AFTER UPDATE ON resources
FOR EACH ROW
BEGIN
    -- Only log if the quantities actually changed
    IF OLD.available_quantity != NEW.available_quantity OR OLD.total_quantity != NEW.total_quantity THEN
        INSERT INTO audit_logs (action, table_name, record_id, old_values, new_values)
        VALUES (
            'UPDATE', 'resources', NEW.resource_id, 
            JSON_OBJECT('total', OLD.total_quantity, 'available', OLD.available_quantity),
            JSON_OBJECT('total', NEW.total_quantity, 'available', NEW.available_quantity)
        );
    END IF;
END //

DELIMITER ;
