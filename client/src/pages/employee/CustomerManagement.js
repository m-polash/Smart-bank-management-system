import { useState, useEffect } from 'react';
import Layout from '../../components/common/Layout';
import api from '../../utils/api';

export default function CustomerManagement() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchCustomers = (s = '') => {
    setLoading(true);
    api.get(`/users/customers?search=${s}`).then(r => setCustomers(r.data.customers)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchCustomers(); }, []);

  return (
    <Layout title="Customer Management">
      <div className="bg-white rounded-2xl shadow-sm border">
        <div className="p-4 border-b">
          <input className="input input-bordered w-80" placeholder="Search by name or email..."
            value={search} onChange={e => { setSearch(e.target.value); fetchCustomers(e.target.value); }} />
        </div>
        {loading ? <div className="flex justify-center py-12"><span className="loading loading-spinner loading-lg text-primary"></span></div> : (
          <table className="table table-zebra">
            <thead><tr><th>Customer</th><th>Phone</th><th>KYC</th><th>Branch</th><th>Joined</th></tr></thead>
            <tbody>
              {customers.map(c => (
                <tr key={c._id}>
                  <td><div className="font-medium">{c.name}</div><div className="text-xs text-gray-400">{c.email}</div></td>
                  <td className="text-sm">{c.phone}</td>
                  <td><span className={`badge badge-sm ${c.kycStatus === 'verified' ? 'badge-success' : 'badge-warning'}`}>{c.kycStatus}</span></td>
                  <td className="text-sm">{c.branch}</td>
                  <td className="text-sm text-gray-500">{new Date(c.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </Layout>
  );
}
