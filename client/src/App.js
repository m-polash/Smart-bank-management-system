import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Customer Pages
import CustomerDashboard from './pages/customer/Dashboard';
import MyAccounts from './pages/customer/MyAccounts';
import Deposit from './pages/customer/Deposit';
import Withdraw from './pages/customer/Withdraw';
import Transfer from './pages/customer/Transfer';
import LoanRequest from './pages/customer/LoanRequest';
import Transactions from './pages/customer/Transactions';
import BillPayment from './pages/customer/BillPayment';
import CustomerProfile from './pages/customer/Profile';

// Employee Pages
import EmployeeDashboard from './pages/employee/Dashboard';
import PendingAccounts from './pages/employee/PendingAccounts';
import DepositRequests from './pages/employee/DepositRequests';
import CustomerManagement from './pages/employee/CustomerManagement';

// Manager Pages
import ManagerDashboard from './pages/manager/Dashboard';
import LoanApproval from './pages/manager/LoanApproval';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import UserManagement from './pages/admin/UserManagement';
import EmployeeManagement from './pages/admin/EmployeeManagement';

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center"><span className="loading loading-spinner loading-lg text-primary"></span></div>;
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to={`/${user.role}/dashboard`} />;
  return children;
};

const RoleRedirect = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  return <Navigate to={`/${user.role}/dashboard`} />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
        <Routes>
          <Route path="/" element={<RoleRedirect />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Customer Routes */}
          <Route path="/customer/dashboard" element={<ProtectedRoute roles={['customer']}><CustomerDashboard /></ProtectedRoute>} />
          <Route path="/customer/accounts" element={<ProtectedRoute roles={['customer']}><MyAccounts /></ProtectedRoute>} />
          <Route path="/customer/deposit" element={<ProtectedRoute roles={['customer']}><Deposit /></ProtectedRoute>} />
          <Route path="/customer/withdraw" element={<ProtectedRoute roles={['customer']}><Withdraw /></ProtectedRoute>} />
          <Route path="/customer/transfer" element={<ProtectedRoute roles={['customer']}><Transfer /></ProtectedRoute>} />
          <Route path="/customer/loan" element={<ProtectedRoute roles={['customer']}><LoanRequest /></ProtectedRoute>} />
          <Route path="/customer/transactions" element={<ProtectedRoute roles={['customer']}><Transactions /></ProtectedRoute>} />
          <Route path="/customer/bills" element={<ProtectedRoute roles={['customer']}><BillPayment /></ProtectedRoute>} />
          <Route path="/customer/profile" element={<ProtectedRoute roles={['customer']}><CustomerProfile /></ProtectedRoute>} />

          {/* Employee Routes */}
          <Route path="/employee/dashboard" element={<ProtectedRoute roles={['employee']}><EmployeeDashboard /></ProtectedRoute>} />
          <Route path="/employee/pending-accounts" element={<ProtectedRoute roles={['employee']}><PendingAccounts /></ProtectedRoute>} />
          <Route path="/employee/deposit-requests" element={<ProtectedRoute roles={['employee']}><DepositRequests /></ProtectedRoute>} />
          <Route path="/employee/customers" element={<ProtectedRoute roles={['employee']}><CustomerManagement /></ProtectedRoute>} />

          {/* Manager Routes */}
          <Route path="/manager/dashboard" element={<ProtectedRoute roles={['manager']}><ManagerDashboard /></ProtectedRoute>} />
          <Route path="/manager/loans" element={<ProtectedRoute roles={['manager']}><LoanApproval /></ProtectedRoute>} />

          {/* Admin Routes */}
          <Route path="/admin/dashboard" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><UserManagement /></ProtectedRoute>} />
          <Route path="/admin/employees" element={<ProtectedRoute roles={['admin']}><EmployeeManagement /></ProtectedRoute>} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
