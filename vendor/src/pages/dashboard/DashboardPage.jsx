import { useQuery } from '@tanstack/react-query';
import { FiPackage, FiShoppingBag, FiDollarSign, FiStar, FiClock, FiTrendingUp } from 'react-icons/fi';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../../services/api';
import dayjs from 'dayjs';

function StatCard({ icon: Icon, label, value, change, color }) {
  return (
    <div className="stat-card">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
        <Icon size={20} className="text-white" />
      </div>
      <div>
        <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
        <p className="text-2xl font-bold text-gray-900 dark:text-white mt-0.5">{value}</p>
        {change !== undefined && (
          <p className={`text-xs mt-1 flex items-center gap-1 ${change >= 0 ? 'text-green-500' : 'text-red-500'}`}>
            <FiTrendingUp size={12} /> {change >= 0 ? '+' : ''}{change}% vs last month
          </p>
        )}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['vendor-dashboard'],
    queryFn: () => api.get('/dashboard/vendor').then((r) => r.data.data),
    refetchInterval: 60000,
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-28 rounded-xl" />)}
        </div>
      </div>
    );
  }

  const summary = data?.summary || {};
  const revenueChart = data?.revenueChart || [];
  const recentOrders = data?.recentOrders || [];
  const lowStock = data?.lowStockProducts || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{dayjs().format('dddd, MMMM D YYYY')}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={FiDollarSign} label="Total Revenue" value={`₹${(summary.totalRevenue || 0).toLocaleString('en-IN')}`} color="bg-green-500" change={summary.revenueChange} />
        <StatCard icon={FiShoppingBag} label="Total Orders" value={(summary.totalOrders || 0).toLocaleString()} color="bg-blue-500" change={summary.ordersChange} />
        <StatCard icon={FiPackage} label="Total Products" value={(summary.totalProducts || 0).toLocaleString()} color="bg-purple-500" />
        <StatCard icon={FiStar} label="Avg Rating" value={(summary.avgRating || 0).toFixed(1)} color="bg-yellow-500" />
      </div>

      {/* Low stock alert */}
      {lowStock.length > 0 && (
        <div className="card p-4 border-l-4 border-orange-400">
          <div className="flex items-center gap-2 mb-3">
            <FiClock className="text-orange-500" />
            <h3 className="font-semibold text-gray-900 dark:text-white">Low Stock Alert ({lowStock.length})</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {lowStock.slice(0, 4).map((p) => (
              <div key={p._id} className="flex items-center justify-between text-sm bg-orange-50 dark:bg-orange-900/10 rounded-lg px-3 py-2">
                <span className="text-gray-700 dark:text-gray-300 truncate">{p.title}</span>
                <span className="text-orange-600 font-bold ml-2">{p.stock} left</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Revenue (Last 30 days)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={revenueChart}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-700" />
              <XAxis dataKey="_id" tick={{ fontSize: 11 }} tickFormatter={(v) => dayjs(v).format('MMM D')} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(v) => [`₹${v.toLocaleString('en-IN')}`, 'Revenue']} labelFormatter={(v) => dayjs(v).format('MMM D, YYYY')} />
              <Line type="monotone" dataKey="revenue" stroke="#7c3aed" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Orders (Last 30 days)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={revenueChart}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-700" />
              <XAxis dataKey="_id" tick={{ fontSize: 11 }} tickFormatter={(v) => dayjs(v).format('MMM D')} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip labelFormatter={(v) => dayjs(v).format('MMM D, YYYY')} />
              <Bar dataKey="orders" fill="#7c3aed" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Orders */}
      {recentOrders.length > 0 && (
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Recent Orders</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-700">
                  <th className="pb-3 font-medium">Order</th>
                  <th className="pb-3 font-medium">Customer</th>
                  <th className="pb-3 font-medium text-right">Amount</th>
                  <th className="pb-3 font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {recentOrders.map((o) => (
                  <tr key={o._id}>
                    <td className="py-3 font-mono text-xs text-brand">#{o.orderNumber || o._id?.slice(-8).toUpperCase()}</td>
                    <td className="py-3 text-gray-700 dark:text-gray-300">{o.user?.firstName} {o.user?.lastName}</td>
                    <td className="py-3 text-right font-medium">₹{(o.totalAmount || 0).toLocaleString('en-IN')}</td>
                    <td className="py-3 text-right">
                      <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${
                        o.status === 'delivered' ? 'bg-green-100 text-green-700' :
                        o.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>{o.status?.replace(/_/g, ' ')}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
