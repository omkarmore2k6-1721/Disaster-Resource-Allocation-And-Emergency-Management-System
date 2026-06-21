# Disaster Resource Allocation & Emergency Management System (D-RAMS)

![Status](https://img.shields.io/badge/Status-Production--Ready-success)
![Database](https://img.shields.io/badge/Database-MySQL_8.0+-blue)
![Backend](https://img.shields.io/badge/Backend-Node.js_|_Express-green)
![Frontend](https://img.shields.io/badge/Frontend-React.js-cyan)

A high-performance, **DBMS-centric enterprise application** engineered to manage large-scale emergency logistics. Built strictly around a highly-normalized relational database architecture, the system relies on MySQL to enforce complex business rules, maintain absolute data integrity via ACID transactions, and handle massive data throughput rather than relying purely on application-layer logic.

---

## 📖 Table of Contents

- [Project Overview](#-project-overview)
- [Problem Statement](#-problem-statement)
- [Core Features](#-core-features)
- [Architecture](#-architecture)
- [Database Design & ER Diagram](#-database-design--er-diagram)
- [Advanced DBMS Concepts Applied](#-advanced-dbms-concepts-applied)
- [Query Optimization & Performance](#-query-optimization--performance)
- [API Documentation](#-api-documentation)
- [Installation & Setup](#-installation--setup)
- [Screenshots](#-screenshots)
- [Future Improvements](#-future-improvements)

---

## 🌍 Project Overview

During natural disasters (earthquakes, floods, wildfires), the rapid and accurate allocation of critical resources (medical supplies, food, shelter) is a matter of life and death. **D-RAMS** provides a centralized, highly-concurrent database platform for emergency response coordinators to register victims, track shelter capacity in real-time, process high-volume resource requests, and dispatch volunteer delivery personnel.

---

## 🚨 Problem Statement

In disaster scenarios, traditional, loosely-coupled systems fail due to race conditions (e.g., allocating the same medical kit to two different shelters simultaneously) and unoptimized queries crashing under the load of millions of data points. D-RAMS solves this by shifting the heavy lifting to the database engine — utilizing **Row-Level Locking (SELECT ... FOR UPDATE)** for concurrent allocation, **Stored Procedures** for atomic multi-table operations, and **B-Tree Composite Indexing** to serve critical reporting dashboards in milliseconds.

---

## ✨ Core Features

- **ACID-Compliant Resource Allocation**: Prevents race conditions during high-stress dispatching.
- **Automated Capacity Tracking**: Database triggers automatically reject victim registrations if a shelter reaches maximum capacity.
- **Comprehensive Audit Trail**: Invisible backend tracking logs every `INSERT`, `UPDATE`, and `DELETE` on critical tables via database triggers.
- **Role-Based Access Control (RBAC)**: Granular permissions for Admins, Volunteers, and Viewers managed directly via database relations.
- **Real-Time Analytics Engine**: Advanced SQL views and materialized CTEs to identify resource shortages, busiest shelters, and top-performing volunteers.
- **Automated Backup Strategy**: Built-in logical backups integrating `mysqldump` with binary logging for point-in-time recovery.

---

## 🏗 Architecture

```mermaid
graph TD
    UI[React.js Frontend Dashboard] <-->|RESTful API / JSON| API[Node.js + Express.js Backend]
    API <-->|mysql2 Prepared Statements| DB[(MySQL 8.0 Engine)]
    
    subgraph Database Layer
        DB --> Tables[15 Normalized Tables 3NF]
        DB --> Procs[Stored Procedures & Transactions]
        DB --> Trigs[Audit & Validation Triggers]
        DB --> Views[Aggregated Analytics Views]
    end
```

---

## 🗄 Database Design & ER Diagram

The database is strictly modeled in **Third Normal Form (3NF)** to eliminate data anomalies and redundancy.

```mermaid
erDiagram
    DISASTERS ||--o{ VICTIMS : affects
    DISASTERS ||--o{ REQUESTS : generates
    SHELTERS ||--o{ VICTIMS : houses
    VICTIMS ||--o{ REQUESTS : submits
    
    USERS ||--|{ USER_ROLES : has
    ROLES ||--|{ USER_ROLES : assigned_to
    ROLES ||--|{ ROLE_PERMISSIONS : grants
    PERMISSIONS ||--|{ ROLE_PERMISSIONS : includes
    
    USERS ||--o| VOLUNTEERS : acts_as
    USERS ||--o{ AUDIT_LOGS : performs
    
    RESOURCE_CATEGORIES ||--|{ RESOURCES : groups
    
    REQUESTS ||--|{ REQUEST_ITEMS : contains
    RESOURCES ||--o{ REQUEST_ITEMS : fulfills
    
    REQUESTS ||--o| ALLOCATIONS : results_in
    ALLOCATIONS ||--|{ ALLOCATION_ITEMS : contains
    RESOURCES ||--o{ ALLOCATION_ITEMS : deducted_from
    
    ALLOCATIONS ||--o| DELIVERIES : requires
    VOLUNTEERS ||--o{ DELIVERIES : executes
```

---

## 🧠 Advanced DBMS Concepts Applied

1. **Normalization (1NF to 3NF)**: Eliminated update anomalies. e.g., Volunteer skillsets are separated from Auth/User entities.
2. **ACID Transactions**: Used `START TRANSACTION`, `COMMIT`, and `ROLLBACK` within the `allocate_resource` procedure to ensure items are deducted *only* if the dispatch succeeds.
3. **Pessimistic Locking**: Implemented `SELECT ... FOR UPDATE` to lock resource inventory rows during dispatch, preventing dirty reads and phantom updates in concurrent environments.
4. **Database Triggers**: 
   - *Validation*: Throws SQLSTATE '45000' if `available_quantity` drops below zero.
   - *Auditing*: Silently intercepts changes to capture `OLD.values` and `NEW.values` as JSON snapshots.
5. **Stored Procedures**: Encapsulated complex, multi-table business logic entirely inside the database layer to reduce network round-trips and maximize performance.

---

## ⚡ Query Optimization & Performance

Extensive performance testing was conducted using a simulated massive dataset (500,000+ victims, 100,000+ requests).

- **Composite B-Tree Indexing**: Applied covering indexes to heavily filtered columns (e.g., `requests(status, disaster_id)`).
- **Anti-Join Patterns**: Replaced notoriously slow `NOT IN` subqueries with `LEFT JOIN ... IS NULL`, dropping execution time from seconds to ~0.01s.
- **Common Table Expressions (CTEs)**: Restructured massive 4-table aggregated joins by pre-materializing requests inside a CTE, reducing the active join payload by 90% and eliminating `Using temporary; Using filesort` disk I/O penalties.

*(See the `performance_report.md` artifact for detailed `EXPLAIN` analysis)*

---

## 🔌 API Documentation

All API routes are protected by JWT and RBAC middleware.

| Endpoint | Method | Role Required | Description |
|----------|--------|---------------|-------------|
| `/api/auth/login` | POST | Public | Authenticate and retrieve JWT |
| `/api/disasters` | GET | Admin, Vol, Viewer | Fetch active disaster zones |
| `/api/disasters` | POST | Admin | Create new disaster (Audited) |
| `/api/requests` | POST | Authenticated | Submit multi-item resource request |
| `/api/allocation` | POST | Admin | Trigger atomic allocation procedure |
| `/api/dashboard/reports/resources/most-requested` | GET | Admin, Viewer | Analytics: Aggregate resource demand |

---

## 💻 Installation & Setup

### Prerequisites
- Node.js v18+
- MySQL 8.0+

### 1. Database Initialization & Massive Seed Data
```bash
# If using Windows PowerShell, you can use the 'cmd /c' prefix to allow input redirection:
cd database
cmd /c "mysql -u root -p < schema.sql"
cmd /c "mysql -u root -p disaster_management < triggers.sql"
cmd /c "mysql -u root -p disaster_management < audit_triggers.sql"
cmd /c "mysql -u root -p disaster_management < procedures.sql"
cmd /c "mysql -u root -p disaster_management < views.sql"

# Generate and load massive test dataset (500k+ records)
node generate_seed.js --massive
cmd /c "mysql -u root -p disaster_management < seed_massive.sql"
```

### 2. Backend Server
```bash
cd backend
npm install
# Configure .env with DB_HOST, DB_USER, DB_PASSWORD, JWT_SECRET
npm run dev
```

### 3. Frontend Dashboard
```bash
cd frontend
npm install
npm run dev
```

---

## 📸 Screenshots

*(Replace with actual paths when deployed)*
- `![Dashboard View](/assets/dashboard.png)` - Real-time disaster statistics and shortage alerts.
- `![Resource Allocation](/assets/allocation.png)` - Transactional resource dispatch interface.
- `![Audit Logs](/assets/audit.png)` - JSON-based database tracking logs.

---

## 🚀 Future Improvements

1. **Geospatial Queries**: Migrate location strings to MySQL `POINT` data types to allow for radius-based queries (e.g., "Find shelters within 20km of disaster epicenter").
2. **Read Replicas**: Implement MySQL Primary-Replica replication to offload heavy analytical reads (Dashboard queries) from the transactional primary database.
3. **Redis Caching**: Cache heavily-read, rarely-updated tables like `resource_categories` in memory to further reduce database load.

---
*This project was engineered to demonstrate professional-grade database management and architecture.*
