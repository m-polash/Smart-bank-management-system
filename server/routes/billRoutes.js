const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Transaction = require('../models/Transaction');
const Account = require('../models/Account');

const BILL_TYPES = { electricity: 'BPDB', gas: 'Titas Gas', water: 'DWASA', internet: 'ISP', mobile: 'Mobile Recharge' };

router.post('/pay', protect, async (req, res) => {
  try {
    const { accountId, billType, billNumber, amount } = req.body;
    const account = await Account.findOne({ _id: accountId, user: req.user._id });
    if (!account) return res.status(404).json({ success: false, message: 'Account not found' });
    if (account.status !== 'active') return res.status(400).json({ success: false, message: 'Account not active' });
    if (account.balance < amount) return res.status(400).json({ success: false, message: 'Insufficient balance' });

    const balanceBefore = account.balance;
    account.balance -= Number(amount);
    await account.save();

    const txn = await Transaction.create({
      fromAccount: accountId, user: req.user._id, type: 'bill_payment',
      amount, status: 'completed',
      description: `${BILL_TYPES[billType] || billType} - Bill #${billNumber}`,
      balanceBefore, balanceAfter: account.balance, reference: billNumber
    });

    res.json({ success: true, message: 'Bill paid successfully', transaction: txn });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
