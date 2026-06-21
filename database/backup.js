const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../backend/.env') });

const DB_USER = process.env.DB_USER || 'root';
const DB_PASSWORD = process.env.DB_PASSWORD || '';
const DB_NAME = process.env.DB_NAME || 'disaster_management';
const DB_HOST = process.env.DB_HOST || 'localhost';

const backupDir = path.join(__dirname, 'backups');

// Ensure backup directory exists
if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir);
}

const date = new Date();
const timestamp = `${date.getFullYear()}${(date.getMonth() + 1).toString().padStart(2, '0')}${date.getDate().toString().padStart(2, '0')}_${date.getHours().toString().padStart(2, '0')}${date.getMinutes().toString().padStart(2, '0')}${date.getSeconds().toString().padStart(2, '0')}`;
const backupFile = path.join(backupDir, `backup_${timestamp}.sql`);

console.log(`Starting database backup for ${DB_NAME}...`);

// Construct the mysqldump command
// Note: Providing password on CLI can be insecure on shared hosts, but acceptable for local/dev use
let cmd = `mysqldump -h ${DB_HOST} -u ${DB_USER} `;
if (DB_PASSWORD) {
    cmd += `-p"${DB_PASSWORD}" `;
}
cmd += `${DB_NAME} > "${backupFile}"`;

exec(cmd, (error, stdout, stderr) => {
    if (error) {
        console.error(`Backup failed: ${error.message}`);
        return;
    }
    if (stderr && !stderr.includes('Warning: Using a password on the command line interface can be insecure.')) {
        console.error(`Backup stderr: ${stderr}`);
        return;
    }
    console.log(`Successfully created backup at: ${backupFile}`);
});
