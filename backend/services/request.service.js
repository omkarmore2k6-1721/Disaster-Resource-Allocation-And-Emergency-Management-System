const pool = require('../database/db');

class RequestService {
    async create(data) {
        const { victim_id, disaster_id, items } = data; // items = [{resource_id, quantity}]
        const connection = await pool.getConnection();
        
        try {
            await connection.beginTransaction();
            
            // 1. Create request
            const [reqResult] = await connection.execute(
                'INSERT INTO requests (victim_id, disaster_id, status) VALUES (?, ?, ?)',
                [victim_id, disaster_id, 'Pending']
            );
            const requestId = reqResult.insertId;

            // 2. Insert items
            if (items && items.length > 0) {
                for (const item of items) {
                    await connection.execute(
                        'INSERT INTO request_items (request_id, resource_id, quantity_requested) VALUES (?, ?, ?)',
                        [requestId, item.resource_id, item.quantity_requested || item.quantity]
                    );
                }
            }

            await connection.commit();
            return { request_id: requestId, status: 'Pending' };
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }

    async getPending() {
        const [rows] = await pool.query(`
            SELECT r.*, v.first_name, v.last_name, d.name as disaster_name 
            FROM requests r
            JOIN victims v ON r.victim_id = v.victim_id
            JOIN disasters d ON r.disaster_id = d.disaster_id
            WHERE r.status = 'Pending'
            ORDER BY r.requested_date ASC
        `);
        return rows;
    }

    async updateStatus(id, status) {
        await pool.execute('UPDATE requests SET status = ? WHERE request_id = ?', [status, id]);
        return { request_id: id, status };
    }
}

module.exports = new RequestService();
