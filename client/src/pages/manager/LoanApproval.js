import { useState, useEffect } from 'react';
import Layout from '../../components/common/Layout';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function LoanApproval() {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ status: 'approved', approvedAmount: '', remarks: '' });

  const fetchLoans = () => {
    api.get('/loans?status=pending').then(r => setLoans(r.data.loans)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchLoans(); }, []);

  const handleReview = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/loans/${selected._id}/review`, form);
      toast.success(`Loan ${form.status}!`);
      setSelected(null);
      fetchLoans();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  return (
    <Layout title="Loan Approval">
      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 bg-white rounded-2xl shadow-sm border">
          {loading ? <div className="flex justify-center py-12"><span className="loading loading-spinner loading-lg text-primary"></span></div> : (
            <table className="table table-zebra">
              <thead><tr><th>Applicant</th><th>Type</th><th>Amount</th><th>Tenure</th><th>EMI</th><th>Action</th></tr></thead>
              <tbody>
                {loans.map(loan => (
                  <tr key={loan._id} className={selected?._id === loan._id ? 'bg-blue-50' : ''}>
                    <td><div className="font-medium">{loan.user?.name}</div><div className="text-xs text-gray-400">{loan.user?.phone}</div></td>
                    <td className="capitalize"><span className="badge badge-ghost badge-sm">{loan.loanType}</span></td>
                    <td className="font-bold">৳{loan.amount?.toLocaleString()}</td>
                    <td>{loan.tenure} mo</td>
                    <td>৳{loan.monthlyEMI?.toLocaleString()}</td>
                    <td><button className="btn btn-sm btn-primary" onClick={() => { setSelected(loan); setForm({ status: 'approved', approvedAmount: loan.amount, remarks: '' }); }}>Review</button></td>
                  </tr>
                ))}
                {loans.length === 0 && <tr><td colSpan="6" className="text-center py-8 text-gray-400">No pending loans</td></tr>}
              </tbody>
            </table>
          )}
        </div>

        {selected && (
          <div className="bg-white rounded-2xl shadow-sm border p-6">
            <h3 className="font-bold text-gray-800 mb-4">Review Loan</h3>
            <div className="text-sm space-y-2 mb-4 bg-gray-50 rounded-xl p-4">
              <div className="flex justify-between"><span className="text-gray-500">Applicant</span><span className="font-medium">{selected.user?.name}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Type</span><span className="capitalize">{selected.loanType}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Requested</span><span className="font-bold">৳{selected.amount?.toLocaleString()}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Interest</span><span>{selected.interestRate}% p.a.</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Purpose</span><span>{selected.purpose}</span></div>
            </div>
            <form onSubmit={handleReview} className="space-y-3">
              <div>
                <label className="label"><span className="label-text font-medium">Decision</span></label>
                <select className="select select-bordered w-full select-sm" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                  <option value="approved">Approve</option>
                  <option value="rejected">Reject</option>
                  <option value="under_review">Mark Under Review</option>
                </select>
              </div>
              {form.status === 'approved' && (
                <div>
                  <label className="label"><span className="label-text font-medium">Approved Amount</span></label>
                  <input type="number" className="input input-bordered w-full input-sm" value={form.approvedAmount} onChange={e => setForm({ ...form, approvedAmount: e.target.value })} />
                </div>
              )}
              <div>
                <label className="label"><span className="label-text font-medium">Remarks</span></label>
                <textarea className="textarea textarea-bordered w-full textarea-sm" rows="3" placeholder="Optional remarks..." value={form.remarks} onChange={e => setForm({ ...form, remarks: e.target.value })} />
              </div>
              <div className="flex gap-2">
                <button type="submit" className="btn btn-primary btn-sm flex-1">Submit</button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setSelected(null)}>Cancel</button>
              </div>
            </form>
          </div>
        )}
      </div>
    </Layout>
  );
}
