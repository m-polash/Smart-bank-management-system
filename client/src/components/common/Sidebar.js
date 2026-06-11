import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  FiHome, FiCreditCard, FiArrowDownCircle, FiArrowUpCircle, FiRepeat,
  FiFileText, FiAlertCircle, FiUsers, FiCheckSquare, FiBarChart2,
  FiDollarSign, FiShield, FiLogOut, FiUser, FiBell, FiZap
} from 'react-icons/fi';

const navItems = {
  customer: [
    { icon: FiHome, label: 'Dashboard', path: '/customer/dashboard' },
    { icon: FiCreditCard, label: 'My Accounts', path: '/customer/accounts' },
    { icon: FiArrowDownCircle, label: 'Deposit', path: '/customer/deposit' },
    { icon: FiArrowUpCircle, label: 'Withdraw', path: '/customer/withdraw' },
    { icon: FiRepeat, label: 'Transfer', path: '/customer/transfer' },
    { icon: FiFileText, label: 'Transactions', path: '/customer/transactions' },
    { icon: FiDollarSign, label: 'Loan Request', path: '/customer/loan' },
    { icon: FiZap, label: 'Bill Payment', path: '/customer/bills' },
    { icon: FiUser, label: 'Profile', path: '/customer/profile' },
  ],
  employee: [
    { icon: FiHome, label: 'Dashboard', path: '/employee/dashboard' },
    { icon: FiCheckSquare, label: 'Pending Accounts', path: '/employee/pending-accounts' },
    { icon: FiArrowDownCircle, label: 'Deposit Requests', path: '/employee/deposit-requests' },
    { icon: FiUsers, label: 'Customers', path: '/employee/customers' },
  ],
  manager: [
    { icon: FiHome, label: 'Dashboard', path: '/manager/dashboard' },
    { icon: FiDollarSign, label: 'Loan Approval', path: '/manager/loans' },
    { icon: FiBarChart2, label: 'Reports', path: '/manager/reports' },
  ],
  admin: [
    { icon: FiHome, label: 'Dashboard', path: '/admin/dashboard' },
    { icon: FiUsers, label: 'User Management', path: '/admin/users' },
    { icon: FiShield, label: 'Employees', path: '/admin/employees' },
    { icon: FiBarChart2, label: 'Reports', path: '/admin/reports' },
  ],
};

const roleColors = {
  customer: 'from-blue-700 to-blue-900',
  employee: 'from-green-700 to-green-900',
  manager: 'from-purple-700 to-purple-900',
  admin: 'from-gray-800 to-gray-900',
};

export default function Sidebar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const items = navItems[user?.role] || [];
  const gradient = roleColors[user?.role] || 'from-blue-700 to-blue-900';

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className={`w-64 min-h-screen bg-gradient-to-b ${gradient} text-white flex flex-col`}>
      {/* Logo */}
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-yellow-400 rounded-xl flex items-center justify-center text-blue-900 font-black text-lg">SB</div>
          <div>
            <div className="font-bold text-lg leading-tight">Smart Bank</div>
            <div className="text-xs text-white/60 capitalize">{user?.role} Portal</div>
          </div>
        </div>
      </div>

      {/* User info */}
      <div className="px-4 py-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center font-bold text-sm">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="overflow-hidden">
            <div className="text-sm font-semibold truncate">{user?.name}</div>
            <div className="text-xs text-white/50 truncate">{user?.email}</div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 overflow-y-auto">
        {items.map(({ icon: Icon, label, path }) => {
          const active = location.pathname === path;
          return (
            <Link key={path} to={path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl mb-1 text-sm font-medium transition-all
                ${active ? 'bg-white/20 text-white shadow-lg' : 'text-white/70 hover:bg-white/10 hover:text-white'}`}>
              <Icon size={18} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-3 border-t border-white/10">
        <button onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-white/70 hover:bg-red-500/20 hover:text-red-300 transition-all">
          <FiLogOut size={18} />
          Logout
        </button>
      </div>
    </div>
  );
}
