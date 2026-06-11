const mongoose = require('mongoose');

const loanSchema = new mongoose.Schema({
  loanId:        { type: String, unique: true },
  user:          { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  account:       { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true },
  loanType:      { type: String, enum: ['personal', 'home', 'car', 'education', 'business', 'medical'], required: true },
  amount:        { type: Number, required: true },
  approvedAmount:{ type: Number },
  interestRate:  { type: Number, required: true },
  tenure:        { type: Number, required: true }, // months
  monthlyEMI:    { type: Number },
  status:        { type: String, enum: ['pending', 'under_review', 'approved', 'rejected', 'disbursed', 'closed'], default: 'pending' },
  purpose:       { type: String, required: true },
  collateral:    { type: String, default: '' },
  reviewedBy:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  approvedBy:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  disbursedAt:   { type: Date },
  dueDate:       { type: Date },
  paidAmount:    { type: Number, default: 0 },
  remarks:       { type: String, default: '' },
}, { timestamps: true });

loanSchema.pre('validate', function (next) {
  if (!this.loanId) {
    this.loanId = `LN${Date.now()}`;
  }
  if (this.amount && this.interestRate && this.tenure) {
    const r = this.interestRate / 100 / 12;
    const n = this.tenure;
    this.monthlyEMI = Math.round((this.amount * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1));
  }
  next();
});

module.exports = mongoose.model('Loan', loanSchema);
