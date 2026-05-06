import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiShoppingCart, FiHeart, FiUser, FiSearch, FiMenu, FiX, FiBell, FiSun, FiMoon, FiLogOut, FiPackage
} from 'react-icons/fi';
import { toggleCart, toggleTheme, toggleMobileMenu, closeMobileMenu } from '../../store/slices/uiSlice';
import { logoutThunk } from '../../store/slices/authSlice';
import api from '../../services/api';
import { useQuery } from '@tanstack/react-query';

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector((s) => s.auth);
  const { itemCount } = useSelector((s) => s.cart);
  const { unreadCount } = useSelector((s) => s.notifications);
  const { theme, mobileMenuOpen } = useSelector((s) => s.ui);
  const [searchQuery, setSearchQuery] = useState('');
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);

  const { data: categories } = useQuery({
    queryKey: ['nav-categories'],
    queryFn: () => api.get('/categories').then((r) => r.data.data?.slice(0, 6)),
    staleTime: 10 * 60 * 1000,
  });

  useEffect(() => {
    function handleClickOutside(e) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setUserMenuOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  function handleSearch(e) {
    e.preventDefault();
    if (searchQuery.trim()) { navigate(`/search?q=${encodeURIComponent(searchQuery)}`); }
  }

  async function handleLogout() {
    await dispatch(logoutThunk());
    navigate('/login');
  }

  return (
    <header className="sticky top-0 z-50 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center h-16 gap-4">
          {/* Logo */}
          <Link to="/" className="flex-shrink-0 text-xl font-display font-bold text-brand">
            ClothingStore
          </Link>

          {/* Desktop search */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-lg">
            <div className="relative w-full">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products, brands..."
                className="input-field pr-10 rounded-full"
              />
              <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-brand">
                <FiSearch size={18} />
              </button>
            </div>
          </form>

          {/* Actions */}
          <div className="flex items-center gap-1 ml-auto">
            {/* Theme toggle */}
            <button onClick={() => dispatch(toggleTheme())} className="p-2 rounded-lg text-gray-500 hover:text-brand hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              {theme === 'dark' ? <FiSun size={20} /> : <FiMoon size={20} />}
            </button>

            {isAuthenticated ? (
              <>
                {/* Notifications */}
                <Link to="/notifications" className="relative p-2 rounded-lg text-gray-500 hover:text-brand hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                  <FiBell size={20} />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-4 h-4 flex items-center justify-center text-xs bg-red-500 text-white rounded-full">{unreadCount > 9 ? '9+' : unreadCount}</span>
                  )}
                </Link>

                {/* Wishlist */}
                <Link to="/wishlist" className="hidden sm:block p-2 rounded-lg text-gray-500 hover:text-brand hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                  <FiHeart size={20} />
                </Link>

                {/* Cart */}
                <button onClick={() => dispatch(toggleCart())} className="relative p-2 rounded-lg text-gray-500 hover:text-brand hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                  <FiShoppingCart size={20} />
                  {itemCount > 0 && (
                    <span className="absolute top-1 right-1 w-4 h-4 flex items-center justify-center text-xs bg-brand text-white rounded-full">{itemCount > 9 ? '9+' : itemCount}</span>
                  )}
                </button>

                {/* User menu */}
                <div className="relative" ref={userMenuRef}>
                  <button onClick={() => setUserMenuOpen(!userMenuOpen)} className="flex items-center gap-2 p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                    {user?.avatar ? (
                      <img src={user.avatar} alt={user.firstName} className="w-8 h-8 rounded-full object-cover" />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-brand flex items-center justify-center text-white text-sm font-medium">
                        {user?.firstName?.[0]}
                      </div>
                    )}
                  </button>
                  <AnimatePresence>
                    {userMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                        className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden z-50"
                      >
                        <div className="p-3 border-b border-gray-100 dark:border-gray-700">
                          <p className="font-medium text-gray-900 dark:text-white">{user?.firstName} {user?.lastName}</p>
                          <p className="text-xs text-gray-500">{user?.email}</p>
                        </div>
                        {[
                          { to: '/profile', icon: FiUser, label: 'Profile' },
                          { to: '/orders', icon: FiPackage, label: 'Orders' },
                          { to: '/wishlist', icon: FiHeart, label: 'Wishlist' },
                          { to: '/wallet', icon: null, label: 'Wallet' },
                        ].map(({ to, icon: Icon, label }) => (
                          <Link key={to} to={to} onClick={() => setUserMenuOpen(false)}
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                            {Icon && <Icon size={16} />}
                            {label}
                          </Link>
                        ))}
                        <button onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors border-t border-gray-100 dark:border-gray-700">
                          <FiLogOut size={16} />
                          Logout
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link to="/login" className="btn-outline text-sm py-1.5">Login</Link>
                <Link to="/register" className="btn-primary text-sm py-1.5">Sign Up</Link>
              </div>
            )}

            {/* Mobile menu */}
            <button onClick={() => dispatch(toggleMobileMenu())} className="md:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800">
              {mobileMenuOpen ? <FiX size={20} /> : <FiMenu size={20} />}
            </button>
          </div>
        </div>

        {/* Categories nav */}
        {categories?.length > 0 && (
          <div className="hidden md:flex items-center gap-6 pb-3 text-sm">
            <Link to="/products" className="text-gray-600 dark:text-gray-400 hover:text-brand transition-colors">All Products</Link>
            {categories.map((cat) => (
              <Link key={cat._id} to={`/category/${cat.slug}`} className="text-gray-600 dark:text-gray-400 hover:text-brand transition-colors">
                {cat.name}
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }}
            className="md:hidden overflow-hidden bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800"
          >
            <div className="p-4 space-y-3">
              <form onSubmit={handleSearch} className="relative">
                <input type="search" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search..." className="input-field pr-10 rounded-full" />
                <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"><FiSearch size={18} /></button>
              </form>
              {!isAuthenticated && (
                <div className="flex gap-2">
                  <Link to="/login" onClick={() => dispatch(closeMobileMenu())} className="flex-1 btn-outline text-center">Login</Link>
                  <Link to="/register" onClick={() => dispatch(closeMobileMenu())} className="flex-1 btn-primary text-center">Sign Up</Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
