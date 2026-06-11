import { useState, useEffect } from 'react';
import Layout from '../../components/common/Layout';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function UserManagement() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  const fetchCustomers = (s = '') => {
    setLoading(true);
    api.get(`/users/customers?search=${s}&limit=30`).then(r => {
      setCustomers(r.data.customers);
      setTotal(r.data.total);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { fetchCustomers(); }, []);

  const handleToggle = async (id) => {
    try {
      const res = await api.put(`/users/${id}/toggle-status`);
      toast.success(res.data.message);
      fetchCustomers(search);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  return (
    <Layout title="User Management">
      <div className="bg-white rounded-2xl shadow-sm border">
        <div className="p-4 border-b flex items-center justify-between">
          <input className="input input-bordered w-80 input-sm" placeholder="Search users..."
            value={search} onChange={e => { setSearch(e.target.value); fetchCustomers(e.target.value); }} />
          <span className="text-sm text-gray-400">Total: {total} customers</span>
        </div>
        {loading ? <div className="flex justify-center py-12"><span className="loading loading-spinner loading-lg text-primary"></span></div> : (
          <table className="table table-zebra">
            <thead><tr><th>Customer</th><th>Phone</th><th>KYC</th><th>Branch</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {customers.map(c => (
                <tr key={c._id}>
                  <td><div className="font-medium">{c.name}</div><div className="text-xs text-gray-400">{c.email}</div></td>
                  <td className="text-sm">{c.phone}</td>
                  <td><span className={`badge badge-sm ${c.kycStatus === 'verified' ? 'badge-success' : 'badge-warning'}`}>{c.kycStatus}</span></td>
                  <td className="text-sm">{c.branch}</td>
                  <td><span className={`badge badge-sm ${c.isActive ? 'badge-success' : 'badge-error'}`}>{c.isActive ? 'Active' : 'Inactive'}</span></td>
                  <td>
                    <button className={`btn btn-xs ${c.isActive ? 'btn-error' : 'btn-success'} text-white`} onClick={() => handleToggle(c._id)}>
                      {c.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </Layout>
  );
}
