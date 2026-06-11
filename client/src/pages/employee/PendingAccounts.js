import { useState, useEffect } from 'react';
import Layout from '../../components/common/Layout';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function PendingAccounts() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAccounts = () => {
    api.get('/accounts?status=pending').then(r => setAccounts(r.data.accounts)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchAccounts(); }, []);

  const handleActivate = async (id) => {
    try {
      await api.put(`/accounts/${id}/activate`);
      toast.success('Account activated!');
      fetchAccounts();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  return (
    <Layout title="Pending Account Verifications">
      <div className="bg-white rounded-2xl shadow-sm border">
        {loading ? <div className="flex justify-center py-12"><span className="loading loading-spinner loading-lg text-primary"></span></div> : (
          <table className="table table-zebra">
            <thead><tr><th>Customer</th><th>Account Number</th><th>Type</th><th>KYC Status</th><th>Applied</th><th>Action</th></tr></thead>
            <tbody>
              {accounts.map(acc => (
                <tr key={acc._id}>
                  <td>
                    <div className="font-medium">{acc.user?.name}</div>
                    <div className="text-xs text-gray-400">{acc.user?.email}</div>
                  </td>
                  <td className="font-mono text-sm">{acc.accountNumber}</td>
                  <td className="capitalize">{acc.accountType}</td>
                  <td><span className={`badge badge-sm ${acc.user?.kycStatus === 'verified' ? 'badge-success' : 'badge-warning'}`}>{acc.user?.kycStatus}</span></td>
                  <td className="text-sm text-gray-500">{new Date(acc.createdAt).toLocaleDateString()}</td>
                  <td>
                    <button className="btn btn-sm btn-success text-white" onClick={() => handleActivate(acc._id)}>
                      Activate
                    </button>
                  </td>
                </tr>
              ))}
              {accounts.length === 0 && <tr><td colSpan="6" className="text-center py-8 text-gray-400">No pending accounts</td></tr>}
            </tbody>
          </table>
        )}
      </div>
    </Layout>
  );
}
