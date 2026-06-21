const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analytics.controller');
const { authenticateToken, requireRole } = require('../middleware/auth');

router.get('/', authenticateToken, requireRole(['Admin', 'Viewer']), analyticsController.getDashboard);

// Advanced Reporting Routes
router.get('/reports/resources/most-requested', authenticateToken, requireRole(['Admin', 'Viewer']), analyticsController.getMostRequestedResources);
router.get('/reports/resources/shortages', authenticateToken, requireRole(['Admin', 'Viewer']), analyticsController.getShortageAlerts);
router.get('/reports/shelters/busiest', authenticateToken, requireRole(['Admin', 'Viewer']), analyticsController.getBusiestShelters);
router.get('/reports/volunteers/top', authenticateToken, requireRole(['Admin', 'Viewer']), analyticsController.getTopVolunteers);
router.get('/reports/disasters/statistics', authenticateToken, requireRole(['Admin', 'Viewer']), analyticsController.getDisasterStatistics);

module.exports = router;
