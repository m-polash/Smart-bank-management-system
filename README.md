# 🏦 Smart Bank Management System
**MERN Stack | Portfolio Project**

A full-stack banking management system with 4 user roles, complete CRUD operations, analytics dashboard, and 500+ seeded transactions.

---

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)
- npm

### 1. Install Dependencies
```bash
npm run install-all
```

### 2. Configure Environment
```bash
cd server
cp .env.example .env
# Edit .env and set your MONGODB_URI and JWT_SECRET
```

### 3. Seed Database (50 customers, 15 employees, 500+ transactions)
```bash
npm run seed
```

### 4. Run Development Server
```bash
npm run dev
```
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

---

## 🔑 Demo Login Credentials

| Role     | Email                        | Password    |
|----------|------------------------------|-------------|
| Admin    | admin@smartbank.com          | password123 |
| Manager  | manager@smartbank.com        | password123 |
| Employee | employee1@smartbank.com      | password123 |
| Customer | customer1@gmail.com          | password123 |

---

## 📁 Project Structure

```
smart-bank/
├── client/                  # React Frontend
│   └── src/
│       ├── pages/
│       │   ├── auth/        # Login, Register
│       │   ├── customer/    # Dashboard, Accounts, Transfer, Loans...
│       │   ├── employee/    # Pending Accounts, Deposit Requests...
│       │   ├── manager/     # Dashboard, Loan Approval...
│       │   └── admin/       # Dashboard, User/Employee Management...
│       ├── components/      # Sidebar, Layout
│       ├── context/         # Auth Context
│       └── utils/           # Axios API config
│
└── server/                  # Node.js + Express Backend
    ├── controllers/         # Business logic
    ├── models/              # Mongoose schemas
    ├── routes/              # API endpoints
    ├── middleware/          # Auth, Role-based access
    ├── seed/                # Database seeder
    └── config/              # DB connection
```

---

## ✨ Features

### Customer
- Dashboard with balance overview & charts
- Multiple account types (Savings, Current, Salary)
- Deposit & Withdrawal requests
- Money Transfer with fee calculation
- Loan Application with EMI calculator
- Bill Payment (Electricity, Gas, Water, Internet, Mobile)
- Transaction history with filters

### Employee
- Pending account activation
- Approve/reject deposit & withdrawal requests
- Customer KYC management

### Manager
- Analytics dashboard with Recharts
- Loan approval / rejection workflow
- Branch reports

### Admin
- Full user management (activate/deactivate)
- Employee creation & management
- System-wide analytics

---

## 🛠 Tech Stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| Frontend  | React 18, React Router v6, Tailwind CSS, DaisyUI, Recharts |
| Backend   | Node.js, Express.js                 |
| Database  | MongoDB, Mongoose                   |
| Auth      | JWT, bcryptjs                       |
| HTTP      | Axios                               |

---

## 📊 Sample Data
- 50 Customers (40 verified, 10 pending)
- 1 Admin + 1 Manager + 15 Employees
- 500+ Transactions (deposits, withdrawals, transfers, bills)
- 30 Loan Applications
- 20 Fixed Deposits

---

**Built with ❤️ using MERN Stack**
