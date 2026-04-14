const express = require('express');
const router = express.Router();
const authMiddleware = require('../middlewares/authMiddleware');
const { getSummary, getTopItems, getUserStats } = require('../controllers/analyticsController');

// All analytics routes: any logged-in campus user (internal demo). Restrict with adminMiddleware if you need privacy later.
router.get('/summary', authMiddleware, getSummary);
router.get('/top-items', authMiddleware, getTopItems);
router.get('/user-stats', authMiddleware, getUserStats);

module.exports = router;
