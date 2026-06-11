const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const User = require('../models/User');

// Create employee (Admin only)
router.post('/', protect, authorize('admin'), async (req, res) => {
  try {
    const { name, email, password, phone, role, branch } = req.body;
    if (!['employee', 'manager'].includes(role)) return res.status(400).json({ success: false, message: 'Invalid role' });
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ success: false, message: 'Email already exists' });
    const employee = await User.create({ name, email, password, phone, role, branch, isActive: true, isVerified: true, kycStatus: 'verified' });
    res.status(201).json({ success: true, employee });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// Get all employees (Admin/Manager)
router.get('/', protect, authorize('manager', 'admin'), async (req, res) => {
  try {
    const employees = await User.find({ role: { $in: ['employee', 'manager'] } }).sort({ createdAt: -1 });
    res.json({ success: true, employees });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
