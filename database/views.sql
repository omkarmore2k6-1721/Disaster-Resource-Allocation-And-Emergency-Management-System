-- Analytical Views for Disaster Resource Allocation & Emergency Management System

USE disaster_management;

-- 1. View: disaster_summary_view
-- Shows disaster name, victim count, request count, and resource usage
CREATE OR REPLACE VIEW disaster_summary_view AS
SELECT 
    d.name AS disaster_name,
    COUNT(DISTINCT v.victim_id) AS victim_count,
    COUNT(DISTINCT r.request_id) AS request_count,
    COALESCE(SUM(ai.allocated_quantity), 0) AS resource_usage
FROM 
    disasters d
LEFT JOIN 
    victims v ON d.disaster_id = v.disaster_id
LEFT JOIN 
    requests r ON d.disaster_id = r.disaster_id
LEFT JOIN 
    allocations a ON r.request_id = a.request_id
LEFT JOIN 
    allocation_items ai ON a.allocation_id = ai.allocation_id
GROUP BY 
    d.disaster_id;


-- 2. View: resource_status_view
-- Shows resource name, available quantity, and allocation quantity
CREATE OR REPLACE VIEW resource_status_view AS
SELECT 
    r.name AS resource_name,
    r.available_quantity,
    COALESCE(SUM(ai.allocated_quantity), 0) AS total_allocation_quantity
FROM 
    resources r
LEFT JOIN 
    allocation_items ai ON r.resource_id = ai.resource_id
GROUP BY 
    r.resource_id;


-- 3. Additional Useful View: Shelter Status Report
CREATE OR REPLACE VIEW shelter_status_report AS
SELECT 
    shelter_id,
    name AS shelter_name,
    location,
    capacity,
    current_occupancy,
    (capacity - current_occupancy) AS available_space,
    ROUND((current_occupancy / capacity) * 100, 2) AS occupancy_percentage
FROM 
    shelters;


-- ============================================================
-- ADVANCED REPORTING VIEWS (Phase 4)
-- ============================================================

-- 4. Most Requested Resources
-- Ranks resources by total quantity requested across all disasters
CREATE OR REPLACE VIEW most_requested_resources_view AS
SELECT 
    r.resource_id,
    r.name AS resource_name,
    rc.name AS category,
    r.unit,
    COALESCE(SUM(ri.quantity_requested), 0) AS total_quantity_requested,
    COUNT(DISTINCT ri.request_id) AS request_count,
    r.available_quantity AS current_available
FROM 
    resources r
JOIN 
    resource_categories rc ON r.category_id = rc.category_id
LEFT JOIN 
    request_items ri ON r.resource_id = ri.resource_id
GROUP BY 
    r.resource_id
ORDER BY 
    total_quantity_requested DESC;


-- 5. Shortage Resources
-- Shows resources where available stock is below 20% of total, flagged as critical
CREATE OR REPLACE VIEW shortage_resources_view AS
SELECT 
    r.resource_id,
    r.name AS resource_name,
    rc.name AS category,
    r.total_quantity,
    r.available_quantity,
    ROUND((r.available_quantity / NULLIF(r.total_quantity, 0)) * 100, 2) AS availability_percentage,
    CASE 
        WHEN r.available_quantity = 0 THEN 'OUT OF STOCK'
        WHEN (r.available_quantity / NULLIF(r.total_quantity, 0)) * 100 < 10 THEN 'CRITICAL'
        WHEN (r.available_quantity / NULLIF(r.total_quantity, 0)) * 100 < 20 THEN 'LOW'
        ELSE 'ADEQUATE'
    END AS shortage_level,
    r.expiry_date,
    CASE 
        WHEN r.expiry_date IS NOT NULL AND r.expiry_date < CURDATE() THEN 'EXPIRED'
        WHEN r.expiry_date IS NOT NULL AND r.expiry_date < DATE_ADD(CURDATE(), INTERVAL 7 DAY) THEN 'EXPIRING SOON'
        ELSE 'OK'
    END AS expiry_status
FROM 
    resources r
JOIN 
    resource_categories rc ON r.category_id = rc.category_id
WHERE 
    r.available_quantity <= r.total_quantity * 0.2
    OR (r.expiry_date IS NOT NULL AND r.expiry_date < DATE_ADD(CURDATE(), INTERVAL 7 DAY))
