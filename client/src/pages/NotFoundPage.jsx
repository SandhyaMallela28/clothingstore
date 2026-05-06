import { Link, useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiHome, FiSearch } from 'react-icons/fi';

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="text-center max-w-lg">
        {/* Big 404 */}
        <div className="relative inline-block mb-6">
          <p className="text-[9rem] font-display font-black text-gray-100 dark:text-gray-800 leading-none select-none">404</p>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-24 h-24 bg-primary-100 dark:bg-primary-900/20 rounded-2xl flex items-center justify-center">
              <FiSearch size={36} className="text-primary-500" />
            </div>
          </div>
        </div>

        <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white mb-3">Page not found</h1>
        <p className="text-gray-500 text-sm mb-8 leading-relaxed">
          The page you're looking for doesn't exist or has been moved. Let's get you back on track.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center justify-center gap-2 px-6 py-3 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            <FiArrowLeft size={15} /> Go Back
          </button>
          <Link
            to="/"
            className="flex items-center justify-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 transition-colors"
          >
            <FiHome size={15} /> Go Home
          </Link>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4 text-sm text-gray-400">
          {[['Products', '/products'], ['Orders', '/orders'], ['Profile', '/profile'], ['Contact', '/contact']].map(([label, to]) => (
            <Link key={to} to={to} className="hover:text-primary-600 transition-colors">{label}</Link>
          ))}
        </div>
      </div>
    </div>
  );
}
