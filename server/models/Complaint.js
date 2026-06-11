const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({
  complaintId: { type: String, unique: true },
  user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  subject:     { type: String, required: true },
  category:    { type: String, enum: ['transaction', 'account', 'loan', 'staff', 'technical', 'other'], required: true },
  description: { type: String, required: true },
  status:      { type: String, enum: ['open', 'in_progress', 'resolved', 'closed'], default: 'open' },
  priority:    { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
  assignedTo:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  resolution:  { type: String, default: '' },
  resolvedAt:  { type: Date },
}, { timestamps: true });

complaintSchema.pre('validate', function (next) {
  if (!this.complaintId) this.complaintId = `CMP${Date.now()}`;
  next();
});

module.exports = mongoose.model('Complaint', complaintSchema);
