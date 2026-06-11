const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  transactionId:   { type: String, unique: true },
  fromAccount:     { type: mongoose.Schema.Types.ObjectId, ref: 'Account' },
  toAccount:       { type: mongoose.Schema.Types.ObjectId, ref: 'Account' },
  user:            { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type:            { type: String, enum: ['deposit', 'withdrawal', 'transfer', 'bill_payment', 'loan_disbursement', 'loan_repayment', 'fd_opening', 'fd_maturity'], required: true },
  amount:          { type: Number, required: true, min: 0 },
  fee:             { type: Number, default: 0 },
  status:          { type: String, enum: ['pending', 'completed', 'failed', 'cancelled'], default: 'pending' },
  description:     { type: String, default: '' },
  approvedBy:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  balanceBefore:   { type: Number },
  balanceAfter:    { type: Number },
  reference:       { type: String, default: '' },
  channel:         { type: String, enum: ['online', 'branch', 'atm', 'mobile'], default: 'online' },
}, { timestamps: true });

transactionSchema.pre('validate', function (next) {
  if (!this.transactionId) {
    this.transactionId = `TXN${Date.now()}${Math.floor(Math.random() * 1000)}`;
  }
  next();
});

module.exports = mongoose.model('Transaction', transactionSchema);
