const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const User = require('../models/User');

// Update profile
router.put('/profile', protect, async (req, res) => {
  try {
    const allowed = ['name', 'phone', 'address', 'gender', 'avatar'];
    const updates = {};
    allowed.forEach(field => { if (req.body[field] !== undefined) updates[field] = req.body[field]; });
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true });
    res.json({ success: true, user });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// Get all customers (Staff only)
router.get('/customers', protect, authorize('employee', 'manager', 'admin'), async (req, res) => {
  try {
    const { page = 1, limit = 20, kycStatus, search } = req.query;
    let query = { role: 'customer' };
    if (kycStatus) query.kycStatus = kycStatus;
    if (search) query.$or = [{ name: new RegExp(search, 'i') }, { email: new RegExp(search, 'i') }];
    const total = await User.countDocuments(query);
    const customers = await User.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(Number(limit));
    res.json({ success: true, total, customers });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// Toggle user active status (Admin)
router.put('/:id/toggle-status', protect, authorize('admin'), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    user.isActive = !user.isActive;
    await user.save();
    res.json({ success: true, message: `User ${user.isActive ? 'activated' : 'deactivated'}`, user });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
