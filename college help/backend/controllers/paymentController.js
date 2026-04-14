const pool = require('../config/db');

const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;
/** Rupee comparisons (float + legacy single-line payments) */
const MONEY_EPS = 0.05;

function borrowerIdFromReq(req) {
    const id = req.user?.id;
    const n = typeof id === 'string' ? parseInt(id, 10) : Number(id);
    return Number.isFinite(n) ? n : null;
}

async function loadBookingPaymentContext(bookingId, borrowerId, executor = pool) {
    const [rows] = await executor.execute(
        `
        SELECT b.id, b.item_id, b.borrower_id, b.start_date, b.end_date, b.total_price, b.status,
               i.name AS item_name, i.daily_rate, i.deposit_amount AS item_deposit
        FROM bookings b
        JOIN items i ON i.id = b.item_id
        WHERE b.id = ? AND b.borrower_id = ?
        `,
        [bookingId, borrowerId]
    );
    if (!rows.length) return null;
    const b = rows[0];

    const start = new Date(b.start_date);
    const end = new Date(b.end_date);
    const ms = end - start;
    const days = ms >= 0 ? Math.ceil(ms / (1000 * 60 * 60 * 24)) + 1 : 0;

    const depositAmount = round2(b.item_deposit);
    const totalPrice = round2(b.total_price);
    let rentalSubtotal = round2(totalPrice - depositAmount);
    if (rentalSubtotal < 0) rentalSubtotal = 0;

    const [paymentRows] = await executor.execute(
        `SELECT id, amount, type, status, created_at FROM payments WHERE booking_id = ? ORDER BY id ASC`,
        [bookingId]
    );

    const completed = paymentRows.filter((p) => p.status === 'completed');
    const paidTotal = round2(completed.reduce((s, p) => s + Number(p.amount), 0));
    const paidRental = round2(completed.filter((p) => p.type === 'rental').reduce((s, p) => s + Number(p.amount), 0));
    const paidDeposit = round2(completed.filter((p) => p.type === 'deposit').reduce((s, p) => s + Number(p.amount), 0));

    let balanceRental = round2(Math.max(0, rentalSubtotal - paidRental));
    let balanceDeposit = round2(Math.max(0, depositAmount - paidDeposit));
    // One full "rental" line for the whole booking (older API) — counts as fully paid
    if (paidTotal >= totalPrice - MONEY_EPS) {
        balanceRental = 0;
        balanceDeposit = 0;
    }
    const balanceTotal = round2(balanceRental + balanceDeposit);
    const isFullyPaid = paidTotal >= totalPrice - MONEY_EPS || balanceTotal <= MONEY_EPS;

    return {
        booking: b,
        days,
        rentalSubtotal,
        depositAmount,
        totalPrice,
        payments: paymentRows,
        paidRental,
        paidDeposit,
        balanceRental,
        balanceDeposit,
        balanceTotal,
        isFullyPaid,
    };
}

