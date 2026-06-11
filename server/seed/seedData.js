const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
dotenv.config();

const User = require('../models/User');
const Account = require('../models/Account');
const Transaction = require('../models/Transaction');
const Loan = require('../models/Loan');
const FixedDeposit = require('../models/FixedDeposit');
const Complaint = require('../models/Complaint');
const Notification = require('../models/Notification');

const connectDB = require('../config/db');

const bdNames = [
  'Rahim Uddin', 'Karim Hassan', 'Nasrin Begum', 'Farida Khanam', 'Shakil Ahmed',
  'Roksana Akter', 'Mizanur Rahman', 'Sultana Parvin', 'Jamal Hossain', 'Lovely Begum',
  'Rafiqul Islam', 'Morsheda Khatun', 'Sohel Rana', 'Taslima Akter', 'Belal Hossain',
  'Mousumi Islam', 'Shahin Mia', 'Rehana Begum', 'Raihan Ahmed', 'Sharmin Akter',
  'Liton Das', 'Alpona Rani', 'Bahar Uddin', 'Kohinoor Begum', 'Rubel Ahmed',
  'Farzana Islam', 'Saidul Islam', 'Kamrun Nahar', 'Nizam Uddin', 'Bithi Akter',
  'Arif Hossain', 'Shirin Akter', 'Raju Mia', 'Fatema Begum', 'Samiul Alam',
  'Parveen Sultana', 'Imran Hossain', 'Hasina Begum', 'Masum Billah', 'Rupa Akter',
  'Shahidul Alam', 'Mina Begum', 'Tanvir Ahmed', 'Dilara Begum', 'Sajjad Hossain',
  'Sabina Yesmin', 'Zahirul Islam', 'Monwara Begum', 'Kawsar Ahmed', 'Rozina Islam'
];

const branches = ['Dhaka Main Branch', 'Chittagong Branch', 'Sylhet Branch', 'Rajshahi Branch', 'Khulna Branch'];
const loanTypes = ['personal', 'home', 'car', 'education', 'business'];
const loanPurposes = ['Home renovation', 'Business expansion', 'Education abroad', 'Car purchase', 'Medical emergency'];

const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const randomItem = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randomDate = (days) => new Date(Date.now() - randomInt(0, days) * 24 * 60 * 60 * 1000);

