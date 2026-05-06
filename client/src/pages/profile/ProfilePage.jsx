import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { FiUser, FiPackage, FiHeart, FiMapPin, FiDollarSign, FiEdit2, FiCamera, FiStar, FiLock } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { updateUser } from '../../store/slices/authSlice';
import dayjs from 'dayjs';

const NAV = [
  { to: '/orders', icon: FiPackage, label: 'My Orders' },
  { to: '/wishlist', icon: FiHeart, label: 'Wishlist' },
  { to: '/addresses', icon: FiMapPin, label: 'Addresses' },
  { to: '/wallet', icon: FiDollarSign, label: 'Wallet' },
];

export default function ProfilePage() {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ firstName: '', lastName: '', phone: '' });
  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [showPwd, setShowPwd] = useState(false);

  const { data: stats } = useQuery({
    queryKey: ['profile-stats'],
    queryFn: () => api.get('/users/me/stats').then((r) => r.data.data),
  });

  useEffect(() => {
    if (user) setForm({ firstName: user.firstName || '', lastName: user.lastName || '', phone: user.phone || '' });
  }, [user]);

  const updateProfile = useMutation({
    mutationFn: (body) => api.put('/auth/profile', body),
    onSuccess: (r) => {
      dispatch(updateUser(r.data.data));
      toast.success('Profile updated');
      setEditing(false);
    },
  });

  const changePassword = useMutation({
    mutationFn: (body) => api.put('/auth/change-password', body),
    onSuccess: () => { toast.success('Password changed successfully'); setPwdForm({ currentPassword: '', newPassword: '', confirm: '' }); setShowPwd(false); },
  });

  const uploadAvatar = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('avatar', file);
    try {
      const res = await api.post('/auth/avatar', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      dispatch(updateUser({ avatar: res.data.data.avatar }));
      toast.success('Avatar updated');
    } catch { toast.error('Upload failed'); }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Profile header */}
      <div className="bg-gradient-to-br from-primary-600 to-purple-700 rounded-2xl p-8 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10" />
        <div className="relative flex items-center gap-6">
          <div className="relative">
            <div className="w-20 h-20 rounded-2xl overflow-hidden bg-white/20 ring-4 ring-white/30">
              {user?.avatar ? <img src={user.avatar} alt="" className="w-full h-full object-cover" /> : (
                <div className="w-full h-full flex items-center justify-center text-3xl font-bold">{user?.firstName?.[0]?.toUpperCase()}</div>
              )}
            </div>
            <label className="absolute -bottom-1.5 -right-1.5 w-7 h-7 bg-white rounded-full flex items-center justify-center cursor-pointer shadow-md hover:scale-110 transition-transform">
              <FiCamera size={13} className="text-gray-700" />
              <input type="file" accept="image/*" className="hidden" onChange={uploadAvatar} />
            </label>
          </div>
          <div>
            <h1 className="text-2xl font-display font-bold">{user?.firstName} {user?.lastName}</h1>
            <p className="text-white/80 text-sm">{user?.email}</p>
            <div className="flex items-center gap-4 mt-2 text-sm">
              <span className="bg-white/20 px-2.5 py-0.5 rounded-full">{user?.loyaltyPoints || 0} pts</span>
              <span className="bg-white/20 px-2.5 py-0.5 rounded-full capitalize">{user?.role}</span>
              {user?.isEmailVerified && <span className="bg-green-400/30 px-2.5 py-0.5 rounded-full">✓ Verified</span>}
            </div>
          </div>
          <button onClick={() => setEditing((e) => !e)} className="ml-auto w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center hover:bg-white/30 transition-colors">
            <FiEdit2 size={15} />
          </button>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { icon: FiPackage, label: 'Orders', value: stats.totalOrders || 0, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20' },
            { icon: FiStar, label: 'Reviews', value: stats.totalReviews || 0, color: 'text-yellow-600', bg: 'bg-yellow-50 dark:bg-yellow-900/20' },
            { icon: FiHeart, label: 'Wishlist', value: stats.wishlistCount || 0, color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-900/20' },
            { icon: FiDollarSign, label: 'Spent', value: `₹${(stats.totalSpent || 0).toLocaleString('en-IN')}`, color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-900/20' },
          ].map(({ icon: Icon, label, value, color, bg }) => (
            <div key={label} className={`${bg} rounded-2xl p-4 text-center`}>
              <Icon size={20} className={`${color} mx-auto mb-2`} />
              <p className="text-xl font-bold text-gray-900 dark:text-white">{value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Quick nav */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {NAV.map(({ to, icon: Icon, label }) => (
          <Link key={to} to={to} className="flex items-center gap-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-4 hover:shadow-md hover:-translate-y-0.5 transition-all">
            <div className="w-10 h-10 bg-primary-50 dark:bg-primary-900/20 rounded-xl flex items-center justify-center">
              <Icon size={18} className="text-primary-600" />
            </div>
            <span className="font-medium text-gray-800 dark:text-gray-200 text-sm">{label}</span>
          </Link>
        ))}
      </div>

      {/* Edit form */}
      {editing && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 space-y-4">
          <h3 className="font-semibold text-gray-900 dark:text-white">Edit Profile</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">First Name</label>
              <input className="w-full px-3 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500" value={form.firstName} onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Last Name</label>
              <input className="w-full px-3 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500" value={form.lastName} onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))} />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone</label>
              <input className="w-full px-3 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={() => setEditing(false)} className="flex-1 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">Cancel</button>
            <button onClick={() => updateProfile.mutate(form)} disabled={updateProfile.isLoading} className="flex-1 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 transition-colors disabled:opacity-50">
              {updateProfile.isLoading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      )}

      {/* Change password */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2"><FiLock size={16} className="text-primary-600" /> Security</h3>
          <button onClick={() => setShowPwd((s) => !s)} className="text-sm text-primary-600 hover:underline">{showPwd ? 'Cancel' : 'Change Password'}</button>
        </div>
        {showPwd && (
          <div className="space-y-3">
            {[['currentPassword', 'Current Password'], ['newPassword', 'New Password'], ['confirm', 'Confirm Password']].map(([key, label]) => (
              <div key={key}>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
                <input type="password" className="w-full px-3 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500" value={pwdForm[key]} onChange={(e) => setPwdForm((f) => ({ ...f, [key]: e.target.value }))} />
              </div>
            ))}
            <button
              onClick={() => {
                if (pwdForm.newPassword !== pwdForm.confirm) return toast.error('Passwords do not match');
                changePassword.mutate({ currentPassword: pwdForm.currentPassword, newPassword: pwdForm.newPassword });
              }}
              disabled={changePassword.isLoading}
              className="w-full py-2.5 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 disabled:opacity-50 transition-colors"
            >
              {changePassword.isLoading ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        )}
      </div>

      {/* Account info */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Account Details</h3>
        <div className="space-y-2 text-sm">
          {[['Joined', dayjs(user?.createdAt).format('DD MMMM YYYY')], ['Member ID', user?._id?.slice(-8).toUpperCase()], ['Email', user?.email], ['Phone', user?.phone || '—']].map(([k, v]) => (
            <div key={k} className="flex justify-between py-1.5 border-b border-gray-100 dark:border-gray-700 last:border-0">
              <span className="text-gray-500">{k}</span>
              <span className="font-medium text-gray-900 dark:text-white">{v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
