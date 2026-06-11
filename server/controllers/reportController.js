const Transaction = require('../models/Transaction');
const Account = require('../models/Account');
const Loan = require('../models/Loan');
const User = require('../models/User');

// @desc  Admin dashboard stats
// @route GET /api/reports/dashboard
exports.getDashboardStats = async (req, res) => {
  try {
    const [totalUsers, totalAccounts, activeAccounts, pendingAccounts,
           totalTransactions, totalLoans, pendingLoans, approvedLoans] = await Promise.all([
      User.countDocuments({ role: 'customer' }),
      Account.countDocuments(),
      Account.countDocuments({ status: 'active' }),
      Account.countDocuments({ status: 'pending' }),
      Transaction.countDocuments({ status: 'completed' }),
      Loan.countDocuments(),
      Loan.countDocuments({ status: 'pending' }),
      Loan.countDocuments({ status: 'approved' }),
    ]);

    // Total deposits/withdrawals this month
    const monthStart = new Date(new Date().setDate(1));
    const monthlyStats = await Transaction.aggregate([
      { $match: { status: 'completed', createdAt: { $gte: monthStart } } },
      { $group: { _id: '$type', total: { $sum: '$amount' }, count: { $sum: 1 } } }
    ]);

    // Daily transactions for last 7 days
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const dailyTxns = await Transaction.aggregate([
      { $match: { status: 'completed', createdAt: { $gte: weekAgo } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 }, amount: { $sum: '$amount' } } },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      success: true,
      stats: { totalUsers, totalAccounts, activeAccounts, pendingAccounts, totalTransactions, totalLoans, pendingLoans, approvedLoans },
      monthlyStats,
      dailyTxns
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Transaction report
// @route GET /api/reports/transactions
exports.getTransactionReport = async (req, res) => {
  try {
    const { startDate, endDate, type } = req.query;
    let match = { status: 'completed' };
    if (type) match.type = type;
    if (startDate || endDate) {
      match.createdAt = {};
      if (startDate) match.createdAt.$gte = new Date(startDate);
      if (endDate) match.createdAt.$lte = new Date(endDate);
    }

    const report = await Transaction.aggregate([
      { $match: match },
      { $group: { _id: { type: '$type', date: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } } }, totalAmount: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { '_id.date': -1 } }
    ]);

    res.json({ success: true, report });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