ORDER BY 
    availability_percentage ASC;


-- 6. Busiest Shelters
-- Ranks shelters by occupancy rate and shows overflow risk
CREATE OR REPLACE VIEW busiest_shelters_view AS
SELECT 
    s.shelter_id,
    s.name AS shelter_name,
    s.location,
    s.capacity,
    s.current_occupancy,
    (s.capacity - s.current_occupancy) AS remaining_capacity,
    ROUND((s.current_occupancy / NULLIF(s.capacity, 0)) * 100, 2) AS occupancy_rate,
    COUNT(DISTINCT v.victim_id) AS registered_victims,
    CASE
        WHEN (s.current_occupancy / NULLIF(s.capacity, 0)) * 100 >= 95 THEN 'CRITICAL'
        WHEN (s.current_occupancy / NULLIF(s.capacity, 0)) * 100 >= 80 THEN 'HIGH'
        WHEN (s.current_occupancy / NULLIF(s.capacity, 0)) * 100 >= 50 THEN 'MODERATE'
        ELSE 'LOW'
    END AS load_level
FROM 
    shelters s
LEFT JOIN 
    victims v ON s.shelter_id = v.shelter_id
GROUP BY 
    s.shelter_id
ORDER BY 
    occupancy_rate DESC;


-- 7. Top Volunteers
-- Ranks volunteers by completed deliveries and task performance
CREATE OR REPLACE VIEW top_volunteers_view AS
SELECT 
    vol.volunteer_id,
    u.username,
    vol.skills,
    vol.availability_status,
    COUNT(DISTINCT d.delivery_id) AS total_deliveries,
    SUM(CASE WHEN d.status = 'Delivered' THEN 1 ELSE 0 END) AS successful_deliveries,
    SUM(CASE WHEN d.status = 'Failed' THEN 1 ELSE 0 END) AS failed_deliveries,
    SUM(CASE WHEN d.status = 'En_Route' THEN 1 ELSE 0 END) AS in_progress,
    ROUND(
        SUM(CASE WHEN d.status = 'Delivered' THEN 1 ELSE 0 END) / 
        NULLIF(COUNT(DISTINCT d.delivery_id), 0) * 100, 2
    ) AS success_rate
FROM 
    volunteers vol
JOIN 
    users u ON vol.user_id = u.user_id
LEFT JOIN 
    deliveries d ON vol.volunteer_id = d.volunteer_id
GROUP BY 
    vol.volunteer_id
ORDER BY 
    successful_deliveries DESC, success_rate DESC;


-- 8. Disaster Statistics
-- Comprehensive per-disaster impact analysis
CREATE OR REPLACE VIEW disaster_statistics_view AS
SELECT 
    d.disaster_id,
    d.name AS disaster_name,
    d.type,
    d.location,
    d.severity,
    d.start_date,
    d.end_date,
    d.is_active,
    DATEDIFF(COALESCE(d.end_date, CURDATE()), d.start_date) AS duration_days,
    COUNT(DISTINCT v.victim_id) AS total_victims,
    COUNT(DISTINCT r.request_id) AS total_requests,
    SUM(CASE WHEN r.status = 'Pending' THEN 1 ELSE 0 END) AS pending_requests,
    SUM(CASE WHEN r.status = 'Approved' THEN 1 ELSE 0 END) AS approved_requests,
    SUM(CASE WHEN r.status = 'Rejected' THEN 1 ELSE 0 END) AS rejected_requests,
    SUM(CASE WHEN r.status = 'Completed' THEN 1 ELSE 0 END) AS completed_requests,
    COALESCE(SUM(ai.allocated_quantity), 0) AS total_resources_consumed,
    COUNT(DISTINCT a.allocation_id) AS total_allocations,
    COUNT(DISTINCT del.delivery_id) AS total_deliveries
FROM 
    disasters d
LEFT JOIN 
    victims v ON d.disaster_id = v.disaster_id
LEFT JOIN 
    requests r ON d.disaster_id = r.disaster_id
LEFT JOIN 
    allocations a ON r.request_id = a.request_id
LEFT JOIN 
    allocation_items ai ON a.allocation_id = ai.allocation_id
LEFT JOIN 
    deliveries del ON a.allocation_id = del.allocation_id
GROUP BY 
    d.disaster_id
ORDER BY 
    total_victims DESC;
