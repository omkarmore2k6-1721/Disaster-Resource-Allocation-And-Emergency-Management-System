-- =====================================================================
-- PERFORMANCE OPTIMIZATION: INDEXES, RESTRUCTURING & BETTER JOINS
-- =====================================================================
-- Run this script AFTER `slow_queries.sql` to apply optimizations.
-- Re-run `slow_queries.sql` (or the equivalent restructured queries below)
-- to see the dramatic decrease in "rows" examined in the EXPLAIN output.

USE disaster_management;

-- ---------------------------------------------------------------------
-- OPTIMIZATION 1: Adding Composite and Covering Indexes
-- ---------------------------------------------------------------------
-- For TEST 1: We filter on `disasters.severity` and `requests.status`.
-- schema.sql already has idx_request_status, but we can add one for severity.
CREATE INDEX idx_disaster_severity ON disasters(severity);

-- For TEST 2: Grouping by shelter name involves massive joins. 
-- Adding a covering index for request_items helps the SUM() calculation.
CREATE INDEX idx_req_items_qty ON request_items(request_id, quantity_requested);


-- ---------------------------------------------------------------------
-- OPTIMIZED TEST 1: Better Joins (Filtering before Joining)
-- ---------------------------------------------------------------------
-- Instead of joining the massive `victims` and `requests` tables completely 
-- before filtering, we can force MySQL to evaluate the highly restrictive 
-- `disasters` severity filter first.

EXPLAIN 
SELECT 
    v.first_name, v.last_name, 
    d.name AS disaster_name, d.severity,
    req.status, req.requested_date
FROM (SELECT disaster_id, name, severity FROM disasters WHERE severity = 'Critical') d
INNER JOIN requests req ON d.disaster_id = req.disaster_id AND req.status = 'Pending'
INNER JOIN victims v ON req.victim_id = v.victim_id;


-- ---------------------------------------------------------------------
-- OPTIMIZED TEST 2: Query Restructuring (Materialized CTE)
-- ---------------------------------------------------------------------
-- Instead of grouping after 4 massive joins, we aggregate the requests first
-- into a Common Table Expression (CTE), significantly reducing the join payload.

EXPLAIN
WITH AggregatedRequests AS (
    SELECT 
        req.victim_id,
        SUM(ri.quantity_requested) AS req_total
    FROM requests req
    INNER JOIN request_items ri ON req.request_id = ri.request_id
    GROUP BY req.victim_id
)
SELECT 
    s.name AS shelter_name, 
    SUM(ar.req_total) AS total_items_needed
FROM shelters s
INNER JOIN victims v ON s.shelter_id = v.shelter_id
INNER JOIN AggregatedRequests ar ON v.victim_id = ar.victim_id
GROUP BY s.name
ORDER BY total_items_needed DESC;


-- ---------------------------------------------------------------------
-- OPTIMIZED TEST 3: LEFT JOIN vs NOT IN
-- ---------------------------------------------------------------------
-- Replace the slow `NOT IN` subquery with a highly optimized `LEFT JOIN ... IS NULL`.
-- This allows MySQL to use the index on deliveries.volunteer_id to instantly discard rows.

EXPLAIN
SELECT u.username, vol.skills
FROM volunteers vol
JOIN users u ON vol.user_id = u.user_id
LEFT JOIN deliveries d ON vol.volunteer_id = d.volunteer_id AND d.status = 'Delivered'
WHERE d.delivery_id IS NULL;
