const mysql = require('mysql2/promise');
require('dotenv').config();


console.log('DB_PASSWORD value:', JSON.stringify(process.env.DB_PASSWORD));
console.log('DB_USER value:', JSON.stringify(process.env.DB_USER));
console.log('All env keys with DB:', Object.keys(process.env).filter(k => k.startsWith('DB')));
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'disaster_management',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

module.exports = pool;
