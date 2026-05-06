import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { FiPackage, FiChevronRight, FiSearch } from 'react-icons/fi';
import api from '../../services/api';
import dayjs from 'dayjs';

const STATUS_CONFIG = {
  pending:          { label: 'Pending',           cls: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400' },
  confirmed:        { label: 'Confirmed',          cls: 'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400' },
  processing:       { label: 'Processing',         cls: 'bg-indigo-100 text-indigo-700' },
  shipped:          { label: 'Shipped',            cls: 'bg-purple-100 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400' },
  out_for_delivery: { label: 'Out for Delivery',   cls: 'bg-orange-100 text-orange-700' },
  delivered:        { label: 'Delivered',          cls: 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400' },
  cancelled:        { label: 'Cancelled',          cls: 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400' },
  refunded:         { label: 'Refunded',           cls: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400' },
};

export default function OrdersPage() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['my-orders', search, status, page],
    queryFn: () => api.get('/orders/my', { params: { search, status, page, limit: 10 } }).then((r) => r.data.data),
    keepPreviousData: true,
  });

  const orders = data?.orders || [];
  const pages = data?.pages || 1;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white">My Orders</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Track and manage all your orders</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary-500" placeholder="Search by order ID..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <select className="px-3 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary-500" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">All Orders</option>
          {Object.entries(STATUS_CONFIG).map(([k, { label }]) => <option key={k} value={k}>{label}</option>)}
        </select>
      </div>

      {/* Orders */}
      {isLoading ? (
        Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-28 rounded-2xl" />)
      ) : orders.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <FiPackage size={32} className="text-gray-400" />
          </div>
          <h3 className="font-semibold text-gray-900 dark:text-white mb-1">No orders found</h3>
          <p className="text-gray-500 text-sm mb-6">You haven't placed any orders yet</p>
          <Link to="/products" className="inline-flex items-center gap-2 bg-primary-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-primary-700 transition-colors">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => {
            const cfg = STATUS_CONFIG[o.status] || { label: o.status, cls: 'bg-gray-100 text-gray-600' };
            return (
              <Link key={o._id} to={`/orders/${o._id}`} className="block bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 hover:shadow-md transition-shadow group">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="font-mono text-sm font-bold text-primary-600">#{o.orderNumber || o._id?.slice(-8).toUpperCase()}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{dayjs(o.createdAt).format('DD MMM YYYY, h:mm A')}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${cfg.cls}`}>{cfg.label}</span>
                    <FiChevronRight size={16} className="text-gray-400 group-hover:text-gray-600 transition-colors" />
                  </div>
                </div>
                {/* Items preview */}
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex -space-x-2">
                    {o.items?.slice(0, 3).map((item, i) => (
                      <div key={i} className="w-12 h-12 rounded-xl overflow-hidden border-2 border-white dark:border-gray-800 bg-gray-100 dark:bg-gray-700 flex-shrink-0">
                        {item.product?.images?.[0]?.url
                          ? <img src={item.product.images[0].url} alt="" className="w-full h-full object-cover" />
                          : <FiPackage size={16} className="m-auto text-gray-400" />
                        }
                      </div>
                    ))}
                    {o.items?.length > 3 && <div className="w-12 h-12 rounded-xl border-2 border-white dark:border-gray-800 bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-xs font-medium text-gray-500">+{o.items.length - 3}</div>}
                  </div>
                  <div>
                    <p className="text-sm text-gray-700 dark:text-gray-300 line-clamp-1">{o.items?.map((i) => i.product?.title).filter(Boolean).join(', ')}</p>
                    <p className="text-xs text-gray-400">{o.items?.length} item{o.items?.length !== 1 ? 's' : ''}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-700">
                  <div>
                    <p className="text-xs text-gray-400">Total Amount</p>
                    <p className="font-bold text-gray-900 dark:text-white">₹{(o.totalAmount || 0).toLocaleString('en-IN')}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-400">Payment</p>
                    <p className={`text-sm font-medium capitalize ${o.paymentStatus === 'paid' ? 'text-green-600' : 'text-gray-500'}`}>{o.paymentStatus}</p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {pages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button onClick={() => setPage((p) => p - 1)} disabled={page === 1} className="px-4 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-40 transition-colors">Prev</button>
          <span className="text-sm text-gray-500">Page {page} of {pages}</span>
          <button onClick={() => setPage((p) => p + 1)} disabled={page === pages} className="px-4 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-40 transition-colors">Next</button>
        </div>
      )}
    </div>
  );
}
