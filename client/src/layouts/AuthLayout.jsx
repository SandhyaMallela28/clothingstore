import { Outlet, Link, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

export default function AuthLayout() {
  const { isAuthenticated } = useSelector((s) => s.auth);
  if (isAuthenticated) return <Navigate to="/" replace />;

  return (
    <div className="min-h-screen flex">
      {/* Left panel - branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-brand to-primary-800 items-center justify-center p-12">
        <div className="text-center text-white">
          <Link to="/" className="text-4xl font-display font-bold block mb-4">
            ClothingStore
          </Link>
          <p className="text-xl text-primary-200 max-w-md">
            Discover the finest clothing and jewellery from curated vendors across India.
          </p>
          <div className="mt-8 grid grid-cols-3 gap-4 text-center">
            {[['50K+', 'Products'], ['10K+', 'Vendors'], ['1M+', 'Customers']].map(([num, label]) => (
              <div key={label} className="bg-white/10 rounded-xl p-4">
                <div className="text-2xl font-bold">{num}</div>
                <div className="text-sm text-primary-200">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel - form */}
      <div className="flex-1 flex items-center justify-center p-6 bg-white dark:bg-gray-950">
        <div className="w-full max-w-md">
          <Link to="/" className="lg:hidden block text-2xl font-display font-bold text-brand mb-8">
            ClothingStore
          </Link>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
