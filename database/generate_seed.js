const fs = require('fs');
const path = require('path');

const isMassive = process.argv.includes('--massive');

const NUM_DISASTERS = isMassive ? 5000 : 100;
const NUM_VICTIMS = isMassive ? 500000 : 5000;
const NUM_USERS = isMassive ? 5000 : 50;
const NUM_SHELTERS = isMassive ? 1000 : 20;
const NUM_REQUESTS = isMassive ? 100000 : 3;

const sqlFilePath = path.join(__dirname, isMassive ? 'seed_massive.sql' : 'seed.sql');

if (fs.existsSync(sqlFilePath)) {
    fs.unlinkSync(sqlFilePath);
}

const append = (text) => fs.appendFileSync(sqlFilePath, text);

append(`-- ${isMassive ? 'Massive' : 'Standard'} Seed Data Generation for Disaster Resource Allocation & Emergency Management System\n`);
append(`USE disaster_management;\n\n`);

// Helper functions
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const randElem = (arr) => arr[randInt(0, arr.length - 1)];

// Names and Data for generating realistic fake data
const firstNames = ['John', 'Jane', 'Michael', 'Emily', 'Chris', 'Sarah', 'David', 'Laura', 'Robert', 'Emma', 'Umesh', 'Rahul', 'Priya', 'Amit'];
const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Sharma', 'Patel', 'Kumar'];
const locations = ['North Sector', 'South District', 'East End', 'West Side', 'Downtown', 'Suburbs', 'Coastal Region', 'Mountain Pass'];
const disasterTypes = ['Earthquake', 'Flood', 'Hurricane', 'Wildfire', 'Tornado', 'Tsunami'];
const severities = ['Low', 'Medium', 'High', 'Critical'];

// 1. Roles and Permissions
append(`-- 1. Roles and Permissions\n`);
append(`INSERT IGNORE INTO roles (role_name) VALUES ('Admin'), ('Volunteer'), ('Viewer');\n`);
append(`INSERT IGNORE INTO permissions (permission_name) VALUES ('manage_users'), ('manage_disasters'), ('manage_shelters'), ('manage_resources'), ('manage_requests'), ('manage_allocations'), ('view_reports'), ('update_delivery_status');\n`);
append(`INSERT IGNORE INTO role_permissions (role_id, permission_id) SELECT r.role_id, p.permission_id FROM roles r, permissions p WHERE r.role_name = 'Admin';\n\n`);

// 2. Users
append(`-- 2. Users\n`);
const users = [];
for (let i = 1; i <= NUM_USERS; i++) {
    users.push(`('user_${i}', '$2b$10$placeholder_hash')`);
}
append(`INSERT INTO users (username, password_hash) VALUES\n${users.join(',\n')};\n\n`);

append(`INSERT INTO user_roles (user_id, role_id) SELECT user_id, 2 FROM users WHERE user_id > 5;\n`);
append(`INSERT INTO user_roles (user_id, role_id) SELECT user_id, 1 FROM users WHERE user_id <= 5;\n\n`);

// 3. Shelters
append(`-- 3. Shelters\n`);
const shelters = [];
const shelterData = []; // track occupancy
for (let i = 1; i <= NUM_SHELTERS; i++) {
    const cap = randInt(100, 1000);
    shelters.push(`('Shelter ${i}', '${randElem(locations)}', ${cap})`);
    shelterData.push({ id: i, capacity: cap, occupancy: 0 });
}
append(`INSERT INTO shelters (name, location, capacity) VALUES\n${shelters.join(',\n')};\n\n`);

let availableShelters = shelterData.map(s => s.id);

// 4. Disasters
append(`-- 4. Disasters (${NUM_DISASTERS})\n`);
const disasters = [];
for (let i = 1; i <= NUM_DISASTERS; i++) {
    const type = randElem(disasterTypes);
    const loc = randElem(locations);
    const date = `202${randInt(0, 6)}-0${randInt(1, 9)}-${randInt(10, 28)}`;
    disasters.push(`('${type} in ${loc} - ${i}', '${type}', '${loc}', '${randElem(severities)}', '${date}', ${randInt(0, 1) === 1 ? 'TRUE' : 'FALSE'})`);
}
append(`INSERT INTO disasters (name, type, location, severity, start_date, is_active) VALUES\n${disasters.join(',\n')};\n\n`);

