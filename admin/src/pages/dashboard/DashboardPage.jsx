import { useQuery } from '@tanstack/react-query';
import { FiUsers, FiShoppingBag, FiPackage, FiDollarSign, FiClock, FiCheckCircle, FiTrendingUp, FiAlertCircle } from 'react-icons/fi';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import api from '../../services/api';
import dayjs from 'dayjs';

function StatCard({ icon: Icon, label, value, change, color }) {
  return (
    <div className="stat-card">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
        <Icon size={22} className="text-white" />
      </div>
      <div>
        <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
        <p className="text-2xl font-bold text-gray-900 dark:text-white mt-0.5">{value}</p>
        {change !== undefined && (
          <p className={`text-xs mt-1 flex items-center gap-1 ${change >= 0 ? 'text-green-500' : 'text-red-500'}`}>
            <FiTrendingUp size={12} /> {change >= 0 ? '+' : ''}{change}% from last month
          </p>
        )}
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="card p-6">
      <h3 className="font-display font-semibold text-gray-900 dark:text-white mb-4">{title}</h3>
      {children}
    </div>
  );
}

export default function DashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => api.get('/dashboard/admin').then((r) => r.data.data),
    refetchInterval: 60000,
  });

  const { data: pending } = useQuery({
    queryKey: ['pending-approvals'],
    queryFn: () => Promise.all([
      api.get('/admin/pending/vendors').then((r) => r.data.data),
      api.get('/admin/pending/products').then((r) => r.data.data),
    ]).then(([vendors, products]) => ({ vendors, products })),
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton h-28 rounded-xl" />)}
      </div>
    );
  }

  const summary = data?.summary || {};
  const revenueChart = data?.revenueChart || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{dayjs().format('dddd, MMMM D YYYY')}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={FiDollarSign} label="Total Revenue" value={`₹${(summary.totalRevenue || 0).toLocaleString('en-IN')}`} color="bg-green-500" change={12} />
        <StatCard icon={FiPackage} label="Total Orders" value={(summary.totalOrders || 0).toLocaleString()} color="bg-blue-500" change={8} />
        <StatCard icon={FiUsers} label="Total Customers" value={(summary.totalUsers || 0).toLocaleString()} color="bg-purple-500" change={15} />
        <StatCard icon={FiShoppingBag} label="Avg Order Value" value={`₹${Math.round(summary.avgOrderValue || 0).toLocaleString('en-IN')}`} color="bg-orange-500" />
      </div>

      {/* Pending Approvals */}
      {(pending?.vendors?.length > 0 || pending?.products?.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pending?.vendors?.length > 0 && (
            <div className="card p-4 border-l-4 border-yellow-400">
              <div className="flex items-center gap-2 mb-3">
                <FiAlertCircle className="text-yellow-500" />
                <h3 className="font-semibold text-gray-900 dark:text-white">Pending Vendors ({pending.vendors.length})</h3>
              </div>
              <div className="space-y-2">
                {pending.vendors.slice(0, 3).map((v) => (
                  <div key={v._id} className="flex items-center justify-between text-sm">
                    <span className="text-gray-700 dark:text-gray-300">{v.storeName}</span>
                    <a href={`/vendors/${v._id}`} className="text-brand hover:underline">Review</a>
                  </div>
                ))}
              </div>
            </div>
          )}

          {pending?.products?.length > 0 && (
            <div className="card p-4 border-l-4 border-blue-400">
              <div className="flex items-center gap-2 mb-3">
                <FiClock className="text-blue-500" />
                <h3 className="font-semibold text-gray-900 dark:text-white">Pending Products ({pending.products.length})</h3>
              </div>
              <div className="space-y-2">
                {pending.products.slice(0, 3).map((p) => (
                  <div key={p._id} className="flex items-center justify-between text-sm">
                    <span className="text-gray-700 dark:text-gray-300 line-clamp-1">{p.title}</span>
                    <a href={`/products/${p._id}`} className="text-brand hover:underline">Review</a>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Section title="Revenue (Last 30 days)">
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={revenueChart}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-700" />
              <XAxis dataKey="_id" tick={{ fontSize: 11 }} tickFormatter={(v) => dayjs(v).format('MMM D')} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(v) => [`₹${v.toLocaleString('en-IN')}`, 'Revenue']} labelFormatter={(v) => dayjs(v).format('MMM D, YYYY')} />
              <Line type="monotone" dataKey="revenue" stroke="#7c3aed" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </Section>

        <Section title="Orders (Last 30 days)">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={revenueChart}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-700" />
              <XAxis dataKey="_id" tick={{ fontSize: 11 }} tickFormatter={(v) => dayjs(v).format('MMM D')} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip labelFormatter={(v) => dayjs(v).format('MMM D, YYYY')} />
              <Bar dataKey="orders" fill="#7c3aed" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Section>
      </div>

      {/* Top Products */}
      {data?.topProducts?.length > 0 && (
        <Section title="Top Products">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-700">
                  <th className="pb-3 font-medium">Product</th>
                  <th className="pb-3 font-medium text-right">Sales</th>
                  <th className="pb-3 font-medium text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {data.topProducts.map((p) => (
                  <tr key={p._id}>
                    <td className="py-3 text-gray-800 dark:text-gray-200">{p.title}</td>
                    <td className="py-3 text-right text-gray-600 dark:text-gray-400">{p.totalSales}</td>
                    <td className="py-3 text-right font-medium text-gray-900 dark:text-white">₹{(p.revenue || 0).toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      )}
    </div>
  );
}
