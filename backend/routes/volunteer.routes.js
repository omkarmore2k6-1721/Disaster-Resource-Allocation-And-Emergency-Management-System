const express = require('express');
const router = express.Router();
const volunteerController = require('../controllers/volunteer.controller');
const { authenticateToken, requireRole, setAuditContext } = require('../middleware/auth');

// GET: Admin and Volunteer can read
router.get('/', authenticateToken, requireRole(['Admin', 'Volunteer']), volunteerController.getAll);

// PUT status: Admin or the Volunteer themselves
router.put('/:id/status', authenticateToken, requireRole(['Admin', 'Volunteer']), setAuditContext, volunteerController.updateStatus);

module.exports = router;
