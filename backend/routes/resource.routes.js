const express = require('express');
const router = express.Router();
const resourceController = require('../controllers/resource.controller');
const { authenticateToken, requireRole, setAuditContext } = require('../middleware/auth');

// GET: Admin, Volunteer, Viewer can all read
router.get('/', authenticateToken, requireRole(['Admin', 'Volunteer', 'Viewer']), resourceController.getAll);

// POST/PUT: Admin only, with audit context injection
router.post('/', authenticateToken, requireRole(['Admin']), setAuditContext, resourceController.create);
router.put('/:id', authenticateToken, requireRole(['Admin']), setAuditContext, resourceController.update);

module.exports = router;
