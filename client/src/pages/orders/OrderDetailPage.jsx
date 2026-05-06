import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FiArrowLeft, FiMapPin, FiCreditCard, FiPackage, FiTruck, FiCheckCircle, FiXCircle, FiDownload } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../../services/api';
import dayjs from 'dayjs';

const STEPS = ['pending', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered'];

const STATUS_ICONS = { pending: FiPackage, confirmed: FiCheckCircle, processing: FiPackage, shipped: FiTruck, out_for_delivery: FiTruck, delivered: FiCheckCircle };

export default function OrderDetailPage() {
  const { id } = useParams();
  const qc = useQueryClient();

  const { data: order, isLoading } = useQuery({
    queryKey: ['order', id],
    queryFn: () => api.get(`/orders/${id}`).then((r) => r.data.data),
  });

  const cancelOrder = useMutation({
    mutationFn: () => api.patch(`/orders/${id}/cancel`),
    onSuccess: () => { qc.invalidateQueries(['order', id]); toast.success('Order cancelled'); },
  });

  const downloadInvoice = async () => {
    try {
      const res = await api.get(`/orders/${id}/invoice`, { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url; a.download = `invoice-${id}.pdf`; a.click();
    } catch { toast.error('Failed to download invoice'); }
  };

  if (isLoading) return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-6">
      {Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-36 rounded-2xl" />)}
    </div>
  );
  if (!order) return <div className="text-center py-20 text-gray-500">Order not found</div>;

  const currentStep = STEPS.indexOf(order.status);
  const isCancellable = ['pending', 'confirmed'].includes(order.status);
  const isCancelled = order.status === 'cancelled';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to="/orders" className="w-9 h-9 rounded-xl border border-gray-200 dark:border-gray-700 flex items-center justify-center hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
            <FiArrowLeft size={16} />
          </Link>
          <div>
            <h1 className="font-display font-bold text-gray-900 dark:text-white">Order #{order.orderNumber || order._id?.slice(-8).toUpperCase()}</h1>
            <p className="text-sm text-gray-500">{dayjs(order.createdAt).format('DD MMM YYYY, h:mm A')}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={downloadInvoice} className="flex items-center gap-2 px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-gray-600 dark:text-gray-400">
            <FiDownload size={14} /> Invoice
          </button>
          {isCancellable && (
            <button onClick={() => { if (confirm('Cancel this order?')) cancelOrder.mutate(); }}
              className="flex items-center gap-2 px-3 py-2 text-sm border border-red-200 text-red-600 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors">
              <FiXCircle size={14} /> Cancel
            </button>
          )}
        </div>
      </div>

      {/* Progress tracker */}
      {!isCancelled && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-6">Order Status</h3>
          <div className="relative">
            {/* Track line */}
            <div className="absolute top-5 left-0 right-0 h-0.5 bg-gray-200 dark:bg-gray-700" />
            <div className="absolute top-5 left-0 h-0.5 bg-primary-600 transition-all duration-500" style={{ width: `${currentStep > 0 ? (currentStep / (STEPS.length - 1)) * 100 : 0}%` }} />
            <div className="relative flex justify-between">
              {STEPS.map((step, i) => {
                const done = i <= currentStep;
                const Icon = STATUS_ICONS[step] || FiPackage;
                return (
                  <div key={step} className="flex flex-col items-center gap-2">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 z-10 transition-all ${done ? 'bg-primary-600 border-primary-600 text-white' : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-400'}`}>
                      <Icon size={16} />
                    </div>
                    <span className={`text-xs font-medium capitalize text-center hidden sm:block ${done ? 'text-primary-600' : 'text-gray-400'}`}>{step.replace(/_/g, ' ')}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {isCancelled && (
        <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-2xl p-5 flex items-center gap-3">
          <FiXCircle size={20} className="text-red-500 flex-shrink-0" />
          <div>
            <p className="font-semibold text-red-700 dark:text-red-400">Order Cancelled</p>
            {order.cancellationReason && <p className="text-sm text-red-600/80 mt-0.5">{order.cancellationReason}</p>}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Items */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 space-y-4">
          <h3 className="font-semibold text-gray-900 dark:text-white">Items ({order.items?.length})</h3>
          {order.items?.map((item, i) => (
            <div key={i} className="flex items-center gap-4 pb-4 border-b border-gray-100 dark:border-gray-700 last:border-0 last:pb-0">
              <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-700 flex-shrink-0">
                {item.product?.images?.[0]?.url ? <img src={item.product.images[0].url} alt="" className="w-full h-full object-cover" /> : <FiPackage size={20} className="m-auto text-gray-400" />}
              </div>
              <div className="flex-1 min-w-0">
                <Link to={`/products/${item.product?._id}`} className="font-medium text-gray-900 dark:text-white hover:text-primary-600 transition-colors line-clamp-1">{item.product?.title}</Link>
                {item.attributes && Object.entries(item.attributes).map(([k, v]) => <span key={k} className="text-xs text-gray-400 mr-2 capitalize">{k}: {v}</span>)}
                <p className="text-sm text-gray-500 mt-0.5">Qty: {item.quantity} × ₹{item.price?.toLocaleString('en-IN')}</p>
              </div>
              <p className="font-semibold text-gray-900 dark:text-white flex-shrink-0">₹{(item.price * item.quantity).toLocaleString('en-IN')}</p>
            </div>
          ))}
          {/* Price summary */}
          <div className="space-y-2 pt-2">
            {[['Subtotal', order.subtotal], ['Shipping', order.shippingAmount || 0], ['Tax', order.taxAmount || 0]].map(([k, v]) => (
              <div key={k} className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                <span>{k}</span><span>₹{Number(v || 0).toLocaleString('en-IN')}</span>
              </div>
            ))}
            {order.discountAmount > 0 && <div className="flex justify-between text-sm text-green-600"><span>Discount</span><span>-₹{order.discountAmount?.toLocaleString('en-IN')}</span></div>}
            <div className="flex justify-between font-bold text-base border-t border-gray-200 dark:border-gray-700 pt-2">
              <span className="text-gray-900 dark:text-white">Total</span>
              <span className="text-gray-900 dark:text-white">₹{(order.totalAmount || 0).toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-4">
          {/* Shipping */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
            <div className="flex items-center gap-2 mb-3">
              <FiMapPin size={15} className="text-primary-600" />
              <h3 className="font-semibold text-gray-900 dark:text-white">Delivery Address</h3>
            </div>
            {order.shippingAddress ? (
              <address className="text-sm text-gray-600 dark:text-gray-400 not-italic leading-relaxed">
                <p className="font-medium text-gray-900 dark:text-white">{order.shippingAddress.name}</p>
                <p>{order.shippingAddress.street}</p>
                <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.pincode}</p>
                <p className="mt-1 text-gray-500">{order.shippingAddress.phone}</p>
              </address>
            ) : <p className="text-sm text-gray-400">No address</p>}
          </div>

          {/* Payment */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
            <div className="flex items-center gap-2 mb-3">
              <FiCreditCard size={15} className="text-primary-600" />
              <h3 className="font-semibold text-gray-900 dark:text-white">Payment</h3>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Method</span>
                <span className="font-medium text-gray-900 dark:text-white capitalize">{order.paymentMethod?.replace('_', ' ')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Status</span>
                <span className={`font-medium capitalize ${order.paymentStatus === 'paid' ? 'text-green-600' : 'text-gray-500'}`}>{order.paymentStatus}</span>
              </div>
              {order.paymentId && <div className="flex justify-between"><span className="text-gray-500">ID</span><span className="font-mono text-xs text-gray-600 dark:text-gray-400">{order.paymentId}</span></div>}
            </div>
          </div>

          {/* Tracking */}
          {order.trackingNumber && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
              <div className="flex items-center gap-2 mb-3">
                <FiTruck size={15} className="text-primary-600" />
                <h3 className="font-semibold text-gray-900 dark:text-white">Tracking</h3>
              </div>
              <p className="font-mono text-sm text-gray-700 dark:text-gray-300">{order.trackingNumber}</p>
              {order.trackingUrl && <a href={order.trackingUrl} target="_blank" rel="noreferrer" className="text-xs text-primary-600 hover:underline mt-2 block">Track on courier site →</a>}
              <Link to={`/orders/${id}/track`} className="text-xs text-primary-600 hover:underline mt-1 block">Live tracking →</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
