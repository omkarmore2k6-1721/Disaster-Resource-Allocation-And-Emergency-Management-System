const requestService = require('../services/request.service');

class RequestController {
    async create(req, res) {
        try {
            if (!req.body.victim_id || !req.body.disaster_id || !req.body.items) {
                return res.status(400).json({ error: 'Missing required fields' });
            }
            const result = await requestService.create(req.body);
            res.status(201).json(result);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async getPending(req, res) {
        try {
            const data = await requestService.getPending();
            res.json(data);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async updateStatus(req, res) {
        try {
            const { status } = req.body;
            if (!['Approved', 'Rejected', 'Completed'].includes(status)) {
                return res.status(400).json({ error: 'Invalid status' });
            }
            const result = await requestService.updateStatus(req.params.id, status);
            res.json(result);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}

module.exports = new RequestController();
