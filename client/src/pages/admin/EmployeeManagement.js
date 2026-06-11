import { useState, useEffect } from 'react';
import Layout from '../../components/common/Layout';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function EmployeeManagement() {
  const [employees, setEmployees] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', role: 'employee', branch: 'Dhaka Main Branch' });
  const [loading, setLoading] = useState(false);

  const fetchEmployees = () => api.get('/employees').then(r => setEmployees(r.data.employees));
  useEffect(() => { fetchEmployees(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/employees', form);
      toast.success('Employee created!');
      setShowForm(false);
      setForm({ name: '', email: '', password: '', phone: '', role: 'employee', branch: 'Dhaka Main Branch' });
      fetchEmployees();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setLoading(false); }
  };

  return (
    <Layout title="Employee Management">
      <div className="flex justify-end mb-4">
        <button className="btn btn-primary btn-sm" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Add Employee'}
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-2xl shadow-sm border p-6 mb-6">
          <h3 className="font-bold text-gray-800 mb-4">Add New Employee</h3>
          <form onSubmit={handleCreate} className="grid grid-cols-3 gap-4">
            <div>
              <label className="label"><span className="label-text text-sm font-medium">Name</span></label>
              <input className="input input-bordered w-full input-sm" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="label"><span className="label-text text-sm font-medium">Email</span></label>
              <input type="email" className="input input-bordered w-full input-sm" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label className="label"><span className="label-text text-sm font-medium">Phone</span></label>
              <input className="input input-bordered w-full input-sm" required value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div>
              <label className="label"><span className="label-text text-sm font-medium">Password</span></label>
              <input type="password" className="input input-bordered w-full input-sm" required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
            </div>
            <div>
              <label className="label"><span className="label-text text-sm font-medium">Role</span></label>
              <select className="select select-bordered w-full select-sm" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                <option value="employee">Employee</option>
                <option value="manager">Manager</option>
              </select>
            </div>
            <div>
              <label className="label"><span className="label-text text-sm font-medium">Branch</span></label>
              <select className="select select-bordered w-full select-sm" value={form.branch} onChange={e => setForm({ ...form, branch: e.target.value })}>
                {['Dhaka Main Branch', 'Chittagong Branch', 'Sylhet Branch', 'Rajshahi Branch', 'Khulna Branch'].map(b => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
            <div className="col-span-3">
              <button type="submit" className={`btn btn-primary btn-sm ${loading ? 'loading' : ''}`} disabled={loading}>Create Employee</button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border">
        <table className="table table-zebra">
          <thead><tr><th>Employee</th><th>Phone</th><th>Role</th><th>Branch</th><th>Status</th></tr></thead>
          <tbody>
            {employees.map(e => (
              <tr key={e._id}>
                <td><div className="font-medium">{e.name}</div><div className="text-xs text-gray-400">{e.email}</div></td>
                <td className="text-sm">{e.phone}</td>
                <td><span className={`badge badge-sm ${e.role === 'manager' ? 'badge-primary' : 'badge-secondary'}`}>{e.role}</span></td>
                <td className="text-sm">{e.branch}</td>
                <td><span className={`badge badge-sm ${e.isActive ? 'badge-success' : 'badge-error'}`}>{e.isActive ? 'Active' : 'Inactive'}</span></td>
              </tr>
            ))}
            {employees.length === 0 && <tr><td colSpan="5" className="text-center py-8 text-gray-400">No employees found</td></tr>}
          </tbody>
        </table>
      </div>
    </Layout>
  );
}
