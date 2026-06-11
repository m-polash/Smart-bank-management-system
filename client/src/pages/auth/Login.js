import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.name}!`);
      navigate(`/${user.role}/dashboard`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const demoAccounts = [
    { label: 'Admin', email: 'admin@smartbank.com', password: 'password123', color: 'btn-neutral' },
    { label: 'Manager', email: 'manager@smartbank.com', password: 'password123', color: 'btn-secondary' },
    { label: 'Employee', email: 'employee1@smartbank.com', password: 'password123', color: 'btn-success' },
    { label: 'Customer', email: 'customer1@gmail.com', password: 'password123', color: 'btn-primary' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-14 h-14 bg-yellow-400 rounded-2xl flex items-center justify-center text-blue-900 font-black text-2xl shadow-lg">SB</div>
          </div>
          <h1 className="text-3xl font-black text-white">Smart Bank</h1>
          <p className="text-blue-200 mt-1">Your trusted banking partner</p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h2 className="text-xl font-bold text-gray-800 mb-6">Sign In</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label"><span className="label-text font-medium">Email Address</span></label>
              <input type="email" className="input input-bordered w-full" placeholder="you@example.com"
                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div>
              <label className="label"><span className="label-text font-medium">Password</span></label>
              <input type="password" className="input input-bordered w-full" placeholder="••••••••"
                value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
            </div>
            <button type="submit" className={`btn btn-primary w-full ${loading ? 'loading' : ''}`} disabled={loading}>
              {loading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-4">
            New customer? <Link to="/register" className="text-blue-600 font-semibold hover:underline">Open Account</Link>
          </p>

          {/* Demo accounts */}
          <div className="mt-6 pt-6 border-t">
            <p className="text-xs text-gray-400 text-center mb-3">Quick Demo Login</p>
            <div className="grid grid-cols-2 gap-2">
              {demoAccounts.map(acc => (
                <button key={acc.label} className={`btn btn-sm ${acc.color} btn-outline`}
                  onClick={() => setForm({ email: acc.email, password: acc.password })}>
                  {acc.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
