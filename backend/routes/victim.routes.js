const express = require('express');
const router = express.Router();
const victimController = require('../controllers/victim.controller');
const { authenticateToken, requireRole, setAuditContext } = require('../middleware/auth');

// GET: Admin, Volunteer, Viewer can all read
router.get('/', authenticateToken, requireRole(['Admin', 'Volunteer', 'Viewer']), victimController.getAll);

// POST: Any authenticated user can register a victim
router.post('/', authenticateToken, setAuditContext, victimController.create);

module.exports = router;
