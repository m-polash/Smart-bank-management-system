import { useState, useEffect } from 'react';
import Layout from '../../components/common/Layout';
import api from '../../utils/api';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { FiUsers, FiCreditCard, FiDollarSign, FiActivity, FiTrendingUp, FiAlertCircle } from 'react-icons/fi';

const StatCard = ({ label, value, icon: Icon, color, sub }) => (
  <div className="bg-white rounded-2xl p-6 shadow-sm border">
    <div className="flex items-center justify-between mb-3">
      <span className="text-sm text-gray-500">{label}</span>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}><Icon size={20} className="text-white" /></div>
    </div>
    <div className="text-2xl font-black text-gray-800">{value}</div>
    {sub && <div className="text-xs text-gray-400 mt-1">{sub}</div>}
  </div>
);

export default function AdminDashboard() {
  const [data, setData] = useState(null);

  useEffect(() => { api.get('/reports/dashboard').then(r => setData(r.data)); }, []);

  if (!data) return <Layout title="Admin Dashboard"><div className="flex justify-center py-20"><span className="loading loading-spinner loading-lg text-primary"></span></div></Layout>;

  const { stats, dailyTxns } = data;

  return (
    <Layout title="Admin Dashboard">
      <div className="grid grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Customers" value={stats.totalUsers} icon={FiUsers} color="bg-blue-600" sub="Registered users" />
        <StatCard label="Active Accounts" value={stats.activeAccounts} icon={FiCreditCard} color="bg-green-600" sub={`${stats.pendingAccounts} pending`} />
        <StatCard label="Total Loans" value={stats.totalLoans} icon={FiDollarSign} color="bg-purple-600" sub={`${stats.pendingLoans} pending`} />
        <StatCard label="Transactions" value={stats.totalTransactions} icon={FiActivity} color="bg-orange-600" sub="Completed" />
      </div>

      <div className="grid grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm border">
          <h3 className="font-bold text-gray-800 mb-4">Transaction Volume (Last 7 Days)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={dailyTxns}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="_id" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Area type="monotone" dataKey="amount" stroke="#3b82f6" fill="#dbeafe" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white rounded-2xl p-6 shadow-sm border">
          <h3 className="font-bold text-gray-800 mb-4">Daily Transaction Count</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={dailyTxns}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="_id" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-2xl p-6 text-white">
          <FiTrendingUp size={28} className="mb-3" />
          <p className="text-blue-200 text-sm">Approved Loans</p>
          <p className="text-3xl font-black">{stats.approvedLoans}</p>
        </div>
        <div className="bg-gradient-to-br from-green-600 to-green-800 rounded-2xl p-6 text-white">
          <FiCreditCard size={28} className="mb-3" />
          <p className="text-green-200 text-sm">Total Accounts</p>
          <p className="text-3xl font-black">{stats.totalAccounts}</p>
        </div>
        <div className="bg-gradient-to-br from-orange-500 to-orange-700 rounded-2xl p-6 text-white">
          <FiAlertCircle size={28} className="mb-3" />
          <p className="text-orange-200 text-sm">Pending Reviews</p>
          <p className="text-3xl font-black">{stats.pendingAccounts + stats.pendingLoans}</p>
        </div>
      </div>
    </Layout>
  );
}
