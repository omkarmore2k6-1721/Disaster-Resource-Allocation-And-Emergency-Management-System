const volunteerService = require('../services/volunteer.service');

class VolunteerController {
    async getAll(req, res) {
        try {
            const data = await volunteerService.getAll();
            res.json(data);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async updateStatus(req, res) {
        try {
            const { status } = req.body;
            if (!['Available', 'Busy', 'Offline'].includes(status)) {
                return res.status(400).json({ error: 'Invalid status' });
            }
            const result = await volunteerService.updateStatus(req.params.id, status);
            res.json(result);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}

module.exports = new VolunteerController();