const getBookingPaymentSummary = async (req, res) => {
    try {
        const bookingId = parseInt(req.params.bookingId, 10);
        if (!Number.isFinite(bookingId)) {
            return res.status(400).json({ message: 'Invalid booking id' });
        }

        const uid = borrowerIdFromReq(req);
        if (uid == null) {
            return res.status(401).json({ message: 'Invalid session' });
        }

        let ctx = await loadBookingPaymentContext(bookingId, uid);
        if (!ctx) {
            const [exists] = await pool.execute('SELECT id, borrower_id FROM bookings WHERE id = ?', [bookingId]);
            if (exists.length) {
                return res.status(403).json({
                    message:
                        'This booking is tied to another account. Log in as the user who created it, or use Pay now from your own dashboard.',
                });
            }
            return res.status(404).json({ message: 'Booking not found.' });
        }

        const { booking, payments } = ctx;
        res.json({
            booking: {
                id: booking.id,
                status: booking.status,
                item_id: booking.item_id,
                item_name: booking.item_name,
                start_date: booking.start_date,
                end_date: booking.end_date,
                total_price: Number(booking.total_price),
            },
            days: ctx.days,
            rentalSubtotal: ctx.rentalSubtotal,
            depositAmount: ctx.depositAmount,
            totalPrice: ctx.totalPrice,
            paidRental: ctx.paidRental,
            paidDeposit: ctx.paidDeposit,
            balanceRental: ctx.balanceRental,
            balanceDeposit: ctx.balanceDeposit,
            balanceTotal: ctx.balanceTotal,
            isFullyPaid: ctx.isFullyPaid,
            payments: payments.map((p) => ({
                id: p.id,
                amount: Number(p.amount),
                type: p.type,
                status: p.status,
                created_at: p.created_at,
            })),
        });
    } catch (error) {
        console.error('Payment summary error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

const getMyPayments = async (req, res) => {
    try {
        const uid = borrowerIdFromReq(req);
        if (uid == null) {
            return res.status(401).json({ message: 'Invalid session' });
        }
        const [rows] = await pool.execute(
            `
            SELECT p.id, p.booking_id, p.amount, p.type, p.status, p.created_at,
                   i.name AS item_name, b.status AS booking_status, b.start_date, b.end_date
            FROM payments p
            JOIN bookings b ON b.id = p.booking_id
            JOIN items i ON i.id = b.item_id
            WHERE p.user_id = ?
            ORDER BY p.created_at DESC
            LIMIT 100
            `,
            [uid]
        );
        res.json(
            rows.map((r) => ({
                id: r.id,
                booking_id: r.booking_id,
                amount: Number(r.amount),
                type: r.type,
                status: r.status,
                created_at: r.created_at,
                item_name: r.item_name,
                booking_status: r.booking_status,
                start_date: r.start_date,
                end_date: r.end_date,
            }))
        );
    } catch (error) {
        console.error('My payments error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

/**
 * Simulated gateway: records rental + deposit lines separately.
 * body: { booking_id, mode: 'full', payment_method?: string }
 */
const processPayment = async (req, res) => {
    try {
        const { booking_id, mode = 'full', payment_method } = req.body;
        const user_id = borrowerIdFromReq(req);
        if (user_id == null) {
            return res.status(401).json({ message: 'Invalid session' });
        }

        if (!booking_id || mode !== 'full') {
            return res.status(400).json({ message: 'booking_id and mode "full" are required' });
        }

        const bookingId = parseInt(booking_id, 10);
        if (!Number.isFinite(bookingId)) {
            return res.status(400).json({ message: 'Invalid booking id' });
        }

        await new Promise((resolve) => setTimeout(resolve, 900));

        const connection = await pool.getConnection();
        let newCtx;
        try {
            await connection.beginTransaction();

            const [lockRows] = await connection.execute(
                'SELECT id FROM bookings WHERE id = ? AND borrower_id = ? FOR UPDATE',
                [bookingId, user_id]
            );
            if (!lockRows.length) {
                await connection.rollback();
                return res.status(404).json({ message: 'Booking not found' });
            }

            const ctx = await loadBookingPaymentContext(bookingId, user_id, connection);
            if (!ctx) {
                await connection.rollback();
                return res.status(404).json({ message: 'Booking not found' });
            }

            if (ctx.booking.status !== 'pending') {
                await connection.rollback();
                return res.status(400).json({
                    message: `Payment is only available for pending bookings (current: ${ctx.booking.status})`,
                });
            }

            if (ctx.isFullyPaid) {
                await connection.rollback();
                return res.status(400).json({ message: 'This booking is already fully paid' });
            }

            if (ctx.balanceTotal <= 0) {
                await connection.rollback();
                return res.status(400).json({ message: 'Nothing left to pay' });
            }

            const paymentIds = [];
            const metaMethod = payment_method ? String(payment_method).slice(0, 32) : 'simulated';

            if (ctx.balanceRental > 0) {
                const [rentalRes] = await connection.execute(
                    'INSERT INTO payments (booking_id, user_id, amount, type, status) VALUES (?, ?, ?, ?, ?)',
                    [bookingId, user_id, ctx.balanceRental, 'rental', 'completed']
                );
                paymentIds.push({ id: rentalRes.insertId, type: 'rental', amount: ctx.balanceRental });
            }
            if (ctx.balanceDeposit > 0) {
                const [depRes] = await connection.execute(
                    'INSERT INTO payments (booking_id, user_id, amount, type, status) VALUES (?, ?, ?, ?, ?)',
                    [bookingId, user_id, ctx.balanceDeposit, 'deposit', 'completed']
                );
                paymentIds.push({ id: depRes.insertId, type: 'deposit', amount: ctx.balanceDeposit });
            }

            newCtx = await loadBookingPaymentContext(bookingId, user_id, connection);
            if (newCtx && newCtx.isFullyPaid) {
                await connection.execute(`UPDATE bookings SET status = 'confirmed' WHERE id = ? AND status = 'pending'`, [
                    bookingId,
                ]);
                await connection.execute(
                    `INSERT INTO booking_history (booking_id, old_status, new_status, changed_by) VALUES (?, ?, ?, ?)`,
                    [bookingId, 'pending', 'confirmed', user_id]
                );
            }

            await connection.commit();

            return res.status(200).json({
                message: 'Payment successful',
                paymentIds,
                bookingId,
                method: metaMethod,
                confirmed: newCtx?.isFullyPaid === true,
            });
        } catch (innerErr) {
            try {
                await connection.rollback();
            } catch (_) {
                /* no active transaction */
            }
            throw innerErr;
        } finally {
            connection.release();
        }
    } catch (error) {
        console.error('Error processing payment:', error);
        const msg =
            error.code === 'ER_DUP_ENTRY' ? 'Duplicate payment blocked.' : 'Payment could not be completed. Try again.';
        res.status(500).json({ message: msg });
    }
};

module.exports = { getBookingPaymentSummary, getMyPayments, processPayment };
