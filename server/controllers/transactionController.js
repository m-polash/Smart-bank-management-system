const Transaction = require('../models/Transaction');
const Account = require('../models/Account');
const Notification = require('../models/Notification');

// @desc  Deposit money
// @route POST /api/transactions/deposit
exports.deposit = async (req, res) => {
  try {
    const { accountId, amount, description } = req.body;
    if (amount <= 0) return res.status(400).json({ success: false, message: 'Invalid amount' });

    const account = await Account.findById(accountId);
    if (!account) return res.status(404).json({ success: false, message: 'Account not found' });
    if (account.status !== 'active') return res.status(400).json({ success: false, message: 'Account is not active' });

    // Employees/admins approve deposits; customers request
    const isStaff = ['employee', 'manager', 'admin'].includes(req.user.role);
    const status = isStaff ? 'completed' : 'pending';
    const balanceBefore = account.balance;

    if (isStaff) account.balance += Number(amount);

    const txn = await Transaction.create({
      fromAccount: accountId, user: account.user, type: 'deposit',
      amount, status, description: description || 'Cash Deposit',
      balanceBefore, balanceAfter: isStaff ? account.balance : balanceBefore,
      approvedBy: isStaff ? req.user._id : undefined
    });

    if (isStaff) {
      await account.save();
      await Notification.create({ user: account.user, title: 'Deposit Successful', message: `৳${amount} deposited to your account`, type: 'transaction' });
    }

    res.status(201).json({ success: true, message: isStaff ? 'Deposit completed' : 'Deposit request submitted for approval', transaction: txn });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Withdraw money
// @route POST /api/transactions/withdraw
exports.withdraw = async (req, res) => {
  try {
    const { accountId, amount, description } = req.body;
    const account = await Account.findById(accountId);
    if (!account) return res.status(404).json({ success: false, message: 'Account not found' });
    if (account.status !== 'active') return res.status(400).json({ success: false, message: 'Account not active' });
    if (account.balance < amount) return res.status(400).json({ success: false, message: 'Insufficient balance' });
    if (account.balance - amount < account.minimumBalance) {
      return res.status(400).json({ success: false, message: `Minimum balance of ৳${account.minimumBalance} required` });
    }

    const isStaff = ['employee', 'manager', 'admin'].includes(req.user.role);
    const status = isStaff ? 'completed' : 'pending';
    const balanceBefore = account.balance;

    if (isStaff) account.balance -= Number(amount);

    const txn = await Transaction.create({
      fromAccount: accountId, user: account.user, type: 'withdrawal',
      amount, status, description: description || 'Cash Withdrawal',
      balanceBefore, balanceAfter: isStaff ? account.balance : balanceBefore,
      approvedBy: isStaff ? req.user._id : undefined
    });

    if (isStaff) {
      await account.save();
      await Notification.create({ user: account.user, title: 'Withdrawal Processed', message: `৳${amount} withdrawn from your account`, type: 'transaction' });
    }

    res.status(201).json({ success: true, message: isStaff ? 'Withdrawal completed' : 'Withdrawal request submitted', transaction: txn });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Transfer money
// @route POST /api/transactions/transfer
exports.transfer = async (req, res) => {
  try {
    const { fromAccountId, toAccountNumber, amount, description } = req.body;
    const fromAcc = await Account.findById(fromAccountId);
    const toAcc = await Account.findOne({ accountNumber: toAccountNumber });

    if (!fromAcc || !toAcc) return res.status(404).json({ success: false, message: 'Account not found' });
    if (fromAcc.status !== 'active' || toAcc.status !== 'active') return res.status(400).json({ success: false, message: 'One or both accounts are not active' });
    if (fromAcc.balance < amount) return res.status(400).json({ success: false, message: 'Insufficient balance' });
    if (fromAcc.user.toString() !== req.user._id.toString() && req.user.role === 'customer') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const fee = amount > 50000 ? Math.round(amount * 0.001) : 0;
    const totalDeduction = Number(amount) + fee;

    fromAcc.balance -= totalDeduction;
    toAcc.balance += Number(amount);

    await fromAcc.save();
    await toAcc.save();

    const txn = await Transaction.create({
      fromAccount: fromAccountId, toAccount: toAcc._id, user: fromAcc.user,
      type: 'transfer', amount, fee, status: 'completed',
      description: description || `Transfer to ${toAccountNumber}`,
      balanceBefore: fromAcc.balance + totalDeduction, balanceAfter: fromAcc.balance
    });

    await Notification.create({ user: toAcc.user, title: 'Money Received', message: `৳${amount} transferred to your account`, type: 'transaction' });
    await Notification.create({ user: fromAcc.user, title: 'Transfer Successful', message: `৳${amount} sent to account ${toAccountNumber}`, type: 'transaction' });

    res.json({ success: true, message: 'Transfer successful', transaction: txn });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Get transactions
// @route GET /api/transactions
exports.getTransactions = async (req, res) => {
  try {
    const { page = 1, limit = 20, type, status, startDate, endDate } = req.query;
    let query = {};

    if (req.user.role === 'customer') query.user = req.user._id;
    if (type) query.type = type;
    if (status) query.status = status;
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const total = await Transaction.countDocuments(query);
    const transactions = await Transaction.find(query)
      .populate('fromAccount', 'accountNumber accountType')
      .populate('toAccount', 'accountNumber accountType')
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ success: true, count: transactions.length, total, pages: Math.ceil(total / limit), transactions });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Approve pending transaction
// @route PUT /api/transactions/:id/approve
exports.approveTransaction = async (req, res) => {
  try {
    const txn = await Transaction.findById(req.params.id).populate('fromAccount');
    if (!txn) return res.status(404).json({ success: false, message: 'Transaction not found' });
    if (txn.status !== 'pending') return res.status(400).json({ success: false, message: 'Transaction is not pending' });

    const account = await Account.findById(txn.fromAccount);

    if (txn.type === 'deposit') {
      account.balance += txn.amount;
    } else if (txn.type === 'withdrawal') {
      if (account.balance < txn.amount) return res.status(400).json({ success: false, message: 'Insufficient balance' });
      account.balance -= txn.amount;
    }

    txn.status = 'completed';
    txn.approvedBy = req.user._id;
    txn.balanceAfter = account.balance;
    await txn.save();
    await account.save();

    await Notification.create({ user: txn.user, title: `${txn.type === 'deposit' ? 'Deposit' : 'Withdrawal'} Approved`, message: `Your ৳${txn.amount} ${txn.type} has been approved`, type: 'transaction' });

    res.json({ success: true, message: 'Transaction approved', transaction: txn });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
