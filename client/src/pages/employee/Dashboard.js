import { useState, useEffect } from 'react';
import Layout from '../../components/common/Layout';
import api from '../../utils/api';
import { FiUsers, FiCheckSquare, FiArrowDownCircle, FiAlertCircle } from 'react-icons/fi';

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

export default function EmployeeDashboard() {
  const [stats, setStats] = useState({ pendingAccounts: 0, pendingDeposits: 0, pendingWithdrawals: 0, totalCustomers: 0 });
  const [recentTxns, setRecentTxns] = useState([]);

  useEffect(() => {
    Promise.all([
      api.get('/accounts?status=pending&limit=1'),
      api.get('/transactions?status=pending&type=deposit&limit=1'),
      api.get('/transactions?status=pending&type=withdrawal&limit=1'),
      api.get('/users/customers?limit=1'),
      api.get('/transactions?limit=8'),
    ]).then(([acc, dep, wit, cust, txns]) => {
      setStats({
        pendingAccounts: acc.data.total || 0,
        pendingDeposits: dep.data.total || 0,
        pendingWithdrawals: wit.data.total || 0,
        totalCustomers: cust.data.total || 0,
      });
      setRecentTxns(txns.data.transactions);
    });
  }, []);

  return (
    <Layout title="Employee Dashboard">
      <div className="grid grid-cols-4 gap-4 mb-6">
        <StatCard label="Pending Accounts" value={stats.pendingAccounts} icon={FiCheckSquare} color="bg-yellow-500" />
        <StatCard label="Pending Deposits" value={stats.pendingDeposits} icon={FiArrowDownCircle} color="bg-green-500" />
        <StatCard label="Pending Withdrawals" value={stats.pendingWithdrawals} icon={FiAlertCircle} color="bg-orange-500" />
        <StatCard label="Total Customers" value={stats.totalCustomers} icon={FiUsers} color="bg-blue-500" />
      </div>
      <div className="bg-white rounded-2xl shadow-sm border p-6">
        <h3 className="font-bold text-gray-800 mb-4">Recent Transactions</h3>
        <table className="table table-zebra">
          <thead><tr><th>Type</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead>
          <tbody>
            {recentTxns.map(t => (
              <tr key={t._id}>
                <td className="capitalize text-sm">{t.type?.replace('_', ' ')}</td>
                <td className="font-bold">৳{t.amount?.toLocaleString()}</td>
                <td><span className={`badge badge-sm ${t.status === 'completed' ? 'badge-success' : t.status === 'pending' ? 'badge-warning' : 'badge-error'}`}>{t.status}</span></td>
                <td className="text-sm text-gray-500">{new Date(t.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Layout>
  );
}
