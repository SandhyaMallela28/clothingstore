import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Navigate, useNavigate } from 'react-router-dom';
import { adminLogin } from '../../store/slices/authSlice';
import toast from 'react-hot-toast';
import { FiMail, FiLock, FiEye, FiEyeOff, FiShield } from 'react-icons/fi';

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, loading, error } = useSelector((s) => s.auth);
  const [form, setForm] = useState({ emailOrPhone: '', password: '' });
  const [showPwd, setShowPwd] = useState(false);

  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  async function onSubmit(e) {
    e.preventDefault();
    const result = await dispatch(adminLogin(form));
    if (adminLogin.fulfilled.match(result)) {
      toast.success('Welcome back!');
      navigate('/dashboard');
    }
  }

  return (
    <div className="min-h-screen flex bg-gray-50 dark:bg-gray-950">
      {/* Left panel — branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-[#1e1b4b] via-[#312e81] to-brand relative overflow-hidden flex-col justify-between p-12">
        {/* Decorative circles */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-white/5 rounded-full" />
        <div className="absolute -bottom-32 -left-16 w-80 h-80 bg-white/5 rounded-full" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-brand/20 rounded-full blur-3xl" />

        {/* Logo */}
        <div className="relative">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-lg">CS</span>
            </div>
            <span className="text-white font-display font-bold text-xl">ClothingStore</span>
          </div>
        </div>

        {/* Content */}
        <div className="relative space-y-6">
          <h1 className="text-4xl font-display font-bold text-white leading-tight">
            Admin Control<br />Center
          </h1>
          <p className="text-white/70 text-lg leading-relaxed">
            Manage your multi-vendor marketplace — vendors, products, orders, analytics, and more from a single dashboard.
          </p>
          <div className="grid grid-cols-2 gap-4 pt-4">
            {[
              { label: 'Active Vendors', value: '200+' },
              { label: 'Orders / Day', value: '1,200+' },
              { label: 'Products', value: '15,000+' },
              { label: 'Revenue', value: '₹50L+' },
            ].map(({ label, value }) => (
              <div key={label} className="bg-white/10 backdrop-blur rounded-xl p-4">
                <p className="text-2xl font-bold text-white">{value}</p>
                <p className="text-white/60 text-sm mt-0.5">{label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <p className="relative text-white/40 text-sm">
          © {new Date().getFullYear()} ClothingStore. All rights reserved.
        </p>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div className="w-10 h-10 bg-brand rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-lg">CS</span>
            </div>
            <span className="text-gray-900 dark:text-white font-display font-bold text-xl">ClothingStore</span>
          </div>

          <div className="mb-8">
            <div className="w-12 h-12 bg-brand/10 rounded-2xl flex items-center justify-center mb-4">
              <FiShield size={22} className="text-brand" />
            </div>
            <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white">Sign in to Admin</h2>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Enter your credentials to access the control panel</p>
          </div>

          <form onSubmit={onSubmit} className="space-y-5">
            {error && (
              <div className="flex items-center gap-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4">
                <div className="w-8 h-8 bg-red-100 dark:bg-red-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                  <FiShield size={14} className="text-red-600" />
                </div>
                <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
              </div>
            )}

            <div>
              <label className="label">Email Address</label>
              <div className="relative">
                <FiMail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  className="input w-full pl-10"
                  placeholder="admin@clothingstore.com"
                  value={form.emailOrPhone}
                  onChange={(e) => setForm((f) => ({ ...f, emailOrPhone: e.target.value }))}
                  required
                  autoComplete="email"
                  autoFocus
                />
              </div>
            </div>

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <FiLock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type={showPwd ? 'text' : 'password'}
                  className="input w-full pl-10 pr-10"
                  placeholder="••••••••••"
                  value={form.password}
                  onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((s) => !s)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPwd ? <FiEyeOff size={15} /> : <FiEye size={15} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-2.5 text-base justify-center"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in...
                </>
              ) : 'Sign In to Admin Panel'}
            </button>
          </form>

          <p className="text-center text-xs text-gray-400 dark:text-gray-600 mt-8">
            Authorized personnel only · All actions are logged and audited
          </p>
        </div>
      </div>
    </div>
  );
}
