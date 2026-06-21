const disasterService = require('../services/disaster.service');

class DisasterController {
    async getAll(req, res) {
        try {
            const data = await disasterService.getAll();
            res.json(data);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async create(req, res) {
        try {
            // Basic validation
            if (!req.body.name || !req.body.type || !req.body.location || !req.body.severity || !req.body.start_date) {
                return res.status(400).json({ error: 'Missing required fields' });
            }
            const result = await disasterService.create(req.body);
            res.status(201).json(result);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async update(req, res) {
        try {
            const result = await disasterService.update(req.params.id, req.body);
            res.json(result);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async delete(req, res) {
        try {
            const result = await disasterService.delete(req.params.id);
            res.json(result);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}

module.exports = new DisasterController();
