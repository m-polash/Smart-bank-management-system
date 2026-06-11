const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const app = express();

// Middleware
app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
app.use(express.json());
app.use(morgan('dev'));
app.use('/uploads', express.static('uploads'));

// Routes
app.use('/api/auth',        require('./routes/authRoutes'));
app.use('/api/users',       require('./routes/userRoutes'));
app.use('/api/accounts',    require('./routes/accountRoutes'));
app.use('/api/transactions',require('./routes/transactionRoutes'));
app.use('/api/loans',       require('./routes/loanRoutes'));
app.use('/api/deposits',    require('./routes/depositRoutes'));
app.use('/api/bills',       require('./routes/billRoutes'));
app.use('/api/complaints',  require('./routes/complaintRoutes'));
app.use('/api/notifications',require('./routes/notificationRoutes'));
app.use('/api/employees',   require('./routes/employeeRoutes'));
app.use('/api/reports',     require('./routes/reportRoutes'));

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'OK', message: 'Smart Bank API Running' }));

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: err.message || 'Server Error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🏦 Smart Bank Server running on port ${PORT}`));
