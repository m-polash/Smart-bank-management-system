import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../../components/common/Layout';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { FiArrowDownCircle, FiArrowUpCircle, FiRepeat, FiDollarSign, FiZap, FiCreditCard } from 'react-icons/fi';

const StatCard = ({ label, value, icon: Icon, color }) => (
  <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
    <div className="flex items-center justify-between mb-3">
      <span className="text-sm text-gray-500 font-medium">{label}</span>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
        <Icon size={20} className="text-white" />
      </div>
    </div>
    <div className="text-2xl font-black text-gray-800">{value}</div>
  </div>
);

export default function CustomerDashboard() {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/accounts/my'),
      api.get('/transactions?limit=10')
    ]).then(([accRes, txnRes]) => {
      setAccounts(accRes.data.accounts);
      setTransactions(txnRes.data.transactions);
    }).finally(() => setLoading(false));
  }, []);

  const totalBalance = accounts.reduce((s, a) => s + a.balance, 0);
  const activeAccounts = accounts.filter(a => a.status === 'active').length;

  const chartData = transactions.slice(0, 7).reverse().map((t, i) => ({
    name: `Day ${i + 1}`,
    amount: t.type === 'deposit' ? t.amount : -t.amount,
  }));

  const quickActions = [
    { icon: FiArrowDownCircle, label: 'Deposit', path: '/customer/deposit', color: 'bg-green-500' },
    { icon: FiArrowUpCircle, label: 'Withdraw', path: '/customer/withdraw', color: 'bg-orange-500' },
    { icon: FiRepeat, label: 'Transfer', path: '/customer/transfer', color: 'bg-blue-500' },
    { icon: FiDollarSign, label: 'Loan', path: '/customer/loan', color: 'bg-purple-500' },
    { icon: FiZap, label: 'Bills', path: '/customer/bills', color: 'bg-yellow-500' },
    { icon: FiCreditCard, label: 'Accounts', path: '/customer/accounts', color: 'bg-pink-500' },
  ];

  if (loading) return <Layout title="Dashboard"><div className="flex justify-center py-20"><span className="loading loading-spinner loading-lg text-primary"></span></div></Layout>;

  return (
    <Layout title="Dashboard">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-2xl p-6 text-white mb-6">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-blue-200 text-sm mb-1">Welcome back,</p>
            <h2 className="text-2xl font-black">{user?.name}</h2>
            <p className="text-blue-200 text-sm mt-1">
              {user?.kycStatus === 'verified' ? '✅ KYC Verified' : '⏳ KYC Pending Verification'}
            </p>
          </div>
          <div className="text-right">
            <p className="text-blue-200 text-sm">Total Balance</p>
            <p className="text-3xl font-black">৳{totalBalance.toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Balance" value={`৳${totalBalance.toLocaleString()}`} icon={FiCreditCard} color="bg-blue-500" />
        <StatCard label="Active Accounts" value={activeAccounts} icon={FiCreditCard} color="bg-green-500" />
        <StatCard label="Total Transactions" value={transactions.length} icon={FiRepeat} color="bg-purple-500" />
        <StatCard label="Branch" value={user?.branch?.split(' ')[0] || 'Main'} icon={FiZap} color="bg-orange-500" />
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-800 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-3 gap-3">
            {quickActions.map(({ icon: Icon, label, path, color }) => (
              <Link key={path} to={path} className="flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                <div className={`w-10 h-10 ${color} rounded-xl flex items-center justify-center`}>
                  <Icon size={18} className="text-white" />
                </div>
                <span className="text-xs font-medium text-gray-600">{label}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Chart */}
        <div className="col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-800 mb-4">Recent Activity</h3>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={chartData}>
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Area type="monotone" dataKey="amount" stroke="#3b82f6" fill="#dbeafe" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="mt-6 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-800">Recent Transactions</h3>
          <Link to="/customer/transactions" className="text-blue-600 text-sm font-medium hover:underline">View All</Link>
        </div>
        <div className="space-y-3">
          {transactions.slice(0, 5).map(txn => (
            <div key={txn._id} className="flex items-center justify-between py-3 border-b last:border-0">
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center ${
                  txn.type === 'deposit' ? 'bg-green-100' : txn.type === 'withdrawal' ? 'bg-red-100' : 'bg-blue-100'
                }`}>
                  {txn.type === 'deposit' ? <FiArrowDownCircle className="text-green-600" size={16} /> :
                   txn.type === 'withdrawal' ? <FiArrowUpCircle className="text-red-600" size={16} /> :
                   <FiRepeat className="text-blue-600" size={16} />}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-800 capitalize">{txn.type.replace('_', ' ')}</p>
                  <p className="text-xs text-gray-400">{new Date(txn.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
              <div className="text-right">
                <span className={`font-bold ${txn.type === 'deposit' ? 'text-green-600' : 'text-red-600'}`}>
                  {txn.type === 'deposit' ? '+' : '-'}৳{txn.amount.toLocaleString()}
                </span>
                <div className={`badge badge-sm ml-2 ${txn.status === 'completed' ? 'badge-success' : txn.status === 'pending' ? 'badge-warning' : 'badge-error'}`}>
                  {txn.status}
                </div>
              </div>
            </div>
          ))}
          {transactions.length === 0 && <p className="text-center text-gray-400 py-6">No transactions yet</p>}
        </div>
      </div>
    </Layout>
  );
}
