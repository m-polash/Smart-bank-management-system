import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', address: '', gender: 'male', nid: '' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(form);
      toast.success('Account created! Pending verification.');
      navigate('/customer/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 to-indigo-900 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-6">
          <div className="inline-flex w-12 h-12 bg-yellow-400 rounded-xl items-center justify-center text-blue-900 font-black text-xl mb-3">SB</div>
          <h1 className="text-2xl font-black text-white">Open a Bank Account</h1>
        </div>
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="label"><span className="label-text font-medium">Full Name *</span></label>
              <input className="input input-bordered w-full" placeholder="Your full name" required
                value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="label"><span className="label-text font-medium">Email *</span></label>
              <input type="email" className="input input-bordered w-full" placeholder="email@example.com" required
                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label className="label"><span className="label-text font-medium">Phone *</span></label>
              <input className="input input-bordered w-full" placeholder="01XXXXXXXXX" required
                value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div>
              <label className="label"><span className="label-text font-medium">Password *</span></label>
              <input type="password" className="input input-bordered w-full" placeholder="Min 6 characters" required
                value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
            </div>
            <div>
              <label className="label"><span className="label-text font-medium">NID Number</span></label>
              <input className="input input-bordered w-full" placeholder="National ID"
                value={form.nid} onChange={e => setForm({ ...form, nid: e.target.value })} />
            </div>
            <div>
              <label className="label"><span className="label-text font-medium">Gender</span></label>
              <select className="select select-bordered w-full" value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })}>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="col-span-2">
              <label className="label"><span className="label-text font-medium">Address</span></label>
              <input className="input input-bordered w-full" placeholder="Your full address"
                value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />
            </div>
            <div className="col-span-2">
              <button type="submit" className={`btn btn-primary w-full ${loading ? 'loading' : ''}`} disabled={loading}>
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>
            </div>
          </form>
          <p className="text-center text-sm text-gray-500 mt-4">
            Already have an account? <Link to="/login" className="text-blue-600 font-semibold">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
