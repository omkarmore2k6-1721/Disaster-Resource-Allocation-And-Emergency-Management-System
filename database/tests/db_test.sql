-- =====================================================================
-- DATABASE INTEGRITY & LOGIC TESTS
-- =====================================================================
-- This file contains SQL test cases to verify constraints, triggers,
-- procedures, and transaction safety in the database.
-- Run these queries and verify the expected outcomes.

USE disaster_management;

-- ---------------------------------------------------------------------
-- TEST 1: Constraints (CHECK & FOREIGN KEY)
-- ---------------------------------------------------------------------

-- Expected: ERROR (Check constraint `capacity > 0` violation)
INSERT INTO shelters (name, location, capacity) VALUES ('Test Shelter 1', 'Location X', 0);

-- Expected: ERROR (Check constraint `available_quantity >= 0` violation)
INSERT INTO resources (category_id, name, total_quantity, available_quantity, unit) 
VALUES (1, 'Test Item', 10, -5, 'units');

-- Expected: ERROR (Foreign Key constraint violation - Invalid Disaster ID)
INSERT INTO victims (first_name, last_name, contact_info, disaster_id) 
VALUES ('John', 'Doe', '555-1234', 999999);


-- ---------------------------------------------------------------------
-- TEST 2: Triggers (Audit Log & Capacity Tracking)
-- ---------------------------------------------------------------------

-- Set Audit Context to simulate a logged-in User ID = 1
SET @current_user_id = 1;

-- 2a: Test Disaster Audit Trail
-- Insert a disaster
INSERT INTO disasters (name, type, location, severity, start_date) 
VALUES ('Test Audit Disaster', 'Flood', 'Audit City', 'Low', '2026-06-21');
SET @test_disaster_id = LAST_INSERT_ID();

-- Update the disaster
UPDATE disasters SET severity = 'Medium' WHERE disaster_id = @test_disaster_id;

-- Verify Audit Logs
-- Expected: You should see 2 records (1 INSERT, 1 UPDATE) for table 'disasters' performed by user_id = 1
SELECT * FROM audit_logs WHERE table_name = 'disasters' AND record_id = @test_disaster_id ORDER BY timestamp DESC;

-- 2b: Test Shelter Occupancy Limits (Assuming triggers.sql enforces this)
-- Expected: Either the trigger throws a SQLSTATE '45000' error if the shelter is full,
-- OR it correctly increments `current_occupancy` upon victim insertion.
-- (Check your triggers.sql logic for the exact behavior).


-- ---------------------------------------------------------------------
-- TEST 3: Procedures & Transactions
-- ---------------------------------------------------------------------

-- Setup: Create a temporary request and items for allocation
INSERT INTO requests (victim_id, disaster_id, status) VALUES (1, 1, 'Pending');
SET @test_req_id = LAST_INSERT_ID();

-- Requesting 5 units of Resource ID 1
INSERT INTO request_items (request_id, resource_id, quantity_requested) VALUES (@test_req_id, 1, 5);

-- Check resource availability BEFORE allocation
SELECT available_quantity INTO @pre_qty FROM resources WHERE resource_id = 1;

-- Execute Allocation Procedure (Assuming Volunteer ID 1 exists)
-- Expected: Success. Creates an allocation, deducts resources, creates a delivery.
CALL allocate_resource(@test_req_id, 1);

-- Verify Transactional Changes
-- 1. Check if resource was deducted
SELECT available_quantity INTO @post_qty FROM resources WHERE resource_id = 1;
SELECT IF(@pre_qty - 5 = @post_qty, 'PASSED', 'FAILED') AS Resource_Deduction_Test;

-- 2. Check if request status changed to 'Approved' or 'Completed'
SELECT status FROM requests WHERE request_id = @test_req_id;

-- 3. Check if delivery was assigned
SELECT * FROM deliveries WHERE allocation_id IN (SELECT allocation_id FROM allocations WHERE request_id = @test_req_id);


-- ---------------------------------------------------------------------
-- TEST 4: Transaction Rollback (Concurrency / Insufficient Stock)
-- ---------------------------------------------------------------------
-- Setup: Request MORE resources than currently available.
INSERT INTO requests (victim_id, disaster_id, status) VALUES (1, 1, 'Pending');
SET @test_req_id2 = LAST_INSERT_ID();

-- Requesting 9999999 units
INSERT INTO request_items (request_id, resource_id, quantity_requested) VALUES (@test_req_id2, 1, 9999999);

-- Expected: ERROR from `allocate_resource` (e.g. "Insufficient stock")
-- Transaction should rollback automatically.
CALL allocate_resource(@test_req_id2, 1);

-- Verify Rollback: Request should STILL be 'Pending', and Allocation should NOT exist.
SELECT status FROM requests WHERE request_id = @test_req_id2;
SELECT COUNT(*) FROM allocations WHERE request_id = @test_req_id2; -- Expected: 0
