const pool = require('../database/db');

class VolunteerService {
    async getAll() {
        const [rows] = await pool.query(`
            SELECT v.*, u.username 
            FROM volunteers v
            JOIN users u ON v.user_id = u.user_id
        `);
        return rows;
    }

    async updateStatus(id, status) {
        await pool.execute('UPDATE volunteers SET availability_status = ? WHERE volunteer_id = ?', [status, id]);
        return { volunteer_id: id, availability_status: status };
    }
}

module.exports = new VolunteerService();
