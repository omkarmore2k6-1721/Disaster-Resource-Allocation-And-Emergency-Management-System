const express = require('express');
const router = express.Router();
const requestController = require('../controllers/request.controller');
const { authenticateToken, requireRole, setAuditContext } = require('../middleware/auth');

// POST: Any authenticated user can create a request
router.post('/', authenticateToken, setAuditContext, requestController.create);

// GET pending: Admin only
router.get('/pending', authenticateToken, requireRole(['Admin']), requestController.getPending);

// PUT status: Admin only, with audit context
router.put('/:id/status', authenticateToken, requireRole(['Admin']), setAuditContext, requestController.updateStatus);

module.exports = router;
