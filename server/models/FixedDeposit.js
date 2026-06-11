const mongoose = require('mongoose');

const fixedDepositSchema = new mongoose.Schema({
  fdId:          { type: String, unique: true },
  user:          { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  account:       { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true },
  amount:        { type: Number, required: true, min: 5000 },
  interestRate:  { type: Number, required: true },
  tenure:        { type: Number, required: true }, // months
  maturityAmount:{ type: Number },
  startDate:     { type: Date, default: Date.now },
  maturityDate:  { type: Date },
  status:        { type: String, enum: ['active', 'matured', 'broken', 'pending'], default: 'pending' },
  autoRenew:     { type: Boolean, default: false },
  approvedBy:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

fixedDepositSchema.pre('validate', function (next) {
  if (!this.fdId) this.fdId = `FD${Date.now()}`;
  if (this.amount && this.interestRate && this.tenure) {
    this.maturityAmount = Math.round(this.amount * (1 + (this.interestRate / 100) * (this.tenure / 12)));
    const start = this.startDate || new Date();
    this.maturityDate = new Date(start.getTime() + this.tenure * 30 * 24 * 60 * 60 * 1000);
  }
  next();
});

module.exports = mongoose.model('FixedDeposit', fixedDepositSchema);
