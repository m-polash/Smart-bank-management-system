const express = require('express');
const router = express.Router();
const { applyLoan, getLoans, reviewLoan } = require('../controllers/loanController');
const { protect, authorize } = require('../middleware/auth');

router.post('/apply', protect, authorize('customer'), applyLoan);
router.get('/', protect, getLoans);
router.put('/:id/review', protect, authorize('manager', 'admin'), reviewLoan);

module.exports = router;
