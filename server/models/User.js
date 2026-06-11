const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name:        { type: String, required: true, trim: true },
  email:       { type: String, required: true, unique: true, lowercase: true },
  password:    { type: String, required: true, minlength: 6 },
  phone:       { type: String, required: true },
  role:        { type: String, enum: ['customer', 'employee', 'manager', 'admin'], default: 'customer' },
  avatar:      { type: String, default: '' },
  nid:         { type: String, default: '' },
  address:     { type: String, default: '' },
  dateOfBirth: { type: Date },
  gender:      { type: String, enum: ['male', 'female', 'other'] },
  isActive:    { type: Boolean, default: true },
  isVerified:  { type: Boolean, default: false },
  kycStatus:   { type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending' },
  branch:      { type: String, default: 'Dhaka Main Branch' },
  createdAt:   { type: Date, default: Date.now },
}, { timestamps: true });

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
