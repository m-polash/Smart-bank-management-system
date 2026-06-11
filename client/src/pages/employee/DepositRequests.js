import { useState, useEffect } from 'react';
import Layout from '../../components/common/Layout';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function DepositRequests() {
  const [txns, setTxns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('deposit');

  const fetchTxns = () => {
    api.get(`/transactions?status=pending&type=${tab}`).then(r => setTxns(r.data.transactions)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchTxns(); }, [tab]);

  const handleApprove = async (id) => {
    try {
      await api.put(`/transactions/${id}/approve`);
      toast.success('Transaction approved!');
      fetchTxns();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  return (
    <Layout title="Pending Transactions">
      <div className="tabs tabs-boxed mb-4 bg-white w-fit rounded-xl p-1 shadow-sm border">
        <button className={`tab ${tab === 'deposit' ? 'tab-active' : ''}`} onClick={() => setTab('deposit')}>Deposits</button>
        <button className={`tab ${tab === 'withdrawal' ? 'tab-active' : ''}`} onClick={() => setTab('withdrawal')}>Withdrawals</button>
      </div>
      <div className="bg-white rounded-2xl shadow-sm border">
        {loading ? <div className="flex justify-center py-12"><span className="loading loading-spinner loading-lg text-primary"></span></div> : (
          <table className="table table-zebra">
            <thead><tr><th>Customer</th><th>Account</th><th>Amount</th><th>Note</th><th>Date</th><th>Action</th></tr></thead>
            <tbody>
              {txns.map(t => (
                <tr key={t._id}>
                  <td><div className="font-medium">{t.user?.name}</div><div className="text-xs text-gray-400">{t.user?.email}</div></td>
                  <td className="font-mono text-sm">{t.fromAccount?.accountNumber}</td>
                  <td className="font-bold text-green-600">৳{t.amount?.toLocaleString()}</td>
                  <td className="text-sm text-gray-500">{t.description || '-'}</td>
                  <td className="text-sm text-gray-500">{new Date(t.createdAt).toLocaleDateString()}</td>
                  <td>
                    <button className="btn btn-sm btn-success text-white" onClick={() => handleApprove(t._id)}>Approve</button>
                  </td>
                </tr>
              ))}
              {txns.length === 0 && <tr><td colSpan="6" className="text-center py-8 text-gray-400">No pending {tab}s</td></tr>}
            </tbody>
          </table>
        )}
      </div>
    </Layout>
  );
}
