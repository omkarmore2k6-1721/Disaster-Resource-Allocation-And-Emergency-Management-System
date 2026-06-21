const pool = require('../database/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

class AuthService {
    async login(username, password) {
        // Find user by username
        const [users] = await pool.execute('SELECT * FROM users WHERE username = ?', [username]);
        if (users.length === 0) {
            throw new Error('Invalid username or password');
        }

        const user = users[0];
        // Compare password (assuming plaintext in seed.sql was hashed. For dummy data fallback to direct match if needed, but bcrypt is standard)
        // If testing with seed data that wasn't properly hashed, you might want a dev fallback, but strictly:
        const validPassword = await bcrypt.compare(password, user.password_hash);
        
        // DEV fallback for dummy seed data:
        const isValid = validPassword || password === user.password_hash;
        
        if (!isValid) {
            throw new Error('Invalid username or password');
        }

        // Fetch roles
        const [roles] = await pool.execute(`
            SELECT r.role_name 
            FROM roles r
            JOIN user_roles ur ON r.role_id = ur.role_id
            WHERE ur.user_id = ?
        `, [user.user_id]);

        const roleNames = roles.map(r => r.role_name);

        // Generate JWT
        const token = jwt.sign(
            { user_id: user.user_id, username: user.username, roles: roleNames },
            process.env.JWT_SECRET || 'fallback_secret',
            { expiresIn: '24h' }
        );

        return { token, roles: roleNames, user_id: user.user_id };
    }
}

module.exports = new AuthService();
