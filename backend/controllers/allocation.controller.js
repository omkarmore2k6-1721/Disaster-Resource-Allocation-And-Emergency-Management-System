const allocationService = require('../services/allocation.service');

class AllocationController {
    async allocate(req, res) {
        try {
            const { request_id, volunteer_id } = req.body;
            if (!request_id || !volunteer_id) {
                return res.status(400).json({ error: 'Missing request_id or volunteer_id' });
            }
            const result = await allocationService.allocate(request_id, volunteer_id);
            res.status(200).json(result);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}

module.exports = new AllocationController();
