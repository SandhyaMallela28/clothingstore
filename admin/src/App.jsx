import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { lazy, Suspense } from 'react';
import AdminLayout from './layouts/AdminLayout';

const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const DashboardPage = lazy(() => import('./pages/dashboard/DashboardPage'));
const VendorsPage = lazy(() => import('./pages/vendors/VendorsPage'));
const VendorDetailPage = lazy(() => import('./pages/vendors/VendorDetailPage'));
const ProductsPage = lazy(() => import('./pages/products/ProductsPage'));
const ProductDetailPage = lazy(() => import('./pages/products/ProductDetailPage'));
const OrdersPage = lazy(() => import('./pages/orders/OrdersPage'));
const OrderDetailPage = lazy(() => import('./pages/orders/OrderDetailPage'));
const UsersPage = lazy(() => import('./pages/users/UsersPage'));
const AnalyticsPage = lazy(() => import('./pages/analytics/AnalyticsPage'));
const CouponsPage = lazy(() => import('./pages/coupons/CouponsPage'));
const BannersPage = lazy(() => import('./pages/banners/BannersPage'));
const BlogsPage = lazy(() => import('./pages/blogs/BlogsPage'));
const SettingsPage = lazy(() => import('./pages/settings/SettingsPage'));

function Loader() {
  return <div className="flex items-center justify-center h-screen"><div className="w-10 h-10 border-4 border-brand/30 border-t-brand rounded-full animate-spin" /></div>;
}

function RequireAuth({ children }) {
  const { isAuthenticated } = useSelector((s) => s.auth);
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Suspense fallback={<Loader />}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<RequireAuth><AdminLayout /></RequireAuth>}>
          <Route index element={<DashboardPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/vendors" element={<VendorsPage />} />
          <Route path="/vendors/:id" element={<VendorDetailPage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/:id" element={<ProductDetailPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/orders/:id" element={<OrderDetailPage />} />
          <Route path="/users" element={<UsersPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/coupons" element={<CouponsPage />} />
          <Route path="/banners" element={<BannersPage />} />
          <Route path="/blogs" element={<BlogsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
