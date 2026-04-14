const pool = require('../config/db');

class Booking {
    // Check if dates conflict
    static async checkAvailability(item_id, start_date, end_date) {
        // Find bookings that overlap with requested dates
        const query = `
            SELECT id FROM bookings
            WHERE item_id = ? AND status IN ('pending', 'confirmed', 'ongoing')
            AND (start_date <= ? AND end_date >= ?)
        `;
        const [rows] = await pool.execute(query, [item_id, end_date, start_date]);
        return rows.length === 0;
    }

    static async create(item_id, borrower_id, start_date, end_date, total_price) {
        const connection = await pool.getConnection();
        try {
            await connection.beginTransaction();

            const [result] = await connection.execute(
                'INSERT INTO bookings (item_id, borrower_id, start_date, end_date, total_price, status) VALUES (?, ?, ?, ?, ?, ?)',
                [item_id, borrower_id, start_date, end_date, total_price, 'pending']
            );

            const booking_id = result.insertId;

            await connection.execute(
                'INSERT INTO booking_history (booking_id, new_status, changed_by) VALUES (?, ?, ?)',
                [booking_id, 'pending', borrower_id]
            );

            await connection.commit();
            return booking_id;
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }

    static async findByBorrower(borrower_id) {
        const [rows] = await pool.execute(`
            SELECT b.*, i.name as item_name, i.category as item_category 
            FROM bookings b 
            JOIN items i ON b.item_id = i.id 
            WHERE b.borrower_id = ? 
            ORDER BY b.created_at DESC
        `, [borrower_id]);
        return rows;
    }
}

module.exports = Booking;
