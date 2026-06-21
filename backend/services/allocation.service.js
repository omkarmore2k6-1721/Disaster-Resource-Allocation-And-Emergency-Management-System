const pool = require('../database/db');

class AllocationService {
    async allocate(request_id, volunteer_id) {
        try {
            // Calling the stored procedure `allocate_resource` which handles the ACID transaction
            await pool.execute('CALL allocate_resource(?, ?)', [request_id, volunteer_id]);
            return { message: 'Allocation successful', request_id, volunteer_id };
        } catch (error) {
            // If the stored procedure raises an error (SIGNAL SQLSTATE), it will be caught here
            throw error;
        }
    }
}

module.exports = new AllocationService();
