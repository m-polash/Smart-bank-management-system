// Withdraw.js
import { useState, useEffect } from 'react';
import Layout from '../../components/common/Layout';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { FiArrowUpCircle } from 'react-icons/fi';

export default function Withdraw() {
  const [accounts, setAccounts] = useState([]);
  const [form, setForm] = useState({ accountId: '', amount: '', description: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/accounts/my').then(r => {
      const active = r.data.accounts.filter(a => a.status === 'active');
      setAccounts(active);
      if (active.length) setForm(f => ({ ...f, accountId: active[0]._id }));
    });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/transactions/withdraw', form);
      toast.success(res.data.message);
      setForm(f => ({ ...f, amount: '', description: '' }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="Withdraw Money">
      <div className="max-w-md mx-auto bg-white rounded-2xl shadow-sm border p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center"><FiArrowUpCircle size={24} className="text-orange-600" /></div>
          <div><h2 className="font-bold text-gray-800 text-lg">Withdraw Money</h2><p className="text-sm text-gray-400">Request will be processed by staff</p></div>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label"><span className="label-text font-medium">Account</span></label>
            <select className="select select-bordered w-full" value={form.accountId} onChange={e => setForm({ ...form, accountId: e.target.value })}>
              {accounts.map(a => <option key={a._id} value={a._id}>{a.accountNumber} - ৳{a.balance.toLocaleString()}</option>)}
            </select>
          </div>
          <div>
            <label className="label"><span className="label-text font-medium">Amount (৳)</span></label>
            <input type="number" className="input input-bordered w-full" placeholder="Enter amount" min="100" required
              value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} />
          </div>
          <div>
            <label className="label"><span className="label-text font-medium">Note</span></label>
            <input className="input input-bordered w-full" placeholder="Optional note"
              value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          </div>
          <button type="submit" className={`btn btn-warning w-full text-white ${loading ? 'loading' : ''}`} disabled={loading}>
            {loading ? 'Submitting...' : 'Submit Withdrawal Request'}
          </button>
        </form>
      </div>
    </Layout>
  );
}
