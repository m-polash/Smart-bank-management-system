const Loan = require('../models/Loan');
const Account = require('../models/Account');
const Transaction = require('../models/Transaction');
const Notification = require('../models/Notification');

// @desc  Apply for loan
// @route POST /api/loans/apply
exports.applyLoan = async (req, res) => {
  try {
    const { accountId, loanType, amount, tenure, purpose, collateral } = req.body;
    const account = await Account.findOne({ _id: accountId, user: req.user._id });
    if (!account) return res.status(404).json({ success: false, message: 'Account not found' });

    const interestRates = { personal: 12, home: 9, car: 10, education: 8, business: 14, medical: 11 };
    const interestRate = interestRates[loanType] || 12;

    const loan = await Loan.create({ user: req.user._id, account: accountId, loanType, amount, interestRate, tenure, purpose, collateral });

    await Notification.create({ user: req.user._id, title: 'Loan Application Received', message: `Your ${loanType} loan application for ৳${amount} is under review`, type: 'loan' });

    res.status(201).json({ success: true, message: 'Loan application submitted successfully', loan });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Get loans
// @route GET /api/loans
exports.getLoans = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    let query = {};
    if (req.user.role === 'customer') query.user = req.user._id;
    if (status) query.status = status;

    const total = await Loan.countDocuments(query);
    const loans = await Loan.find(query)
      .populate('user', 'name email phone')
      .populate('account', 'accountNumber accountType')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit).limit(Number(limit));

    res.json({ success: true, total, loans });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Approve/Reject loan (Manager/Admin)
// @route PUT /api/loans/:id/review
exports.reviewLoan = async (req, res) => {
  try {
    const { status, approvedAmount, remarks } = req.body;
    const loan = await Loan.findById(req.params.id).populate('account');
    if (!loan) return res.status(404).json({ success: false, message: 'Loan not found' });

    loan.status = status;
    loan.remarks = remarks || '';
    loan.approvedBy = req.user._id;

    if (status === 'approved') {
      loan.approvedAmount = approvedAmount || loan.amount;
    }

    if (status === 'disbursed') {
      const account = await Account.findById(loan.account);
      account.balance += loan.approvedAmount;
      await account.save();
      loan.disbursedAt = new Date();
      loan.dueDate = new Date(Date.now() + loan.tenure * 30 * 24 * 60 * 60 * 1000);

      await Transaction.create({
        toAccount: loan.account, user: loan.user, type: 'loan_disbursement',
        amount: loan.approvedAmount, status: 'completed',
        description: `${loan.loanType} loan disbursement`,
        balanceBefore: account.balance - loan.approvedAmount, balanceAfter: account.balance,
        approvedBy: req.user._id
      });
    }

    await loan.save();
    await Notification.create({ user: loan.user, title: `Loan ${status.charAt(0).toUpperCase() + status.slice(1)}`, message: `Your loan application has been ${status}. ${remarks || ''}`, type: 'loan' });

    res.json({ success: true, message: `Loan ${status} successfully`, loan });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
