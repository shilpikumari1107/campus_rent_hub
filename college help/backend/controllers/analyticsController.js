const pool = require('../config/db');

const getSummary = async (req, res) => {
    try {
        const [[totals]] = await pool.execute(`
            SELECT
                (SELECT COUNT(*) FROM bookings) AS total_bookings,
                (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE status = 'completed' AND type IN ('rental', 'penalty')) AS total_revenue,
                (SELECT COUNT(*) FROM items) AS total_items,
                (SELECT COUNT(*) FROM users) AS total_users
        `);

        const [categoryRows] = await pool.execute(`
            SELECT i.category, COUNT(b.id) AS booking_count
            FROM bookings b
            INNER JOIN items i ON i.id = b.item_id
            WHERE b.status = 'completed'
            GROUP BY i.category
            ORDER BY booking_count DESC
        `);

        res.json({
            totalBookings: Number(totals.total_bookings),
            totalRevenue: Number(totals.total_revenue),
            totalItems: Number(totals.total_items),
            totalUsers: Number(totals.total_users),
            categoryBreakdown: categoryRows.map((row) => ({
                category: row.category,
                bookingCount: Number(row.booking_count),
            })),
        });
    } catch (error) {
        console.error('Analytics summary error:', error);
        res.status(500).json({ message: 'Failed to load analytics summary' });
    }
};

const getTopItems = async (req, res) => {
    try {
        const rawLimit = parseInt(req.query.limit, 10);
        const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(rawLimit, 1), 50) : 5;

        const [rows] = await pool.query(
            `
            SELECT i.id, i.name, COUNT(b.id) AS booking_count
            FROM items i
            INNER JOIN bookings b ON b.item_id = i.id
            WHERE b.status = 'completed'
            GROUP BY i.id, i.name
            ORDER BY booking_count DESC
            LIMIT ?
            `,
            [limit]
        );

        res.json({
            items: rows.map((row) => ({
                id: row.id,
                name: row.name,
                bookingCount: Number(row.booking_count),
            })),
        });
    } catch (error) {
        console.error('Analytics top items error:', error);
        res.status(500).json({ message: 'Failed to load top items' });
    }
};

const getUserStats = async (req, res) => {
    try {
        const [rows] = await pool.execute(`
            SELECT
                u.id,
                u.name,
                u.email,
                COALESCE(b.cnt, 0) AS booking_count,
                COALESCE(p.total_spent, 0) AS total_spending
            FROM users u
            LEFT JOIN (
                SELECT borrower_id, COUNT(*) AS cnt
                FROM bookings
                GROUP BY borrower_id
            ) b ON b.borrower_id = u.id
            LEFT JOIN (
                SELECT user_id, SUM(amount) AS total_spent
                FROM payments
                WHERE status = 'completed'
                GROUP BY user_id
            ) p ON p.user_id = u.id
            ORDER BY booking_count DESC, total_spending DESC
        `);

        res.json({
            users: rows.map((row) => ({
                id: row.id,
                name: row.name,
                email: row.email,
                bookingCount: Number(row.booking_count),
                totalSpending: Number(row.total_spending),
            })),
        });
    } catch (error) {
        console.error('Analytics user stats error:', error);
        res.status(500).json({ message: 'Failed to load user statistics' });
    }
};

module.exports = { getSummary, getTopItems, getUserStats };
