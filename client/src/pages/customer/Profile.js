import { useState } from 'react';
import Layout from '../../components/common/Layout';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function CustomerProfile() {
  const { user } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', address: user?.address || '', gender: user?.gender || 'male' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [loading, setLoading] = useState(false);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.put('/users/profile', form);
      toast.success('Profile updated!');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); } 
    finally { setLoading(false); }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.put('/auth/change-password', pwForm);
      toast.success('Password changed!');
      setPwForm({ currentPassword: '', newPassword: '' });
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setLoading(false); }
  };

  return (
    <Layout title="Profile">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Profile card */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-2xl p-6 text-white text-center">
          <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center text-3xl font-black mx-auto mb-3">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <h2 className="text-xl font-bold">{user?.name}</h2>
          <p className="text-blue-200 text-sm">{user?.email}</p>
          <div className="mt-3 flex justify-center gap-4 text-sm">
            <span className={`badge ${user?.kycStatus === 'verified' ? 'badge-success' : 'badge-warning'}`}>
              {user?.kycStatus === 'verified' ? '✅ KYC Verified' : '⏳ KYC Pending'}
            </span>
            <span className="badge badge-info capitalize">{user?.role}</span>
          </div>
        </div>

        {/* Edit Profile */}
        <div className="bg-white rounded-2xl shadow-sm border p-6">
          <h3 className="font-bold text-gray-800 mb-4">Edit Profile</h3>
          <form onSubmit={handleProfileUpdate} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label"><span className="label-text font-medium">Full Name</span></label>
                <input className="input input-bordered w-full" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <label className="label"><span className="label-text font-medium">Phone</span></label>
                <input className="input input-bordered w-full" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="label"><span className="label-text font-medium">Address</span></label>
              <input className="input input-bordered w-full" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />
            </div>
            <button type="submit" className={`btn btn-primary ${loading ? 'loading' : ''}`} disabled={loading}>Save Changes</button>
          </form>
        </div>

        {/* Change Password */}
        <div className="bg-white rounded-2xl shadow-sm border p-6">
          <h3 className="font-bold text-gray-800 mb-4">Change Password</h3>
          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div>
              <label className="label"><span className="label-text font-medium">Current Password</span></label>
              <input type="password" className="input input-bordered w-full" value={pwForm.currentPassword} onChange={e => setPwForm({ ...pwForm, currentPassword: e.target.value })} required />
            </div>
            <div>
              <label className="label"><span className="label-text font-medium">New Password</span></label>
              <input type="password" className="input input-bordered w-full" value={pwForm.newPassword} onChange={e => setPwForm({ ...pwForm, newPassword: e.target.value })} required />
            </div>
            <button type="submit" className={`btn btn-warning ${loading ? 'loading' : ''}`} disabled={loading}>Update Password</button>
          </form>
        </div>
      </div>
    </Layout>
  );
}
