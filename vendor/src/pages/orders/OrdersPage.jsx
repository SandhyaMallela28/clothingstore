import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FiSearch, FiPackage } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../../services/api';
import dayjs from 'dayjs';

const STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-blue-100 text-blue-700',
  processing: 'bg-indigo-100 text-indigo-700',
  shipped: 'bg-purple-100 text-purple-700',
  out_for_delivery: 'bg-orange-100 text-orange-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

const NEXT_STATUS = {
  confirmed: 'processing',
  processing: 'shipped',
  shipped: 'out_for_delivery',
  out_for_delivery: 'delivered',
};

export default function OrdersPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [trackingModal, setTrackingModal] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['vendor-orders', search, status, page],
    queryFn: () =>
      api.get('/vendors/me/orders', { params: { search, status, page, limit: 20 } }).then((r) => r.data.data),
    keepPreviousData: true,
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status: s, trackingNumber, trackingUrl }) =>
      api.patch(`/vendors/me/orders/${id}/status`, { status: s, trackingNumber, trackingUrl }),
    onSuccess: () => { qc.invalidateQueries(['vendor-orders']); toast.success('Order updated'); setTrackingModal(null); },
  });

  const orders = data?.orders || [];
  const total = data?.total || 0;
  const pages = data?.pages || 1;

  const handleStatusUpdate = (order) => {
    const next = NEXT_STATUS[order.status];
    if (!next) return;
    if (next === 'shipped') {
      setTrackingModal(order);
    } else {
      updateStatus.mutate({ id: order._id, status: next });
    }
  };

  return (
    <div className="space-y-6">
      {trackingModal && (
        <TrackingModal
          order={trackingModal}
          onClose={() => setTrackingModal(null)}
          onSave={(tracking) => updateStatus.mutate({ id: trackingModal._id, status: 'shipped', ...tracking })}
        />
      )}

      <div>
        <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white">Orders</h1>
        <p className="text-sm text-gray-500 mt-1">{total} orders</p>
      </div>

      <div className="card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input className="input pl-9 w-full" placeholder="Search orders..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <select className="input" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="processing">Processing</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-800/50">
              <tr className="text-left text-gray-500 dark:text-gray-400">
                <th className="px-4 py-3 font-medium">Order</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Items</th>
                <th className="px-4 py-3 font-medium">Amount</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {isLoading
                ? Array.from({ length: 8 }).map((_, i) => (
                    <tr key={i}>{Array.from({ length: 7 }).map((__, j) => (
                      <td key={j} className="px-4 py-3"><div className="skeleton h-4 rounded" /></td>
                    ))}</tr>
                  ))
                : orders.map((o) => (
                    <tr key={o._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                      <td className="px-4 py-3 font-mono text-xs text-brand font-medium">
                        #{o.orderNumber || o._id?.slice(-8).toUpperCase()}
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-gray-900 dark:text-white">{o.user?.firstName} {o.user?.lastName}</p>
                        <p className="text-xs text-gray-400">{o.user?.phone}</p>
                      </td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{o.items?.length || 0}</td>
                      <td className="px-4 py-3 font-medium">₹{(o.vendorAmount || o.totalAmount || 0).toLocaleString('en-IN')}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${STATUS_COLORS[o.status] || 'bg-gray-100 text-gray-600'}`}>
                          {o.status?.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-500">{dayjs(o.createdAt).format('DD MMM YYYY')}</td>
                      <td className="px-4 py-3 text-right">
                        {NEXT_STATUS[o.status] && (
                          <button
                            onClick={() => handleStatusUpdate(o)}
                            className="text-xs btn-primary py-1 flex items-center gap-1 ml-auto"
                          >
                            <FiPackage size={12} />
                            Mark {NEXT_STATUS[o.status]?.replace(/_/g, ' ')}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
        {pages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 dark:border-gray-700">
            <p className="text-sm text-gray-500">Page {page} of {pages}</p>
            <div className="flex gap-2">
              <button className="btn-secondary text-sm py-1" onClick={() => setPage((p) => p - 1)} disabled={page === 1}>Prev</button>
              <button className="btn-secondary text-sm py-1" onClick={() => setPage((p) => p + 1)} disabled={page === pages}>Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function TrackingModal({ order, onClose, onSave }) {
  const [trackingNumber, setTrackingNumber] = useState('');
  const [trackingUrl, setTrackingUrl] = useState('');
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md p-6 space-y-4">
        <h3 className="font-semibold text-gray-900 dark:text-white">Add Tracking Info</h3>
        <div>
          <label className="label">Tracking Number *</label>
          <input className="input w-full" value={trackingNumber} onChange={(e) => setTrackingNumber(e.target.value)} placeholder="AWB123456789" />
        </div>
        <div>
          <label className="label">Tracking URL (optional)</label>
          <input className="input w-full" value={trackingUrl} onChange={(e) => setTrackingUrl(e.target.value)} placeholder="https://..." />
        </div>
        <div className="flex gap-3">
          <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button onClick={() => { if (!trackingNumber.trim()) return; onSave({ trackingNumber, trackingUrl }); }} className="btn-primary flex-1">
            Mark Shipped
          </button>
        </div>
      </div>
    </div>
  );
}
