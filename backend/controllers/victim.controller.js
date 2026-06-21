const victimService = require('../services/victim.service');

class VictimController {
    async getAll(req, res) {
        try {
            const data = await victimService.getAll();
            res.json(data);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async create(req, res) {
        try {
            if (!req.body.first_name || !req.body.last_name || !req.body.disaster_id) {
                return res.status(400).json({ error: 'Missing required fields' });
            }
            const result = await victimService.create(req.body);
            res.status(201).json(result);
        } catch (error) {
            // Check for shelter capacity trigger error
            if (error.code === 'ER_SIGNAL_EXCEPTION') {
                return res.status(400).json({ error: error.message });
            }
            res.status(500).json({ error: error.message });
        }
    }
}

module.exports = new VictimController();
