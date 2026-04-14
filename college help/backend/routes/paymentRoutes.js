const express = require('express');
const router = express.Router();
const {
    processPayment,
    getBookingPaymentSummary,
    getMyPayments,
} = require('../controllers/paymentController');
const authMiddleware = require('../middlewares/authMiddleware');

router.get('/my', authMiddleware, getMyPayments);
router.get('/booking/:bookingId', authMiddleware, getBookingPaymentSummary);
router.post('/', authMiddleware, processPayment);

module.exports = router;
