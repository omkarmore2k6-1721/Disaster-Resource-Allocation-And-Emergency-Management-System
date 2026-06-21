const resourceService = require('../services/resource.service');

class ResourceController {
    async getAll(req, res) {
        try {
            const data = await resourceService.getAll();
            res.json(data);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async create(req, res) {
        try {
            if (!req.body.category_id || !req.body.name || !req.body.unit) {
                return res.status(400).json({ error: 'Missing required fields' });
            }
            const result = await resourceService.create(req.body);
            res.status(201).json(result);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async update(req, res) {
        try {
            const result = await resourceService.update(req.params.id, req.body);
            res.json(result);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}

module.exports = new ResourceController();
