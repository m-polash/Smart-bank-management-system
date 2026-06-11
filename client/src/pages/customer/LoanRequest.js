import { useState, useEffect } from 'react';
import Layout from '../../components/common/Layout';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { FiDollarSign } from 'react-icons/fi';

const LOAN_RATES = { personal: 12, home: 9, car: 10, education: 8, business: 14, medical: 11 };

export default function LoanRequest() {
  const [accounts, setAccounts] = useState([]);
  const [loans, setLoans] = useState([]);
  const [form, setForm] = useState({ accountId: '', loanType: 'personal', amount: '', tenure: 12, purpose: '', collateral: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/accounts/my').then(r => {
      const active = r.data.accounts.filter(a => a.status === 'active');
      setAccounts(active);
      if (active.length) setForm(f => ({ ...f, accountId: active[0]._id }));
    });
    api.get('/loans').then(r => setLoans(r.data.loans));
  }, []);

  const rate = LOAN_RATES[form.loanType];
  const emi = form.amount && form.tenure ? Math.round((form.amount * (rate / 100 / 12) * Math.pow(1 + rate / 100 / 12, form.tenure)) / (Math.pow(1 + rate / 100 / 12, form.tenure) - 1)) : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/loans/apply', form);
      toast.success('Loan application submitted!');
      api.get('/loans').then(r => setLoans(r.data.loans));
      setForm(f => ({ ...f, amount: '', tenure: 12, purpose: '', collateral: '' }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Application failed');
    } finally {
      setLoading(false);
    }
  };

  const statusBadge = (status) => {
    const map = { pending: 'badge-warning', under_review: 'badge-info', approved: 'badge-success', rejected: 'badge-error', disbursed: 'badge-success' };
    return <span className={`badge badge-sm ${map[status] || 'badge-ghost'}`}>{status.replace('_', ' ')}</span>;
  };

  return (
    <Layout title="Loan Request">
      <div className="grid grid-cols-5 gap-6">
        {/* Form */}
        <div className="col-span-3 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
              <FiDollarSign size={20} className="text-purple-600" />
            </div>
            <h2 className="font-bold text-gray-800">Apply for a Loan</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label"><span className="label-text font-medium">Account</span></label>
                <select className="select select-bordered w-full" value={form.accountId} onChange={e => setForm({ ...form, accountId: e.target.value })}>
                  {accounts.map(a => <option key={a._id} value={a._id}>{a.accountNumber}</option>)}
                </select>
              </div>
              <div>
                <label className="label"><span className="label-text font-medium">Loan Type</span></label>
                <select className="select select-bordered w-full" value={form.loanType} onChange={e => setForm({ ...form, loanType: e.target.value })}>
                  {Object.keys(LOAN_RATES).map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)} ({LOAN_RATES[t]}%)</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label"><span className="label-text font-medium">Amount (৳)</span></label>
                <input type="number" className="input input-bordered w-full" placeholder="e.g. 500000" min="10000"
                  value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} required />
              </div>
              <div>
                <label className="label"><span className="label-text font-medium">Tenure (months)</span></label>
                <select className="select select-bordered w-full" value={form.tenure} onChange={e => setForm({ ...form, tenure: Number(e.target.value) })}>
                  {[6, 12, 24, 36, 48, 60].map(m => <option key={m} value={m}>{m} months</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="label"><span className="label-text font-medium">Purpose *</span></label>
              <input className="input input-bordered w-full" placeholder="Purpose of the loan" required
                value={form.purpose} onChange={e => setForm({ ...form, purpose: e.target.value })} />
            </div>
            <div>
              <label className="label"><span className="label-text font-medium">Collateral (Optional)</span></label>
              <input className="input input-bordered w-full" placeholder="Property, vehicle, etc."
                value={form.collateral} onChange={e => setForm({ ...form, collateral: e.target.value })} />
            </div>

            {/* EMI Preview */}
            {emi > 0 && (
              <div className="bg-purple-50 rounded-xl p-4 text-sm">
                <p className="font-semibold text-purple-800 mb-2">Loan Preview</p>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div><p className="text-purple-500">Interest Rate</p><p className="font-bold text-purple-800">{rate}% p.a.</p></div>
                  <div><p className="text-purple-500">Monthly EMI</p><p className="font-bold text-purple-800">৳{emi.toLocaleString()}</p></div>
                  <div><p className="text-purple-500">Total Payable</p><p className="font-bold text-purple-800">৳{(emi * form.tenure).toLocaleString()}</p></div>
                </div>
              </div>
            )}

            <button type="submit" className={`btn btn-primary w-full ${loading ? 'loading' : ''}`} disabled={loading}>
              {loading ? 'Submitting...' : 'Submit Application'}
            </button>
          </form>
        </div>

        {/* My Loans */}
        <div className="col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h3 className="font-bold text-gray-800 mb-4">My Applications</h3>
          <div className="space-y-3">
            {loans.map(loan => (
              <div key={loan._id} className="border rounded-xl p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <span className="font-semibold text-gray-800 capitalize">{loan.loanType} Loan</span>
                    <p className="text-sm text-gray-500">৳{loan.amount?.toLocaleString()}</p>
                  </div>
                  {statusBadge(loan.status)}
                </div>
                <p className="text-xs text-gray-400">{new Date(loan.createdAt).toLocaleDateString()} • {loan.tenure} months</p>
              </div>
            ))}
            {loans.length === 0 && <p className="text-gray-400 text-sm text-center py-6">No loan applications yet</p>}
          </div>
        </div>
      </div>
    </Layout>
  );
}
