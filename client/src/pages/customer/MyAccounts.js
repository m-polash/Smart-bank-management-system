// MyAccounts.js
import { useState, useEffect } from 'react';
import Layout from '../../components/common/Layout';
import api from '../../utils/api';
import { FiCreditCard, FiTrendingUp } from 'react-icons/fi';

export default function MyAccounts() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { api.get('/accounts/my').then(r => setAccounts(r.data.accounts)).finally(() => setLoading(false)); }, []);

  const statusColor = { active: 'badge-success', pending: 'badge-warning', suspended: 'badge-error', closed: 'badge-ghost' };

  return (
    <Layout title="My Accounts">
      {loading ? <div className="flex justify-center py-20"><span className="loading loading-spinner loading-lg text-primary"></span></div> : (
        <div className="grid grid-cols-3 gap-6">
          {accounts.map(acc => (
            <div key={acc._id} className={`rounded-2xl p-6 text-white shadow-lg ${acc.accountType === 'savings' ? 'bg-gradient-to-br from-blue-600 to-blue-800' : acc.accountType === 'current' ? 'bg-gradient-to-br from-purple-600 to-purple-800' : 'bg-gradient-to-br from-green-600 to-green-800'}`}>
              <div className="flex justify-between mb-6">
                <FiCreditCard size={24} />
                <span className={`badge badge-sm ${statusColor[acc.status]}`}>{acc.status}</span>
              </div>
              <p className="text-white/60 text-sm">Account Number</p>
              <p className="font-mono text-lg font-bold tracking-wider mb-4">{acc.accountNumber}</p>
              <p className="text-white/60 text-sm">Balance</p>
              <p className="text-3xl font-black">৳{acc.balance.toLocaleString()}</p>
              <div className="mt-4 pt-4 border-t border-white/20 flex justify-between text-sm text-white/70">
                <span className="capitalize">{acc.accountType}</span>
                <span className="flex items-center gap-1"><FiTrendingUp size={14} />{acc.interestRate}% p.a.</span>
              </div>
            </div>
          ))}
          {accounts.length === 0 && <div className="col-span-3 text-center py-20 text-gray-400">No accounts found</div>}
        </div>
      )}
    </Layout>
  );
}
