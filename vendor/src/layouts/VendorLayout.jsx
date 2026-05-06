import { Outlet, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useEffect } from 'react';
import Sidebar from '../components/common/Sidebar';
import Header from '../components/common/Header';
import { fetchVendorProfile } from '../store/slices/authSlice';

const PAGE_TITLES = {
  '/dashboard': 'Dashboard',
  '/products': 'Products',
  '/orders': 'Orders',
  '/inventory': 'Inventory',
  '/analytics': 'Analytics',
  '/wallet': 'Wallet',
  '/promotions': 'Promotions',
  '/reviews': 'Reviews',
  '/chats': 'Chats',
  '/settings': 'Settings',
};

export default function VendorLayout() {
  const dispatch = useDispatch();
  const { pathname } = useLocation();
  const title = PAGE_TITLES[pathname] || PAGE_TITLES[`/${pathname.split('/')[1]}`] || 'Vendor Portal';

  useEffect(() => {
    dispatch(fetchVendorProfile());
  }, [dispatch]);

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header title={title} />
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
