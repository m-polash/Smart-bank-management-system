const express = require('express');
const router = express.Router();
const { deposit, withdraw, transfer, getTransactions, approveTransaction } = require('../controllers/transactionController');
const { protect, authorize } = require('../middleware/auth');

router.post('/deposit', protect, deposit);
router.post('/withdraw', protect, withdraw);
router.post('/transfer', protect, transfer);
router.get('/', protect, getTransactions);
router.put('/:id/approve', protect, authorize('employee', 'manager', 'admin'), approveTransaction);

module.exports = router;
