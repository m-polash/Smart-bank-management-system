import { useState, useEffect } from 'react';
import Layout from '../../components/common/Layout';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { FiZap, FiCheckCircle } from 'react-icons/fi';

const BILLS = [
  { type: 'electricity', label: 'Electricity', icon: '⚡', provider: 'BPDB' },
  { type: 'gas', label: 'Gas', icon: '🔥', provider: 'Titas Gas' },
  { type: 'water', label: 'Water', icon: '💧', provider: 'DWASA' },
  { type: 'internet', label: 'Internet', icon: '🌐', provider: 'ISP' },
  { type: 'mobile', label: 'Mobile Recharge', icon: '📱', provider: 'Any Operator' },
];

export default function BillPayment() {
  const [accounts, setAccounts] = useState([]);
  const [form, setForm] = useState({ accountId: '', billType: 'electricity', billNumber: '', amount: '' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);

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
      const res = await api.post('/bills/pay', form);
      setSuccess(res.data.transaction);
      toast.success('Bill paid successfully!');
      api.get('/accounts/my').then(r => setAccounts(r.data.accounts.filter(a => a.status === 'active')));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="Bill Payment">
      <div className="max-w-2xl mx-auto space-y-6">
        {success && (
          <div className="bg-green-50 border border-green-200 rounded-2xl p-6 text-center">
            <FiCheckCircle size={40} className="text-green-500 mx-auto mb-2" />
            <h3 className="font-bold text-green-800 text-lg">Payment Successful!</h3>
            <p className="text-green-600 text-sm">Ref: {success.transactionId}</p>
            <button className="btn btn-sm btn-ghost mt-3" onClick={() => setSuccess(null)}>Pay Another Bill</button>
          </div>
        )}

        {/* Bill type selector */}
        <div className="grid grid-cols-5 gap-3">
          {BILLS.map(bill => (
            <button key={bill.type} type="button"
              className={`rounded-2xl p-4 text-center border-2 transition-all ${form.billType === bill.type ? 'border-blue-500 bg-blue-50' : 'border-gray-200 bg-white hover:border-gray-300'}`}
              onClick={() => setForm({ ...form, billType: bill.type })}>
              <span className="text-2xl">{bill.icon}</span>
              <p className="text-xs font-medium mt-1">{bill.label}</p>
            </button>
          ))}
        </div>

        <div className="bg-white rounded-2xl shadow-sm border p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center"><FiZap size={24} className="text-yellow-600" /></div>
            <div>
              <h2 className="font-bold text-gray-800 text-lg">{BILLS.find(b => b.type === form.billType)?.label}</h2>
              <p className="text-sm text-gray-400">{BILLS.find(b => b.type === form.billType)?.provider}</p>
            </div>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label"><span className="label-text font-medium">Pay From Account</span></label>
              <select className="select select-bordered w-full" value={form.accountId} onChange={e => setForm({ ...form, accountId: e.target.value })}>
                {accounts.map(a => <option key={a._id} value={a._id}>{a.accountNumber} - ৳{a.balance.toLocaleString()}</option>)}
              </select>
            </div>
            <div>
              <label className="label"><span className="label-text font-medium">Bill / Account Number *</span></label>
              <input className="input input-bordered w-full" placeholder="Enter bill number" required
                value={form.billNumber} onChange={e => setForm({ ...form, billNumber: e.target.value })} />
            </div>
            <div>
              <label className="label"><span className="label-text font-medium">Amount (৳) *</span></label>
              <input type="number" className="input input-bordered w-full" placeholder="Enter amount" min="10" required
                value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} />
            </div>
            <button type="submit" className={`btn btn-warning w-full text-white ${loading ? 'loading' : ''}`} disabled={loading}>
              {loading ? 'Processing...' : `Pay ৳${form.amount || '0'}`}
            </button>
          </form>
        </div>
      </div>
    </Layout>
  );
}
