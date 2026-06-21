const pool = require('../database/db');

class VictimService {
    async getAll() {
        const [rows] = await pool.query(`
            SELECT v.*, d.name as disaster_name, s.name as shelter_name 
            FROM victims v
            LEFT JOIN disasters d ON v.disaster_id = d.disaster_id
            LEFT JOIN shelters s ON v.shelter_id = s.shelter_id
            ORDER BY v.victim_id DESC
        `);
        return rows;
    }

    async create(data) {
        const { first_name, last_name, contact_info, disaster_id, shelter_id } = data;
        const [result] = await pool.execute(
            'INSERT INTO victims (first_name, last_name, contact_info, disaster_id, shelter_id) VALUES (?, ?, ?, ?, ?)',
            [first_name, last_name, contact_info, disaster_id, shelter_id || null]
        );
        return { id: result.insertId, ...data };
    }
}

module.exports = new VictimService();
