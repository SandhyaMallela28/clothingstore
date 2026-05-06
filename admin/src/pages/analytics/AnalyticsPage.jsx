import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { FiTrendingUp, FiShoppingBag, FiUsers, FiDollarSign } from 'react-icons/fi';
import api from '../../services/api';
import dayjs from 'dayjs';

const COLORS = ['#7c3aed', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899'];

function StatCard({ icon: Icon, label, value, sub, color }) {
  return (
    <div className="card p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center flex-shrink-0`}>
        <Icon size={20} className="text-white" />
      </div>
      <div>
        <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
        <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

export default function AnalyticsPage() {
  const [range, setRange] = useState(30);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-analytics', range],
    queryFn: () => api.get('/admin/analytics', { params: { days: range } }).then((r) => r.data.data),
  });

  const summary = data?.summary || {};
  const revenueChart = data?.revenueChart || [];
  const categoryChart = data?.categoryRevenue || [];
  const topVendors = data?.topVendors || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white">Analytics</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Platform performance overview</p>
        </div>
        <select className="input text-sm" value={range} onChange={(e) => setRange(Number(e.target.value))}>
          <option value={7}>Last 7 days</option>
          <option value={30}>Last 30 days</option>
          <option value={90}>Last 90 days</option>
          <option value={365}>Last year</option>
        </select>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={FiDollarSign} label="Total Revenue" value={`₹${(summary.totalRevenue || 0).toLocaleString('en-IN')}`} color="bg-green-500" />
        <StatCard icon={FiShoppingBag} label="Total Orders" value={(summary.totalOrders || 0).toLocaleString()} color="bg-blue-500" />
        <StatCard icon={FiUsers} label="New Users" value={(summary.newUsers || 0).toLocaleString()} color="bg-purple-500" />
        <StatCard icon={FiTrendingUp} label="Avg Order Value" value={`₹${Math.round(summary.avgOrderValue || 0).toLocaleString('en-IN')}`} color="bg-orange-500" />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue trend */}
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Revenue Trend</h3>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={revenueChart}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-700" />
              <XAxis dataKey="_id" tick={{ fontSize: 11 }} tickFormatter={(v) => dayjs(v).format('MMM D')} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(v) => [`₹${v.toLocaleString('en-IN')}`, 'Revenue']} labelFormatter={(v) => dayjs(v).format('MMM D, YYYY')} />
              <Line type="monotone" dataKey="revenue" stroke="#7c3aed" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Orders per day */}
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Orders per Day</h3>
          <ResponsiveContainer width="100%" height={240}>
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

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category revenue */}
        {categoryChart.length > 0 && (
          <div className="card p-6">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Revenue by Category</h3>
            <div className="flex items-center gap-4">
              <ResponsiveContainer width="55%" height={200}>
                <PieChart>
                  <Pie data={categoryChart} dataKey="revenue" nameKey="_id" cx="50%" cy="50%" outerRadius={80}>
                    {categoryChart.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(v) => `₹${v.toLocaleString('en-IN')}`} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-2">
                {categoryChart.slice(0, 6).map((c, i) => (
                  <div key={c._id} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                      <span className="text-gray-600 dark:text-gray-400 truncate max-w-[120px]">{c._id}</span>
                    </div>
                    <span className="font-medium text-gray-900 dark:text-white text-xs">₹{(c.revenue / 1000).toFixed(1)}k</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Top vendors */}
        {topVendors.length > 0 && (
          <div className="card p-6">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Top Vendors</h3>
            <div className="space-y-3">
              {topVendors.slice(0, 8).map((v, i) => (
                <div key={v._id} className="flex items-center gap-3">
                  <span className="text-sm font-bold text-gray-400 w-5">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-gray-900 dark:text-white truncate">{v.storeName}</span>
                      <span className="text-sm text-gray-500 ml-2">₹{(v.revenue / 1000).toFixed(1)}k</span>
                    </div>
                    <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-1.5">
                      <div
                        className="bg-brand rounded-full h-1.5 transition-all"
                        style={{ width: `${Math.min(100, (v.revenue / (topVendors[0]?.revenue || 1)) * 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Order status breakdown */}
      {data?.orderStatusBreakdown && (
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Order Status Breakdown</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {data.orderStatusBreakdown.map((s) => (
              <div key={s._id} className="text-center p-3 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{s.count}</p>
                <p className="text-xs text-gray-500 capitalize mt-1">{s._id?.replace(/_/g, ' ')}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
