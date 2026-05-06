import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  FiGrid, FiUsers, FiShoppingBag, FiPackage, FiBarChart2, FiPercent,
  FiImage, FiFileText, FiSettings, FiChevronLeft, FiChevronRight,
  FiShield, FiLogOut,
} from 'react-icons/fi';
import { toggleSidebar } from '../../store/slices/uiSlice';
import { adminLogout } from '../../store/slices/authSlice';

const NAV_ITEMS = [
  { to: '/dashboard', icon: FiGrid, label: 'Dashboard' },
  { to: '/vendors', icon: FiShield, label: 'Vendors' },
  { to: '/products', icon: FiShoppingBag, label: 'Products' },
  { to: '/orders', icon: FiPackage, label: 'Orders' },
  { to: '/users', icon: FiUsers, label: 'Users' },
  { to: '/analytics', icon: FiBarChart2, label: 'Analytics' },
  { to: '/coupons', icon: FiPercent, label: 'Coupons' },
  { to: '/banners', icon: FiImage, label: 'Banners' },
  { to: '/blogs', icon: FiFileText, label: 'Blogs' },
  { to: '/settings', icon: FiSettings, label: 'Settings' },
];

export default function Sidebar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { sidebarCollapsed } = useSelector((s) => s.ui);
  const { user } = useSelector((s) => s.auth);

  function handleLogout() {
    dispatch(adminLogout());
    navigate('/login');
  }

  return (
    <aside
      className={`fixed left-0 top-0 h-full flex flex-col z-40 transition-all duration-300
        bg-[#1e1b4b] dark:bg-gray-900
        border-r border-white/10 dark:border-gray-700/50
        ${sidebarCollapsed ? 'w-16' : 'w-64'}`}
    >
      {/* Logo */}
      <div className={`flex items-center h-16 px-4 border-b border-white/10 flex-shrink-0 ${sidebarCollapsed ? 'justify-center' : 'justify-between'}`}>
        {!sidebarCollapsed && (
          <Link to="/dashboard" className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-brand rounded-lg flex items-center justify-center flex-shrink-0">
              <span className="text-white font-bold text-xs">CS</span>
            </div>
            <span className="text-white font-display font-bold text-base">CS Admin</span>
          </Link>
        )}
        <button
          onClick={() => dispatch(toggleSidebar())}
          className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/70 hover:text-white transition-colors"
        >
          {sidebarCollapsed ? <FiChevronRight size={14} /> : <FiChevronLeft size={14} />}
        </button>
      </div>

      {/* User info */}
      {!sidebarCollapsed && user && (
        <div className="px-4 py-3 border-b border-white/10 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-brand flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
              {user.firstName?.[0]?.toUpperCase() || 'A'}
            </div>
            <div className="min-w-0">
              <p className="text-white text-sm font-medium truncate">{user.firstName} {user.lastName}</p>
              <p className="text-white/50 text-xs capitalize truncate">{user.role?.replace('_', ' ')}</p>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 py-3 px-2 space-y-0.5 overflow-y-auto">
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            title={sidebarCollapsed ? label : undefined}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150
              ${sidebarCollapsed ? 'justify-center' : ''}
              ${isActive
                ? 'bg-brand text-white shadow-lg shadow-brand/30'
                : 'text-white/60 hover:text-white hover:bg-white/10'
              }`
            }
          >
            <Icon size={17} className="flex-shrink-0" />
            {!sidebarCollapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-2 border-t border-white/10 flex-shrink-0">
        <button
          onClick={handleLogout}
          title={sidebarCollapsed ? 'Logout' : undefined}
          className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium
            text-white/50 hover:text-red-400 hover:bg-red-500/10 transition-all duration-150
            ${sidebarCollapsed ? 'justify-center' : ''}`}
        >
          <FiLogOut size={17} className="flex-shrink-0" />
          {!sidebarCollapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}
