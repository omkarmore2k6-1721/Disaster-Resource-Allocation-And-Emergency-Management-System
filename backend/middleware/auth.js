const jwt = require('jsonwebtoken');
const pool = require('../database/db');

const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) return res.status(401).json({ error: 'Access denied. No token provided.' });

    jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret', (err, user) => {
        if (err) return res.status(403).json({ error: 'Invalid token.' });
        req.user = user;
        next();
    });
};

const requireRole = (roles) => {
    return (req, res, next) => {
        if (!req.user || !req.user.roles) {
            return res.status(403).json({ error: 'Access denied. Missing role information.' });
        }
        
        const hasRole = req.user.roles.some(role => roles.includes(role));
        if (!hasRole) {
            return res.status(403).json({ error: `Access denied. Requires one of roles: ${roles.join(', ')}` });
        }
        next();
    };
};

/**
 * Audit Context Middleware
 * Sets the MySQL session variable @current_user_id so that 
 * database triggers can attribute changes to the correct application user.
 * Must be called AFTER authenticateToken.
 */
const setAuditContext = async (req, res, next) => {
    try {
        if (req.user && req.user.user_id) {
            await pool.execute('SET @current_user_id = ?', [req.user.user_id]);
        }
        next();
    } catch (err) {
        // Non-blocking: if audit context fails, don't block the request
        console.error('Warning: Failed to set audit context:', err.message);
        next();
    }
};

module.exports = { authenticateToken, requireRole, setAuditContext };
