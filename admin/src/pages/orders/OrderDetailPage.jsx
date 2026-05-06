import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FiArrowLeft, FiPackage, FiTruck, FiCheckCircle, FiXCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../../services/api';
import dayjs from 'dayjs';

const STATUS_STEPS = ['pending', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered'];

const STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-blue-100 text-blue-700',
  processing: 'bg-indigo-100 text-indigo-700',
  shipped: 'bg-purple-100 text-purple-700',
  out_for_delivery: 'bg-orange-100 text-orange-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
  refunded: 'bg-gray-100 text-gray-600',
};

export default function OrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: order, isLoading } = useQuery({
    queryKey: ['admin-order', id],
    queryFn: () => api.get(`/admin/orders/${id}`).then((r) => r.data.data),
  });

  const updateStatus = useMutation({
    mutationFn: (status) => api.patch(`/admin/orders/${id}/status`, { status }),
    onSuccess: () => { qc.invalidateQueries(['admin-order', id]); toast.success('Status updated'); },
  });

  if (isLoading) return <div className="space-y-6">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-48 rounded-xl" />)}</div>;
  if (!order) return <div className="text-center py-20 text-gray-500">Order not found</div>;

  const currentStep = STATUS_STEPS.indexOf(order.status);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
            <FiArrowLeft size={18} />
          </button>
          <div>
            <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white">
              Order #{order.orderNumber || order._id?.slice(-8).toUpperCase()}
            </h1>
            <p className="text-sm text-gray-500">{dayjs(order.createdAt).format('DD MMM YYYY, HH:mm')}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-600'}`}>
            {order.status?.replace(/_/g, ' ')}
          </span>
          {!['cancelled', 'delivered', 'refunded'].includes(order.status) && (
            <select
              className="input text-sm py-1.5"
              onChange={(e) => { if (e.target.value) updateStatus.mutate(e.target.value); }}
              defaultValue=""
            >
              <option value="" disabled>Update Status</option>
              {STATUS_STEPS.slice(currentStep + 1).map((s) => (
                <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
              ))}
              <option value="cancelled">Cancel Order</option>
            </select>
          )}
        </div>
      </div>

      {/* Progress tracker */}
      {!['cancelled', 'refunded'].includes(order.status) && (
        <div className="card p-6">
          <div className="flex items-center justify-between relative">
            <div className="absolute left-0 right-0 top-5 h-0.5 bg-gray-200 dark:bg-gray-700 -z-0" />
            {STATUS_STEPS.map((step, i) => (
              <div key={step} className="flex flex-col items-center gap-2 z-10 flex-1">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors ${
                  i < currentStep ? 'bg-brand border-brand text-white' :
                  i === currentStep ? 'bg-brand border-brand text-white' :
                  'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600'
                }`}>
                  {i < currentStep ? <FiCheckCircle size={16} /> : <FiPackage size={14} />}
                </div>
                <span className={`text-xs font-medium capitalize text-center hidden sm:block ${
                  i <= currentStep ? 'text-brand' : 'text-gray-400'
                }`}>{step.replace(/_/g, ' ')}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Items */}
        <div className="lg:col-span-2 card p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Items ({order.items?.length})</h3>
          <div className="space-y-4">
            {order.items?.map((item, i) => (
              <div key={i} className="flex items-center gap-4 pb-4 border-b border-gray-100 dark:border-gray-700 last:border-0 last:pb-0">
                {item.product?.images?.[0]?.url ? (
                  <img src={item.product.images[0].url} alt="" className="w-16 h-16 rounded-lg object-cover flex-shrink-0" />
                ) : (
                  <div className="w-16 h-16 rounded-lg bg-gray-100 dark:bg-gray-700 flex-shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 dark:text-white truncate">{item.product?.title}</p>
                  <p className="text-sm text-gray-500">{item.variant?.sku && `SKU: ${item.variant.sku}`}</p>
                  {item.attributes && Object.entries(item.attributes).map(([k, v]) => (
                    <span key={k} className="text-xs text-gray-400 mr-2">{k}: {v}</span>
                  ))}
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-medium text-gray-900 dark:text-white">₹{(item.price || 0).toLocaleString('en-IN')}</p>
                  <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Price breakdown */}
          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 space-y-2">
            {[
              ['Subtotal', order.subtotal],
              ['Discount', order.discountAmount ? `-₹${order.discountAmount.toLocaleString('en-IN')}` : null],
              ['Shipping', order.shippingAmount || 0],
              ['Tax', order.taxAmount || 0],
            ].map(([k, v]) => v != null && (
              <div key={k} className="flex justify-between text-sm">
                <span className="text-gray-500">{k}</span>
                <span className={`font-medium ${k === 'Discount' ? 'text-green-600' : 'text-gray-900 dark:text-white'}`}>
                  {typeof v === 'string' ? v : `₹${Number(v).toLocaleString('en-IN')}`}
                </span>
              </div>
            ))}
            <div className="flex justify-between font-bold text-base border-t border-gray-200 dark:border-gray-700 pt-2">
              <span className="text-gray-900 dark:text-white">Total</span>
              <span className="text-gray-900 dark:text-white">₹{(order.totalAmount || 0).toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>

        {/* Customer + Shipping */}
        <div className="space-y-4">
          <div className="card p-4">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Customer</h3>
            <p className="font-medium text-gray-900 dark:text-white">{order.user?.firstName} {order.user?.lastName}</p>
            <p className="text-sm text-gray-500">{order.user?.email}</p>
            <p className="text-sm text-gray-500">{order.user?.phone}</p>
          </div>

          <div className="card p-4">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Shipping Address</h3>
            {order.shippingAddress ? (
              <address className="text-sm text-gray-600 dark:text-gray-400 not-italic leading-relaxed">
                {order.shippingAddress.name}<br />
                {order.shippingAddress.street}<br />
                {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.pincode}<br />
                {order.shippingAddress.phone}
              </address>
            ) : <p className="text-sm text-gray-500">No address</p>}
          </div>

          <div className="card p-4">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Payment</h3>
            <div className="space-y-2 text-sm">
              {[
                ['Method', order.paymentMethod?.replace('_', ' ')],
                ['Status', order.paymentStatus],
                ['Transaction ID', order.paymentId],
              ].map(([k, v]) => v && (
                <div key={k} className="flex justify-between">
                  <span className="text-gray-500">{k}</span>
                  <span className={`font-medium capitalize ${k === 'Status' && order.paymentStatus === 'paid' ? 'text-green-600' : 'text-gray-900 dark:text-white'}`}>{v}</span>
                </div>
              ))}
            </div>
          </div>

          {order.trackingNumber && (
            <div className="card p-4">
              <div className="flex items-center gap-2 mb-2">
                <FiTruck size={15} className="text-brand" />
                <h3 className="font-semibold text-gray-900 dark:text-white">Tracking</h3>
              </div>
              <p className="text-sm font-mono text-gray-600 dark:text-gray-400">{order.trackingNumber}</p>
              {order.trackingUrl && (
                <a href={order.trackingUrl} target="_blank" rel="noreferrer" className="text-xs text-brand hover:underline mt-1 inline-block">
                  Track shipment →
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
