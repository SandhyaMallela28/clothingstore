import { useDispatch, useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';
import { FiSun, FiMoon, FiBell, FiSearch } from 'react-icons/fi';
import { toggleTheme } from '../../store/slices/uiSlice';

const PAGE_TITLES = {
  '/dashboard': 'Dashboard',
  '/vendors': 'Vendors',
  '/products': 'Products',
  '/orders': 'Orders',
  '/users': 'Users',
  '/analytics': 'Analytics',
  '/coupons': 'Coupons',
  '/banners': 'Banners',
  '/blogs': 'Blog Posts',
  '/settings': 'Settings',
};

export default function Header() {
  const dispatch = useDispatch();
  const { pathname } = useLocation();
  const { user } = useSelector((s) => s.auth);
  const { theme } = useSelector((s) => s.ui);

  const base = '/' + pathname.split('/')[1];
  const title = PAGE_TITLES[base] || 'Admin Panel';

  return (
    <header className="h-16 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between px-6 flex-shrink-0 gap-4">
      {/* Page title */}
      <div>
        <h1 className="font-display font-semibold text-gray-900 dark:text-white text-base leading-tight">{title}</h1>
        <p className="text-xs text-gray-400 dark:text-gray-500 hidden sm:block">ClothingStore Admin</p>
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-1.5 ml-auto">
        {/* Search hint */}
        <button className="hidden md:flex items-center gap-2 px-3 py-1.5 text-sm text-gray-400 bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
          <FiSearch size={14} />
          <span>Search...</span>
          <kbd className="text-xs bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded px-1">⌘K</kbd>
        </button>

        {/* Theme toggle */}
        <button
          onClick={() => dispatch(toggleTheme())}
          className="w-9 h-9 rounded-lg flex items-center justify-center text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        >
          {theme === 'dark' ? <FiSun size={17} /> : <FiMoon size={17} />}
        </button>

        {/* Notifications */}
        <button className="w-9 h-9 rounded-lg flex items-center justify-center text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors relative">
          <FiBell size={17} />
          <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white dark:ring-gray-900" />
        </button>

        {/* Avatar */}
        <div className="flex items-center gap-2.5 pl-2 ml-1 border-l border-gray-200 dark:border-gray-700">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand to-purple-500 flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
            {user?.firstName?.[0]?.toUpperCase() || 'A'}
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-medium text-gray-800 dark:text-gray-200 leading-tight">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-xs text-gray-400 capitalize">{user?.role?.replace('_', ' ')}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
