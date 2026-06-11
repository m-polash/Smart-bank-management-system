const express = require('express');
const router = express.Router();
const { getMyAccounts, getAllAccounts, activateAccount, updateAccountStatus } = require('../controllers/accountController');
const { protect, authorize } = require('../middleware/auth');

router.get('/my', protect, getMyAccounts);
router.get('/', protect, authorize('employee', 'manager', 'admin'), getAllAccounts);
router.put('/:id/activate', protect, authorize('employee', 'admin'), activateAccount);
router.put('/:id/status', protect, authorize('manager', 'admin'), updateAccountStatus);

module.exports = router;
