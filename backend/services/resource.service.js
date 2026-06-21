const pool = require('../database/db');

class ResourceService {
    async getAll() {
        const [rows] = await pool.query(`
            SELECT r.*, c.name as category_name 
            FROM resources r
            JOIN resource_categories c ON r.category_id = c.category_id
            ORDER BY r.name ASC
        `);
        return rows;
    }

    async create(data) {
        const { category_id, name, total_quantity, available_quantity, unit, expiry_date } = data;
        const [result] = await pool.execute(
            'INSERT INTO resources (category_id, name, total_quantity, available_quantity, unit, expiry_date) VALUES (?, ?, ?, ?, ?, ?)',
            [category_id, name, total_quantity || 0, available_quantity || 0, unit, expiry_date || null]
        );
        return { id: result.insertId, ...data };
    }

    async update(id, data) {
        // Simple update implementation
        const { name, total_quantity, available_quantity, expiry_date } = data;
        await pool.execute(
            'UPDATE resources SET name = ?, total_quantity = ?, available_quantity = ?, expiry_date = ? WHERE resource_id = ?',
            [name, total_quantity, available_quantity, expiry_date || null, id]
        );
        return { id, ...data };
    }
}

module.exports = new ResourceService();
