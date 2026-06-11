const mongoose = require('mongoose');

const accountSchema = new mongoose.Schema({
  accountNumber: { type: String, unique: true, required: true },
  user:          { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  accountType:   { type: String, enum: ['savings', 'current', 'salary', 'student'], default: 'savings' },
  balance:       { type: Number, default: 0, min: 0 },
  currency:      { type: String, default: 'BDT' },
  status:        { type: String, enum: ['pending', 'active', 'suspended', 'closed'], default: 'pending' },
  branch:        { type: String, default: 'Dhaka Main Branch' },
  openedBy:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  interestRate:  { type: Number, default: 4.5 },
  minimumBalance:{ type: Number, default: 1000 },
}, { timestamps: true });

// Auto-generate account number
accountSchema.pre('validate', async function (next) {
  if (!this.accountNumber) {
    const count = await mongoose.model('Account').countDocuments();
    this.accountNumber = `SB${Date.now()}${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Account', accountSchema);
