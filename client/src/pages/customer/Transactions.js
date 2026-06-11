import { useState, useEffect } from 'react';
import Layout from '../../components/common/Layout';
import api from '../../utils/api';
import { FiArrowDownCircle, FiArrowUpCircle, FiRepeat, FiZap } from 'react-icons/fi';

const typeIcon = { deposit: <FiArrowDownCircle className="text-green-500" />, withdrawal: <FiArrowUpCircle className="text-red-500" />, transfer: <FiRepeat className="text-blue-500" />, bill_payment: <FiZap className="text-yellow-500" /> };
const typeColor = { deposit: 'text-green-600', withdrawal: 'text-red-600', transfer: 'text-blue-600', bill_payment: 'text-yellow-600' };

export default function Transactions() {
  const [txns, setTxns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({ type: '', status: '' });
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: 20, ...Object.fromEntries(Object.entries(filter).filter(([,v]) => v)) });
    api.get(`/transactions?${params}`).then(r => { setTxns(r.data.transactions); setTotal(r.data.total); }).finally(() => setLoading(false));
  }, [page, filter]);

  return (
    <Layout title="Transaction History">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
        {/* Filters */}
        <div className="p-6 border-b flex gap-3 items-center">
          <select className="select select-bordered select-sm" value={filter.type} onChange={e => setFilter({ ...filter, type: e.target.value })}>
            <option value="">All Types</option>
            <option value="deposit">Deposit</option>
            <option value="withdrawal">Withdrawal</option>
            <option value="transfer">Transfer</option>
            <option value="bill_payment">Bill Payment</option>
          </select>
          <select className="select select-bordered select-sm" value={filter.status} onChange={e => setFilter({ ...filter, status: e.target.value })}>
            <option value="">All Status</option>
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
          </select>
          <span className="text-sm text-gray-400 ml-auto">Total: {total} transactions</span>
        </div>

        {/* Table */}
        {loading ? <div className="flex justify-center py-12"><span className="loading loading-spinner loading-md text-primary"></span></div> : (
          <table className="table table-zebra">
            <thead>
              <tr><th>Type</th><th>Description</th><th>Amount</th><th>Status</th><th>Date</th></tr>
            </thead>
            <tbody>
              {txns.map(txn => (
                <tr key={txn._id}>
                  <td>
                    <div className="flex items-center gap-2">
                      {typeIcon[txn.type] || <FiRepeat />}
                      <span className="capitalize text-sm">{txn.type.replace('_', ' ')}</span>
                    </div>
                  </td>
                  <td><p className="text-sm text-gray-600">{txn.description || '-'}</p><p className="text-xs text-gray-400 font-mono">{txn.transactionId}</p></td>
                  <td className={`font-bold ${typeColor[txn.type] || ''}`}>
                    {txn.type === 'deposit' ? '+' : '-'}৳{txn.amount?.toLocaleString()}
                  </td>
                  <td><span className={`badge badge-sm ${txn.status === 'completed' ? 'badge-success' : txn.status === 'pending' ? 'badge-warning' : 'badge-error'}`}>{txn.status}</span></td>
                  <td className="text-sm text-gray-500">{new Date(txn.createdAt).toLocaleDateString('en-BD')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* Pagination */}
        <div className="p-4 flex justify-center gap-2">
          <button className="btn btn-sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Prev</button>
          <span className="btn btn-sm btn-ghost no-animation">Page {page}</span>
          <button className="btn btn-sm" disabled={txns.length < 20} onClick={() => setPage(p => p + 1)}>Next</button>
        </div>
      </div>
    </Layout>
  );
}
