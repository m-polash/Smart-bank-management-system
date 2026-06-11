const express = require('express');
const router = express.Router();
const { getDashboardStats, getTransactionReport } = require('../controllers/reportController');
const { protect, authorize } = require('../middleware/auth');

router.get('/dashboard', protect, authorize('manager', 'admin'), getDashboardStats);
router.get('/transactions', protect, authorize('manager', 'admin'), getTransactionReport);

module.exports = router;