// 5. Victims
append(`-- 5. Victims (${NUM_VICTIMS})\n`);
let victimsStr = `INSERT INTO victims (first_name, last_name, contact_info, disaster_id, shelter_id) VALUES\n`;
let victimRows = [];
for (let i = 1; i <= NUM_VICTIMS; i++) {
    const fName = randElem(firstNames);
    const lName = randElem(lastNames);
    const dId = randInt(1, NUM_DISASTERS);
    
    let sId = 'NULL';
    if (availableShelters.length > 0 && Math.random() < 0.9) { // 90% chance to assign if available
        const idx = randInt(0, availableShelters.length - 1);
        const chosenId = availableShelters[idx];
        const shelter = shelterData[chosenId - 1]; // id is 1-indexed
        
        shelter.occupancy++;
        sId = chosenId;
        
        if (shelter.occupancy >= shelter.capacity) {
            availableShelters.splice(idx, 1); // full, remove from pool
        }
    }

    victimRows.push(`('${fName}', '${lName}', '555-01${randInt(10, 99)}', ${dId}, ${sId})`);
    
    if (i % 1000 === 0) {
        append(victimsStr + victimRows.join(',\n') + ';\n');
        victimRows = [];
    }
}
if (victimRows.length > 0) {
    append(victimsStr + victimRows.join(',\n') + ';\n');
}
append('\n');

// 6. Resources & Categories
append(`-- 6. Resources & Categories\n`);
append(`INSERT IGNORE INTO resource_categories (name) VALUES ('Food & Water'), ('Medical Supplies'), ('Clothing'), ('Shelter & Bedding'), ('Tools & Equipment');\n`);
append(`INSERT INTO resources (category_id, name, total_quantity, available_quantity, unit) VALUES
(1, 'Bottled Water (1L)', 1000000, 1000000, 'bottles'),
(1, 'Canned Beans', 500000, 500000, 'cans'),
(2, 'First Aid Kit', 100000, 100000, 'kits'),
(4, 'Wool Blankets', 200000, 200000, 'blankets'),
(5, 'Flashlights', 150000, 150000, 'units');\n\n`);

// 7. Volunteers
append(`-- 7. Volunteers\n`);
append(`INSERT INTO volunteers (user_id, skills, availability_status) 
SELECT user_id, 'General Support', 'Available' FROM users WHERE user_id > 5;\n\n`);

// 8. Requests
append(`-- 8. Requests (${NUM_REQUESTS})\n`);
let requestsStr = `INSERT INTO requests (victim_id, disaster_id, status) VALUES\n`;
let requestRows = [];
for (let i = 1; i <= NUM_REQUESTS; i++) {
    const vId = randInt(1, NUM_VICTIMS);
    const dId = randInt(1, NUM_DISASTERS);
    const statuses = ['Pending', 'Approved', 'Completed', 'Rejected'];
    requestRows.push(`(${vId}, ${dId}, '${randElem(statuses)}')`);
    
    if (i % 1000 === 0) {
        append(requestsStr + requestRows.join(',\n') + ';\n');
        requestRows = [];
    }
}
if (requestRows.length > 0) {
    append(requestsStr + requestRows.join(',\n') + ';\n');
}
append('\n');

let reqItemsStr = `INSERT INTO request_items (request_id, resource_id, quantity_requested) VALUES\n`;
let reqItemRows = [];
for (let i = 1; i <= NUM_REQUESTS; i++) {
    const numItems = randInt(1, 3);
    for (let j = 0; j < numItems; j++) {
        reqItemRows.push(`(${i}, ${randInt(1, 5)}, ${randInt(1, 10)})`);
    }
    
    if (reqItemRows.length >= 1000) {
        append(reqItemsStr + reqItemRows.join(',\n') + ';\n');
        reqItemRows = [];
    }
}
if (reqItemRows.length > 0) {
    append(reqItemsStr + reqItemRows.join(',\n') + ';\n');
}

console.log(`Generated ${isMassive ? 'massive' : 'standard'} seed data script at ${sqlFilePath}`);
