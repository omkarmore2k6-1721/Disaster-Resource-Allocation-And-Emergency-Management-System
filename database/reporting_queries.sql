-- ============================================================
-- ADVANCED REPORTING QUERIES
-- Disaster Resource Allocation & Emergency Management System
-- ============================================================
-- These are standalone analytical queries that can be run
-- directly against the database for operational insights.
-- They complement the views defined in views.sql.
-- ============================================================

USE disaster_management;


-- ============================================================
-- 1. Most Requested Resources (Top 10)
-- ============================================================
-- Identifies which resources are in highest demand across all disasters
SELECT 
    r.name AS resource_name,
    rc.name AS category,
    r.unit,
    COALESCE(SUM(ri.quantity_requested), 0) AS total_requested,
    r.total_quantity AS total_stock,
    r.available_quantity AS available_now,
    ROUND((1 - r.available_quantity / NULLIF(r.total_quantity, 0)) * 100, 2) AS utilization_pct
FROM 
    resources r
JOIN 
    resource_categories rc ON r.category_id = rc.category_id
LEFT JOIN 
    request_items ri ON r.resource_id = ri.resource_id
GROUP BY 
    r.resource_id
ORDER BY 
    total_requested DESC
LIMIT 10;


-- ============================================================
-- 2. Shortage Alert Report
-- ============================================================
-- Finds all resources where stock is critically low (<20%) or expired
SELECT 
    r.name AS resource_name,
    rc.name AS category,
    r.total_quantity,
    r.available_quantity,
    ROUND((r.available_quantity / NULLIF(r.total_quantity, 0)) * 100, 2) AS stock_pct,
    CASE 
        WHEN r.available_quantity = 0 THEN '🔴 OUT OF STOCK'
        WHEN r.available_quantity < r.total_quantity * 0.1 THEN '🟠 CRITICAL (<10%)'
        WHEN r.available_quantity < r.total_quantity * 0.2 THEN '🟡 LOW (<20%)'
    END AS alert_level,
    r.expiry_date,
    CASE 
        WHEN r.expiry_date < CURDATE() THEN '⚠️ EXPIRED'
        WHEN r.expiry_date < DATE_ADD(CURDATE(), INTERVAL 7 DAY) THEN '⚠️ EXPIRING WITHIN 7 DAYS'
        ELSE 'OK'
    END AS expiry_alert
FROM 
    resources r
JOIN 
    resource_categories rc ON r.category_id = rc.category_id
WHERE 
    r.available_quantity < r.total_quantity * 0.2
    OR (r.expiry_date IS NOT NULL AND r.expiry_date <= DATE_ADD(CURDATE(), INTERVAL 7 DAY))
ORDER BY 
    stock_pct ASC;


-- ============================================================
-- 3. Busiest Shelters Report
-- ============================================================
-- Ranks shelters by occupancy rate with capacity risk assessment
SELECT 
    s.name AS shelter_name,
    s.location,
    s.capacity,
    s.current_occupancy,
    (s.capacity - s.current_occupancy) AS slots_remaining,
    ROUND((s.current_occupancy / NULLIF(s.capacity, 0)) * 100, 1) AS occupancy_pct,
    CASE
        WHEN s.current_occupancy >= s.capacity THEN '🔴 FULL'
        WHEN s.current_occupancy >= s.capacity * 0.9 THEN '🟠 NEAR FULL (>90%)'
        WHEN s.current_occupancy >= s.capacity * 0.7 THEN '🟡 HIGH (>70%)'
        ELSE '🟢 ADEQUATE'
    END AS capacity_status,
    COUNT(v.victim_id) AS victims_registered
FROM 
    shelters s
LEFT JOIN 
    victims v ON s.shelter_id = v.shelter_id
GROUP BY 
    s.shelter_id
ORDER BY 
    occupancy_pct DESC;


-- ============================================================
-- 4. Top Performing Volunteers
-- ============================================================
-- Ranks volunteers by delivery success rate and task completion
SELECT 
    u.username,
    vol.skills,
    vol.availability_status,
    COUNT(d.delivery_id) AS total_tasks,
    SUM(CASE WHEN d.status = 'Delivered' THEN 1 ELSE 0 END) AS successful,
    SUM(CASE WHEN d.status = 'Failed' THEN 1 ELSE 0 END) AS failed,
    SUM(CASE WHEN d.status = 'En_Route' THEN 1 ELSE 0 END) AS in_progress,
    ROUND(
        SUM(CASE WHEN d.status = 'Delivered' THEN 1 ELSE 0 END) / 
        NULLIF(COUNT(d.delivery_id), 0) * 100, 1
    ) AS success_rate_pct
FROM 
    volunteers vol
JOIN 
    users u ON vol.user_id = u.user_id
LEFT JOIN 
    deliveries d ON vol.volunteer_id = d.volunteer_id
GROUP BY 
    vol.volunteer_id
ORDER BY 
    successful DESC, success_rate_pct DESC;


-- ============================================================
-- 5. Comprehensive Disaster Statistics
-- ============================================================
-- Full impact analysis per disaster with multi-dimensional aggregation
SELECT 
    d.name AS disaster_name,
    d.type,
    d.severity,
    d.location,
    CASE WHEN d.is_active THEN 'ACTIVE' ELSE 'RESOLVED' END AS status,
    DATEDIFF(COALESCE(d.end_date, CURDATE()), d.start_date) AS duration_days,
    COUNT(DISTINCT v.victim_id) AS victims_affected,
    COUNT(DISTINCT req.request_id) AS total_requests,
    SUM(CASE WHEN req.status = 'Pending' THEN 1 ELSE 0 END) AS pending,
    SUM(CASE WHEN req.status = 'Approved' THEN 1 ELSE 0 END) AS approved,
    SUM(CASE WHEN req.status = 'Completed' THEN 1 ELSE 0 END) AS completed,
    COUNT(DISTINCT a.allocation_id) AS allocations_made,
    COALESCE(SUM(ai.allocated_quantity), 0) AS total_resources_consumed
FROM 
    disasters d
LEFT JOIN victims v ON d.disaster_id = v.disaster_id
LEFT JOIN requests req ON d.disaster_id = req.disaster_id
LEFT JOIN allocations a ON req.request_id = a.request_id
LEFT JOIN allocation_items ai ON a.allocation_id = ai.allocation_id
GROUP BY 
    d.disaster_id
ORDER BY 
    victims_affected DESC;


-- ============================================================
-- 6. Audit Log Summary (Recent Activity)
-- ============================================================
-- Shows the 50 most recent audit entries with user attribution
SELECT 
    al.log_id,
    COALESCE(u.username, 'SYSTEM') AS performed_by,
    al.action,
    al.table_name,
    al.record_id,
    al.old_values,
    al.new_values,
    al.timestamp
FROM 
    audit_logs al
LEFT JOIN 
    users u ON al.user_id = u.user_id
ORDER BY 
    al.timestamp DESC
LIMIT 50;