async function seedDatabase() {
  await connectDB();
  console.log('🌱 Seeding database...');

  // Clear existing data
  await Promise.all([
    User.deleteMany({}), Account.deleteMany({}), Transaction.deleteMany({}),
    Loan.deleteMany({}), FixedDeposit.deleteMany({}),
    Complaint.deleteMany({}), Notification.deleteMany({})
  ]);
  console.log('✅ Cleared existing data');

  const hashedPass = await bcrypt.hash('password123', 12);

  // Create Admin
  const admin = await User.create({
    name: 'System Admin', email: 'admin@smartbank.com', password: hashedPass,
    phone: '01700000001', role: 'admin', isActive: true, isVerified: true,
    kycStatus: 'verified', branch: 'Dhaka Main Branch'
  });

  // Create Manager
  const manager = await User.create({
    name: 'Mahbubur Rahman', email: 'manager@smartbank.com', password: hashedPass,
    phone: '01700000002', role: 'manager', isActive: true, isVerified: true,
    kycStatus: 'verified', branch: 'Dhaka Main Branch'
  });

  // Create 15 Employees
  const employees = [];
  for (let i = 1; i <= 15; i++) {
    const emp = await User.create({
      name: `Employee ${i}`, email: `employee${i}@smartbank.com`, password: hashedPass,
      phone: `017000001${String(i).padStart(2, '0')}`, role: 'employee',
      isActive: true, isVerified: true, kycStatus: 'verified',
      branch: randomItem(branches)
    });
    employees.push(emp);
  }
  console.log('✅ Created Admin, Manager, 15 Employees');

  // Create 50 Customers with Accounts
  const customers = [];
  const accounts = [];

  for (let i = 0; i < 50; i++) {
    const customer = await User.create({
      name: bdNames[i], email: `customer${i + 1}@gmail.com`, password: hashedPass,
      phone: `018${String(randomInt(10000000, 99999999))}`,
      role: 'customer', isActive: true,
      isVerified: i < 40, kycStatus: i < 40 ? 'verified' : 'pending',
      nid: `19${randomInt(70, 99)}${randomInt(10000000, 99999999)}`,
      address: `${randomInt(1, 100)}, Road ${randomInt(1, 30)}, ${randomItem(['Dhaka', 'Chittagong', 'Sylhet'])}`,
      dateOfBirth: new Date(randomInt(1970, 2000), randomInt(0, 11), randomInt(1, 28)),
      gender: i % 3 === 0 ? 'female' : 'male',
      branch: randomItem(branches)
    });
    customers.push(customer);

    const accountTypes = ['savings', 'current', 'salary'];
    const accType = randomItem(accountTypes);
    const balance = randomInt(5000, 500000);

    const account = await Account.create({
      user: customer._id,
      accountType: accType,
      balance: i < 40 ? balance : 0,
      status: i < 40 ? 'active' : 'pending',
      branch: customer.branch,
      openedBy: i < 40 ? randomItem(employees)._id : undefined,
      interestRate: accType === 'savings' ? 4.5 : 2,
      minimumBalance: accType === 'savings' ? 1000 : 5000,
    });
    accounts.push(account);
  }
  console.log('✅ Created 50 Customers with Accounts');

  // Create 500+ Transactions
  const activeAccounts = accounts.filter(a => a.status === 'active');
  const txnTypes = ['deposit', 'withdrawal', 'transfer', 'bill_payment'];
  let txnCount = 0;

  for (let i = 0; i < 520; i++) {
    const acc = randomItem(activeAccounts);
    const type = randomItem(txnTypes);
    const amount = randomInt(500, 50000);

    try {
      await Transaction.create({
        fromAccount: acc._id,
        toAccount: type === 'transfer' ? randomItem(activeAccounts)._id : undefined,
        user: acc.user,
        type, amount, status: 'completed',
        description: `${type.replace('_', ' ')} - auto generated`,
        balanceBefore: acc.balance,
        balanceAfter: acc.balance + (type === 'deposit' ? amount : -amount),
        createdAt: randomDate(90),
        channel: randomItem(['online', 'branch', 'atm', 'mobile'])
      });
      txnCount++;
    } catch (e) { /* skip duplicates */ }
  }
  console.log(`✅ Created ${txnCount} Transactions`);

  // Create 30 Loan Applications
  const loanStatuses = ['pending', 'under_review', 'approved', 'rejected', 'disbursed'];
  for (let i = 0; i < 30; i++) {
    const customer = customers[i];
    const account = accounts[i];
    const loanType = randomItem(loanTypes);
    const amount = randomInt(50000, 1000000);
    const tenure = randomItem([12, 24, 36, 48, 60]);
    const interestRates = { personal: 12, home: 9, car: 10, education: 8, business: 14 };
    const status = i < 5 ? 'pending' : randomItem(loanStatuses);

    await Loan.create({
      user: customer._id, account: account._id, loanType, amount,
      approvedAmount: ['approved', 'disbursed'].includes(status) ? amount : undefined,
      interestRate: interestRates[loanType], tenure, purpose: randomItem(loanPurposes),
      status, approvedBy: ['approved', 'disbursed'].includes(status) ? manager._id : undefined,
      disbursedAt: status === 'disbursed' ? randomDate(60) : undefined,
    });
  }
  console.log('✅ Created 30 Loan Applications');

  // Create 20 Fixed Deposits
  for (let i = 0; i < 20; i++) {
    const customer = customers[i + 10];
    const account = accounts[i + 10];
    const tenure = randomItem([3, 6, 12, 24, 36]);
    const rates = { 3: 6, 6: 7, 12: 8, 24: 9, 36: 10 };

    await FixedDeposit.create({
      user: customer._id, account: account._id,
      amount: randomInt(10000, 200000),
      interestRate: rates[tenure], tenure,
      status: randomItem(['active', 'active', 'active', 'matured']),
    });
  }
  console.log('✅ Created 20 Fixed Deposits');

  // Create complaints and notifications
  for (let i = 0; i < 15; i++) {
    await Complaint.create({
      user: customers[i]._id,
      subject: randomItem(['Transaction issue', 'Account problem', 'Loan query', 'Wrong deduction']),
      category: randomItem(['transaction', 'account', 'loan', 'technical']),
      description: 'I need assistance with my account. Please look into this matter.',
      status: randomItem(['open', 'in_progress', 'resolved']),
      priority: randomItem(['low', 'medium', 'high']),
    });
  }

  for (let i = 0; i < 10; i++) {
    await Notification.create({
      user: customers[i]._id,
      title: randomItem(['Transaction Successful', 'Account Update', 'Loan Status', 'Reminder']),
      message: 'Your banking activity has been updated. Please check your account.',
      type: randomItem(['transaction', 'account', 'loan', 'system']),
      isRead: i > 5,
    });
  }
  console.log('✅ Created Complaints & Notifications');

  console.log('\n🎉 DATABASE SEEDED SUCCESSFULLY!\n');
  console.log('=== LOGIN CREDENTIALS ===');
  console.log('Admin:    admin@smartbank.com    / password123');
  console.log('Manager:  manager@smartbank.com  / password123');
  console.log('Employee: employee1@smartbank.com / password123');
  console.log('Customer: customer1@gmail.com    / password123');
  console.log('=========================\n');

  process.exit(0);
}

seedDatabase().catch(err => { console.error(err); process.exit(1); });
