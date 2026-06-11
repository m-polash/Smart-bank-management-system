const Account = require('../models/Account');
const User = require('../models/User');
const Notification = require('../models/Notification');

// @desc  Get my accounts
// @route GET /api/accounts/my
exports.getMyAccounts = async (req, res) => {
  try {
    const accounts = await Account.find({ user: req.user._id });
    res.json({ success: true, accounts });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Get all accounts (Staff)
// @route GET /api/accounts
exports.getAllAccounts = async (req, res) => {
  try {
    const { status, page = 1, limit = 20, search } = req.query;
    let query = {};
    if (status) query.status = status;

    const total = await Account.countDocuments(query);
    const accounts = await Account.find(query)
      .populate('user', 'name email phone kycStatus')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit).limit(Number(limit));

    res.json({ success: true, total, pages: Math.ceil(total / limit), accounts });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Activate account (Employee/Admin)
// @route PUT /api/accounts/:id/activate
exports.activateAccount = async (req, res) => {
  try {
    const account = await Account.findById(req.params.id);
    if (!account) return res.status(404).json({ success: false, message: 'Account not found' });

    account.status = 'active';
    account.openedBy = req.user._id;
    await account.save();

    await User.findByIdAndUpdate(account.user, { isVerified: true, kycStatus: 'verified' });
    await Notification.create({ user: account.user, title: 'Account Activated!', message: 'Your bank account is now active. You can start using all banking services.', type: 'account' });

    res.json({ success: true, message: 'Account activated successfully', account });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Suspend/Close account (Admin/Manager)
// @route PUT /api/accounts/:id/status
exports.updateAccountStatus = async (req, res) => {
  try {
    const { status, reason } = req.body;
    const account = await Account.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!account) return res.status(404).json({ success: false, message: 'Account not found' });

    await Notification.create({ user: account.user, title: `Account ${status}`, message: `Your account has been ${status}. ${reason || ''}`, type: 'alert' });

    res.json({ success: true, message: `Account ${status}`, account });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
