-- ============================================================
-- COMPREHENSIVE AUDIT SYSTEM
-- Disaster Resource Allocation & Emergency Management System
-- ============================================================
-- This file adds full audit logging with:
--   • user tracking (via @current_user_id session variable)
--   • action type (INSERT / UPDATE / DELETE)
--   • table affected
--   • old values (JSON)
--   • new values (JSON)
--   • automatic timestamp
-- ============================================================

USE disaster_management;

DELIMITER //

-- ============================================================
-- DISASTERS: Full lifecycle audit
-- ============================================================

-- Audit: Disaster Created
CREATE TRIGGER audit_disaster_insert
AFTER INSERT ON disasters
FOR EACH ROW
BEGIN
    INSERT INTO audit_logs (user_id, action, table_name, record_id, old_values, new_values)
    VALUES (
        @current_user_id,
        'INSERT',
        'disasters',
        NEW.disaster_id,
        NULL,
        JSON_OBJECT(
            'name', NEW.name,
            'type', NEW.type,
            'location', NEW.location,
            'severity', NEW.severity,
            'start_date', CAST(NEW.start_date AS CHAR),
            'is_active', NEW.is_active
        )
    );
END //

-- Audit: Disaster Updated (replaces simpler trigger from triggers.sql)
DROP TRIGGER IF EXISTS after_disaster_update //

CREATE TRIGGER audit_disaster_update
AFTER UPDATE ON disasters
FOR EACH ROW
BEGIN
    INSERT INTO audit_logs (user_id, action, table_name, record_id, old_values, new_values)
    VALUES (
        @current_user_id,
        'UPDATE',
        'disasters',
        NEW.disaster_id,
        JSON_OBJECT(
            'name', OLD.name,
            'type', OLD.type,
            'location', OLD.location,
            'severity', OLD.severity,
            'start_date', CAST(OLD.start_date AS CHAR),
            'end_date', IFNULL(CAST(OLD.end_date AS CHAR), 'NULL'),
            'is_active', OLD.is_active
        ),
        JSON_OBJECT(
            'name', NEW.name,
            'type', NEW.type,
            'location', NEW.location,
            'severity', NEW.severity,
            'start_date', CAST(NEW.start_date AS CHAR),
            'end_date', IFNULL(CAST(NEW.end_date AS CHAR), 'NULL'),
            'is_active', NEW.is_active
        )
    );
END //

-- Audit: Disaster Deleted
CREATE TRIGGER audit_disaster_delete
AFTER DELETE ON disasters
FOR EACH ROW
BEGIN
    INSERT INTO audit_logs (user_id, action, table_name, record_id, old_values, new_values)
    VALUES (
        @current_user_id,
        'DELETE',
        'disasters',
        OLD.disaster_id,
        JSON_OBJECT(
            'name', OLD.name,
            'type', OLD.type,
            'location', OLD.location,
            'severity', OLD.severity,
            'is_active', OLD.is_active
        ),
        NULL
    );
END //


-- ============================================================
-- RESOURCES: Full lifecycle audit
-- ============================================================

-- Audit: Resource Created
CREATE TRIGGER audit_resource_insert
AFTER INSERT ON resources
FOR EACH ROW
BEGIN
    INSERT INTO audit_logs (user_id, action, table_name, record_id, old_values, new_values)
    VALUES (
        @current_user_id,
        'INSERT',
        'resources',
        NEW.resource_id,
        NULL,
        JSON_OBJECT(
            'name', NEW.name,
            'total_quantity', NEW.total_quantity,
            'available_quantity', NEW.available_quantity,
            'unit', NEW.unit
        )
    );
END //

-- Audit: Resource Updated (replaces simpler trigger from triggers.sql)
DROP TRIGGER IF EXISTS after_resource_update //

CREATE TRIGGER audit_resource_update
AFTER UPDATE ON resources
FOR EACH ROW
BEGIN
    INSERT INTO audit_logs (user_id, action, table_name, record_id, old_values, new_values)
    VALUES (
        @current_user_id,
        'UPDATE',
        'resources',
        NEW.resource_id,
        JSON_OBJECT(
            'name', OLD.name,
            'total_quantity', OLD.total_quantity,
            'available_quantity', OLD.available_quantity
        ),
        JSON_OBJECT(
            'name', NEW.name,
            'total_quantity', NEW.total_quantity,
            'available_quantity', NEW.available_quantity
        )
    );
END //

-- Audit: Resource Deleted
CREATE TRIGGER audit_resource_delete
AFTER DELETE ON resources
FOR EACH ROW
BEGIN
    INSERT INTO audit_logs (user_id, action, table_name, record_id, old_values, new_values)
    VALUES (
        @current_user_id,
        'DELETE',
        'resources',
        OLD.resource_id,
        JSON_OBJECT(
            'name', OLD.name,
            'total_quantity', OLD.total_quantity,
            'available_quantity', OLD.available_quantity
        ),
        NULL
    );
END //


-- ============================================================
-- REQUESTS: Full lifecycle audit
-- ============================================================

-- Audit: Request Created
CREATE TRIGGER audit_request_insert
AFTER INSERT ON requests
FOR EACH ROW
BEGIN
    INSERT INTO audit_logs (user_id, action, table_name, record_id, old_values, new_values)
    VALUES (
        @current_user_id,
        'INSERT',
        'requests',
        NEW.request_id,
        NULL,
        JSON_OBJECT(
            'victim_id', NEW.victim_id,
            'disaster_id', NEW.disaster_id,
            'status', NEW.status
        )
    );
END //

-- Audit: Request Status Changed
CREATE TRIGGER audit_request_update
AFTER UPDATE ON requests
FOR EACH ROW
BEGIN
    INSERT INTO audit_logs (user_id, action, table_name, record_id, old_values, new_values)
    VALUES (
        @current_user_id,
        'UPDATE',
        'requests',
        NEW.request_id,
        JSON_OBJECT(
            'status', OLD.status
        ),
        JSON_OBJECT(
            'status', NEW.status
        )
    );
END //


DELIMITER ;
