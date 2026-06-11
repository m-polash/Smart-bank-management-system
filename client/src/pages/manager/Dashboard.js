import { useState, useEffect } from 'react';
import Layout from '../../components/common/Layout';
import api from '../../utils/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { FiUsers, FiDollarSign, FiTrendingUp, FiAlertCircle } from 'react-icons/fi';

const COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6'];

const StatCard = ({ label, value, icon: Icon, color }) => (
  <div className="bg-white rounded-2xl p-6 shadow-sm border">
    <div className="flex items-center justify-between mb-3">
      <span className="text-sm text-gray-500">{label}</span>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}><Icon size={20} className="text-white" /></div>
    </div>
    <div className="text-2xl font-black text-gray-800">{value}</div>
  </div>
);

export default function ManagerDashboard() {
  const [data, setData] = useState(null);

  useEffect(() => { api.get('/reports/dashboard').then(r => setData(r.data)); }, []);

  if (!data) return <Layout title="Manager Dashboard"><div className="flex justify-center py-20"><span className="loading loading-spinner loading-lg text-primary"></span></div></Layout>;

  const { stats, monthlyStats, dailyTxns } = data;
  const pieData = monthlyStats.map(s => ({ name: s._id?.replace('_', ' '), value: s.total }));

  return (
    <Layout title="Manager Dashboard">
      <div className="grid grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Customers" value={stats.totalUsers} icon={FiUsers} color="bg-blue-500" />
        <StatCard label="Active Accounts" value={stats.activeAccounts} icon={FiTrendingUp} color="bg-green-500" />
        <StatCard label="Pending Loans" value={stats.pendingLoans} icon={FiDollarSign} color="bg-yellow-500" />
        <StatCard label="Pending Accounts" value={stats.pendingAccounts} icon={FiAlertCircle} color="bg-red-500" />
      </div>
      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm border">
          <h3 className="font-bold text-gray-800 mb-4">Daily Transactions (Last 7 Days)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={dailyTxns}>
              <XAxis dataKey="_id" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="amount" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white rounded-2xl p-6 shadow-sm border">
          <h3 className="font-bold text-gray-800 mb-4">Monthly Transaction Breakdown</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label>
                {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Legend />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </Layout>
  );
}
