import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts';
import { FiDollarSign, FiShoppingBag, FiPackage, FiStar } from 'react-icons/fi';
import api from '../../services/api';
import dayjs from 'dayjs';

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="stat-card">
      <div className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center flex-shrink-0`}>
        <Icon size={20} className="text-white" />
      </div>
      <div>
        <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
        <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
      </div>
    </div>
  );
}

export default function AnalyticsPage() {
  const [range, setRange] = useState(30);

  const { data } = useQuery({
    queryKey: ['vendor-analytics', range],
    queryFn: () => api.get('/vendors/me/analytics', { params: { days: range } }).then((r) => r.data.data),
  });

  const summary = data?.summary || {};
  const revenueChart = data?.revenueChart || [];
  const topProducts = data?.topProducts || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white">Analytics</h1>
          <p className="text-sm text-gray-500 mt-1">Your store performance</p>
        </div>
        <select className="input text-sm" value={range} onChange={(e) => setRange(Number(e.target.value))}>
          <option value={7}>Last 7 days</option>
          <option value={30}>Last 30 days</option>
          <option value={90}>Last 90 days</option>
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={FiDollarSign} label="Revenue" value={`₹${(summary.revenue || 0).toLocaleString('en-IN')}`} color="bg-green-500" />
        <StatCard icon={FiShoppingBag} label="Orders" value={(summary.orders || 0).toLocaleString()} color="bg-blue-500" />
        <StatCard icon={FiPackage} label="Units Sold" value={(summary.unitsSold || 0).toLocaleString()} color="bg-purple-500" />
        <StatCard icon={FiStar} label="Avg Rating" value={(summary.avgRating || 0).toFixed(1)} color="bg-yellow-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Revenue Trend</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={revenueChart}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-700" />
              <XAxis dataKey="_id" tick={{ fontSize: 11 }} tickFormatter={(v) => dayjs(v).format('MMM D')} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(v) => [`₹${v.toLocaleString('en-IN')}`, 'Revenue']} labelFormatter={(v) => dayjs(v).format('MMM D')} />
              <Line type="monotone" dataKey="revenue" stroke="#7c3aed" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Orders per Day</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={revenueChart}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-700" />
              <XAxis dataKey="_id" tick={{ fontSize: 11 }} tickFormatter={(v) => dayjs(v).format('MMM D')} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip labelFormatter={(v) => dayjs(v).format('MMM D')} />
              <Bar dataKey="orders" fill="#7c3aed" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {topProducts.length > 0 && (
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Top Products</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-700">
                  <th className="pb-3 font-medium">Product</th>
                  <th className="pb-3 font-medium text-right">Units</th>
                  <th className="pb-3 font-medium text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {topProducts.map((p) => (
                  <tr key={p._id}>
                    <td className="py-3 text-gray-800 dark:text-gray-200">{p.title}</td>
                    <td className="py-3 text-right text-gray-600 dark:text-gray-400">{p.totalSales}</td>
                    <td className="py-3 text-right font-medium">₹{(p.revenue || 0).toLocaleString('en-IN')}</td>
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
