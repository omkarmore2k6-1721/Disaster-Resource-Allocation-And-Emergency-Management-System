const analyticsService = require('../services/analytics.service');

class AnalyticsController {
    async getDashboard(req, res) {
        try {
            const data = await analyticsService.getDashboard();
            res.json(data);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async getMostRequestedResources(req, res) {
        try {
            const data = await analyticsService.getMostRequestedResources();
            res.json(data);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async getShortageAlerts(req, res) {
        try {
            const data = await analyticsService.getShortageAlerts();
            res.json(data);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async getBusiestShelters(req, res) {
        try {
            const data = await analyticsService.getBusiestShelters();
            res.json(data);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async getTopVolunteers(req, res) {
        try {
            const data = await analyticsService.getTopVolunteers();
            res.json(data);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async getDisasterStatistics(req, res) {
        try {
            const data = await analyticsService.getDisasterStatistics();
            res.json(data);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}

module.exports = new AnalyticsController();
