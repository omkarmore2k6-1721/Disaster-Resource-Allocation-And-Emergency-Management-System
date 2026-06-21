const express = require('express');
const router = express.Router();
const disasterController = require('../controllers/disaster.controller');
const { authenticateToken, requireRole, setAuditContext } = require('../middleware/auth');

// GET: Admin, Volunteer, Viewer can all read
router.get('/', authenticateToken, requireRole(['Admin', 'Volunteer', 'Viewer']), disasterController.getAll);

// POST/PUT/DELETE: Admin only, with audit context injection
router.post('/', authenticateToken, requireRole(['Admin']), setAuditContext, disasterController.create);
router.put('/:id', authenticateToken, requireRole(['Admin']), setAuditContext, disasterController.update);
router.delete('/:id', authenticateToken, requireRole(['Admin']), setAuditContext, disasterController.delete);

module.exports = router;
