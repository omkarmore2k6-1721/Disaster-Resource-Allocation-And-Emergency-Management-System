const express = require('express');
const router = express.Router();
const allocationController = require('../controllers/allocation.controller');
const { authenticateToken, requireRole, setAuditContext } = require('../middleware/auth');

// POST: Admin only, with audit context (triggers ACID stored procedure)
router.post('/', authenticateToken, requireRole(['Admin']), setAuditContext, allocationController.allocate);

module.exports = router;
