import { useState, useEffect } from 'react';
import Layout from '../../components/common/Layout';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { FiRepeat, FiCheckCircle } from 'react-icons/fi';

export default function Transfer() {
  const [accounts, setAccounts] = useState([]);
  const [form, setForm] = useState({ fromAccountId: '', toAccountNumber: '', amount: '', description: '' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    api.get('/accounts/my').then(res => {
      const active = res.data.accounts.filter(a => a.status === 'active');
      setAccounts(active);
      if (active.length) setForm(f => ({ ...f, fromAccountId: active[0]._id }));
    });
  }, []);

  const selectedAccount = accounts.find(a => a._id === form.fromAccountId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.fromAccountId || !form.toAccountNumber || !form.amount) return toast.error('Fill all required fields');
    if (Number(form.amount) <= 0) return toast.error('Enter valid amount');
    setLoading(true);
    try {
      const res = await api.post('/transactions/transfer', form);
      setSuccess(res.data);
      toast.success('Transfer successful!');
      setForm(f => ({ ...f, toAccountNumber: '', amount: '', description: '' }));
      // Refresh accounts
      api.get('/accounts/my').then(r => setAccounts(r.data.accounts.filter(a => a.status === 'active')));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Transfer failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="Money Transfer">
      <div className="max-w-xl mx-auto">
        {success && (
          <div className="bg-green-50 border border-green-200 rounded-2xl p-6 mb-6 text-center">
            <FiCheckCircle size={40} className="text-green-500 mx-auto mb-2" />
            <h3 className="font-bold text-green-800 text-lg">Transfer Successful!</h3>
            <p className="text-green-600 text-sm mt-1">Transaction ID: {success.transaction?.transactionId}</p>
            <button className="btn btn-sm btn-ghost mt-3" onClick={() => setSuccess(null)}>New Transfer</button>
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <FiRepeat size={24} className="text-blue-600" />
            </div>
            <div>
              <h2 className="font-bold text-gray-800 text-lg">Send Money</h2>
              <p className="text-sm text-gray-400">Transfer to any Smart Bank account</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="label"><span className="label-text font-medium">From Account</span></label>
              <select className="select select-bordered w-full" value={form.fromAccountId}
                onChange={e => setForm({ ...form, fromAccountId: e.target.value })}>
                {accounts.map(acc => (
                  <option key={acc._id} value={acc._id}>
                    {acc.accountNumber} ({acc.accountType}) - ৳{acc.balance.toLocaleString()}
                  </option>
                ))}
              </select>
              {selectedAccount && (
                <p className="text-xs text-gray-400 mt-1">Available: ৳{selectedAccount.balance.toLocaleString()}</p>
              )}
            </div>

            <div>
              <label className="label"><span className="label-text font-medium">To Account Number *</span></label>
              <input className="input input-bordered w-full" placeholder="Enter recipient account number"
                value={form.toAccountNumber} onChange={e => setForm({ ...form, toAccountNumber: e.target.value })} required />
            </div>

            <div>
              <label className="label"><span className="label-text font-medium">Amount (৳) *</span></label>
              <input type="number" className="input input-bordered w-full" placeholder="0.00" min="1"
                value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} required />
              {form.amount > 50000 && <p className="text-xs text-orange-500 mt-1">⚠️ 0.1% fee applies for amounts above ৳50,000</p>}
            </div>

            <div>
              <label className="label"><span className="label-text font-medium">Note (Optional)</span></label>
              <input className="input input-bordered w-full" placeholder="What's this for?"
                value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
            </div>

            <div className="bg-blue-50 rounded-xl p-4 text-sm text-blue-700">
              <p className="font-medium mb-1">Transfer Summary</p>
              <div className="flex justify-between"><span>Amount</span><span>৳{Number(form.amount || 0).toLocaleString()}</span></div>
              <div className="flex justify-between"><span>Fee</span><span>৳{form.amount > 50000 ? Math.round(form.amount * 0.001).toLocaleString() : '0'}</span></div>
              <div className="flex justify-between font-bold mt-1 pt-1 border-t border-blue-200">
                <span>Total Deduction</span>
                <span>৳{(Number(form.amount || 0) + (form.amount > 50000 ? Math.round(form.amount * 0.001) : 0)).toLocaleString()}</span>
              </div>
            </div>

            <button type="submit" className={`btn btn-primary w-full ${loading ? 'loading' : ''}`} disabled={loading || !accounts.length}>
              {loading ? 'Processing...' : 'Send Money'}
            </button>
          </form>
        </div>
      </div>
    </Layout>
  );
}
