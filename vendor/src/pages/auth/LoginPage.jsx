import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Navigate, Link } from 'react-router-dom';
import { FiMail, FiLock, FiEye, FiEyeOff, FiShield } from 'react-icons/fi';
import { vendorLogin } from '../../store/slices/authSlice';

const FEATURES = [
  { icon: '🏪', title: 'Manage Your Store', desc: 'Full control over products, inventory & pricing' },
  { icon: '📦', title: 'Track Orders', desc: 'Real-time order management and fulfillment' },
  { icon: '📊', title: 'Analytics', desc: 'Deep insights into sales, revenue and trends' },
  { icon: '💰', title: 'Fast Payouts', desc: 'Weekly settlements directly to your bank' },
];

export default function LoginPage() {
  const dispatch = useDispatch();
  const { isAuthenticated, loading, error } = useSelector((s) => s.auth);
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPwd, setShowPwd] = useState(false);

  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  const submit = (e) => {
    e.preventDefault();
    dispatch(vendorLogin(form));
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-brand via-purple-700 to-indigo-800 relative overflow-hidden flex-col justify-between p-12">
        <div className="absolute inset-0">
          <div className="absolute top-0 left-0 w-full h-full bg-black/20" />
          <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-white/5" />
          <div className="absolute -bottom-16 -left-16 w-72 h-72 rounded-full bg-white/5" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-white/[0.03]" />
        </div>
        <div className="relative">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
              <span className="text-white font-black text-lg">C</span>
            </div>
            <div>
              <p className="text-white font-bold text-lg leading-none">ClothingStore</p>
              <p className="text-white/60 text-xs">Vendor Portal</p>
            </div>
          </div>
          <h1 className="text-4xl font-black text-white leading-tight mb-4">
            Grow your fashion<br />business with us
          </h1>
          <p className="text-white/70 text-base leading-relaxed mb-10">
            Join 500+ vendors selling on India's fastest-growing fashion marketplace. Zero setup fee, instant approval.
          </p>
          <div className="grid grid-cols-2 gap-4">
            {FEATURES.map(({ icon, title, desc }) => (
              <div key={title} className="bg-white/10 backdrop-blur rounded-2xl p-4">
                <span className="text-2xl mb-2 block">{icon}</span>
                <p className="text-white font-semibold text-sm">{title}</p>
                <p className="text-white/60 text-xs mt-0.5 leading-snug">{desc}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="relative">
          <div className="grid grid-cols-3 gap-4 text-center">
            {[['500+', 'Active Vendors'], ['2M+', 'Customers'], ['₹50Cr+', 'GMV Monthly']].map(([v, l]) => (
              <div key={l}>
                <p className="text-2xl font-black text-white">{v}</p>
                <p className="text-white/60 text-xs mt-0.5">{l}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6 bg-gray-50 dark:bg-gray-950">
        <div className="w-full max-w-md space-y-8">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-3">
            <div className="w-10 h-10 bg-brand rounded-xl flex items-center justify-center">
              <span className="text-white font-black text-lg">C</span>
            </div>
            <div>
              <p className="font-bold text-gray-900 dark:text-white">ClothingStore</p>
              <p className="text-gray-500 text-xs">Vendor Portal</p>
            </div>
          </div>

          <div>
            <h2 className="text-3xl font-display font-black text-gray-900 dark:text-white">Welcome back</h2>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Sign in to your vendor dashboard</p>
          </div>

          <form onSubmit={submit} className="space-y-4">
            {error && (
              <div className="flex items-start gap-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4">
                <FiShield size={16} className="text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Email Address</label>
              <div className="relative">
                <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="email"
                  required
                  className="w-full pl-10 pr-4 py-3 text-sm border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent transition-colors"
                  placeholder="you@yourstore.com"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Password</label>
                <a href="#" className="text-xs text-brand hover:underline">Forgot password?</a>
              </div>
              <div className="relative">
                <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type={showPwd ? 'text' : 'password'}
                  required
                  className="w-full pl-10 pr-10 py-3 text-sm border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent transition-colors"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                />
                <button type="button" onClick={() => setShowPwd((s) => !s)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                  {showPwd ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-brand text-white rounded-xl font-semibold hover:bg-brand-dark disabled:opacity-50 transition-colors flex items-center justify-center gap-2 text-base mt-2"
            >
              {loading ? (
                <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Signing in...</>
              ) : 'Sign In to Dashboard'}
            </button>
          </form>

          <div className="text-center">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              New vendor?{' '}
              <Link to="/register" className="text-brand font-semibold hover:underline">Apply to sell on ClothingStore →</Link>
            </p>
          </div>

          <div className="flex items-center gap-2 p-3 bg-blue-50 dark:bg-blue-900/10 rounded-xl text-blue-700 dark:text-blue-400 text-xs">
            <FiShield size={14} className="flex-shrink-0" />
            <span>Your account is protected with end-to-end encryption</span>
          </div>
        </div>
      </div>
    </div>
  );
}
