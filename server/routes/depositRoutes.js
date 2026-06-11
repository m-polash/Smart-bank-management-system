// depositRoutes.js
const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const FixedDeposit = require('../models/FixedDeposit');
const Account = require('../models/Account');

router.post('/fd', protect, authorize('customer'), async (req, res) => {
  try {
    const { accountId, amount, tenure } = req.body;
    const account = await Account.findOne({ _id: accountId, user: req.user._id });
    if (!account || account.balance < amount) return res.status(400).json({ success: false, message: 'Insufficient balance' });

    const rates = { 3: 6, 6: 7, 12: 8, 24: 9, 36: 10 };
    const interestRate = rates[tenure] || 7;

    const fd = await FixedDeposit.create({ user: req.user._id, account: accountId, amount, interestRate, tenure });
    account.balance -= amount;
    await account.save();

    res.status(201).json({ success: true, message: 'Fixed deposit created', fd });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/', protect, async (req, res) => {
  try {
    const query = req.user.role === 'customer' ? { user: req.user._id } : {};
    const fds = await FixedDeposit.find(query).populate('user', 'name email').populate('account', 'accountNumber');
    res.json({ success: true, fds });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
