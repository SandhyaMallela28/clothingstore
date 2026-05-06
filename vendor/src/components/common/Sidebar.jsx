import { NavLink } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  FiGrid, FiPackage, FiShoppingBag, FiBox, FiBarChart2,
  FiDollarSign, FiSettings, FiLogOut, FiChevronLeft, FiChevronRight,
  FiMessageSquare, FiStar, FiTag,
} from 'react-icons/fi';
import { useState } from 'react';
import { vendorLogout } from '../../store/slices/authSlice';

const NAV = [
  { to: '/dashboard', icon: FiGrid, label: 'Dashboard' },
  { to: '/products', icon: FiPackage, label: 'Products' },
  { to: '/orders', icon: FiShoppingBag, label: 'Orders' },
  { to: '/inventory', icon: FiBox, label: 'Inventory' },
  { to: '/analytics', icon: FiBarChart2, label: 'Analytics' },
  { to: '/wallet', icon: FiDollarSign, label: 'Wallet' },
  { to: '/promotions', icon: FiTag, label: 'Promotions' },
  { to: '/reviews', icon: FiStar, label: 'Reviews' },
  { to: '/chats', icon: FiMessageSquare, label: 'Chats' },
  { to: '/settings', icon: FiSettings, label: 'Settings' },
];

export default function Sidebar() {
  const dispatch = useDispatch();
  const { vendor, user } = useSelector((s) => s.auth);
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside className={`flex flex-col bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 h-screen sticky top-0 transition-all duration-300 ${collapsed ? 'w-16' : 'w-60'}`}>
      {/* Logo */}
      <div className={`flex items-center h-16 px-4 border-b border-gray-200 dark:border-gray-700 ${collapsed ? 'justify-center' : 'gap-3'}`}>
        {!collapsed && (
          <div className="w-8 h-8 rounded-lg bg-brand flex items-center justify-center flex-shrink-0">
            <span className="text-white font-bold text-sm">V</span>
          </div>
        )}
        {!collapsed && <span className="font-display font-semibold text-gray-900 dark:text-white text-sm truncate">Vendor Portal</span>}
        <button
          onClick={() => setCollapsed((c) => !c)}
          className={`p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 transition-colors ml-auto ${collapsed ? '' : ''}`}
        >
          {collapsed ? <FiChevronRight size={16} /> : <FiChevronLeft size={16} />}
        </button>
      </div>

      {/* Store info */}
      {!collapsed && vendor && (
        <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-2">
            {vendor.logo ? (
              <img src={vendor.logo} alt="" className="w-8 h-8 rounded-lg object-cover flex-shrink-0" />
            ) : (
              <div className="w-8 h-8 rounded-lg bg-brand/10 flex items-center justify-center text-brand font-bold text-xs flex-shrink-0">
                {vendor.storeName?.[0]}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{vendor.storeName}</p>
              <p className="text-xs text-gray-400 truncate">{user?.email}</p>
            </div>
          </div>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 py-3 overflow-y-auto">
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2.5 mx-2 rounded-lg text-sm font-medium transition-colors ${
                collapsed ? 'justify-center' : ''
              } ${
                isActive
                  ? 'bg-brand text-white'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'
              }`
            }
            title={collapsed ? label : undefined}
          >
            <Icon size={18} className="flex-shrink-0" />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-3 border-t border-gray-200 dark:border-gray-700">
        <button
          onClick={() => dispatch(vendorLogout())}
          className={`flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm text-gray-600 dark:text-gray-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 transition-colors ${collapsed ? 'justify-center' : ''}`}
          title={collapsed ? 'Logout' : undefined}
        >
          <FiLogOut size={18} />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}
