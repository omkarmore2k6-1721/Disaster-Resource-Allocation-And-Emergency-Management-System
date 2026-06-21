const pool = require('../database/db');

class DisasterService {
    async getAll() {
        const [rows] = await pool.query('SELECT * FROM disasters ORDER BY start_date DESC');
        return rows;
    }

    async create(data) {
        const { name, type, location, severity, start_date, end_date, is_active } = data;
        const [result] = await pool.execute(
            'INSERT INTO disasters (name, type, location, severity, start_date, end_date, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [name, type, location, severity, start_date, end_date || null, is_active !== undefined ? is_active : true]
        );
        return { id: result.insertId, ...data };
    }

    async update(id, data) {
        const { name, type, location, severity, start_date, end_date, is_active } = data;
        await pool.execute(
            'UPDATE disasters SET name = ?, type = ?, location = ?, severity = ?, start_date = ?, end_date = ?, is_active = ? WHERE disaster_id = ?',
            [name, type, location, severity, start_date, end_date || null, is_active !== undefined ? is_active : true, id]
        );
        return { id, ...data };
    }

    async delete(id) {
        await pool.execute('DELETE FROM disasters WHERE disaster_id = ?', [id]);
        return { id };
    }
}

module.exports = new DisasterService();
