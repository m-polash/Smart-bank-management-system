// complaintRoutes.js
const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const Complaint = require('../models/Complaint');

router.post('/', protect, async (req, res) => {
  try {
    const complaint = await Complaint.create({ ...req.body, user: req.user._id });
    res.status(201).json({ success: true, complaint });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.get('/', protect, async (req, res) => {
  try {
    const query = req.user.role === 'customer' ? { user: req.user._id } : {};
    const complaints = await Complaint.find(query).populate('user', 'name email').sort({ createdAt: -1 });
    res.json({ success: true, complaints });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.put('/:id', protect, authorize('employee', 'manager', 'admin'), async (req, res) => {
  try {
    const complaint = await Complaint.findByIdAndUpdate(req.params.id, { ...req.body, assignedTo: req.user._id }, { new: true });
    res.json({ success: true, complaint });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
