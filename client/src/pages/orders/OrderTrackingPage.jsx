import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { FiArrowLeft, FiPackage, FiTruck, FiCheckCircle, FiMapPin } from 'react-icons/fi';
import api from '../../services/api';
import dayjs from 'dayjs';

const STEPS = [
  { key: 'pending',          label: 'Order Placed',       icon: FiPackage },
  { key: 'confirmed',        label: 'Confirmed',          icon: FiCheckCircle },
  { key: 'processing',       label: 'Processing',         icon: FiPackage },
  { key: 'shipped',          label: 'Shipped',            icon: FiTruck },
  { key: 'out_for_delivery', label: 'Out for Delivery',   icon: FiTruck },
  { key: 'delivered',        label: 'Delivered',          icon: FiCheckCircle },
];

export default function OrderTrackingPage() {
  const { id } = useParams();

  const { data: order, isLoading } = useQuery({
    queryKey: ['order-track', id],
    queryFn: () => api.get(`/orders/${id}`).then((r) => r.data.data),
    refetchInterval: 30000,
  });

  if (isLoading) return (
    <div className="max-w-2xl mx-auto px-4 py-16">
      <div className="skeleton h-96 rounded-2xl" />
    </div>
  );
  if (!order) return <div className="text-center py-20 text-gray-500">Order not found</div>;

  const currentIdx = STEPS.findIndex((s) => s.key === order.status);

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex items-center gap-3">
        <Link to={`/orders/${id}`} className="w-9 h-9 rounded-xl border border-gray-200 dark:border-gray-700 flex items-center justify-center hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
          <FiArrowLeft size={16} />
        </Link>
        <div>
          <h1 className="font-display font-bold text-gray-900 dark:text-white">Live Tracking</h1>
          <p className="text-sm text-gray-500">Order #{order.orderNumber || order._id?.slice(-8).toUpperCase()}</p>
        </div>
      </div>

      {/* Map placeholder */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-800 dark:to-gray-900 rounded-2xl h-48 flex items-center justify-center">
        <div className="text-center">
          <FiMapPin size={32} className="text-primary-500 mx-auto mb-2" />
          <p className="text-sm text-gray-500 dark:text-gray-400">Real-time map tracking</p>
          <p className="text-xs text-gray-400">(Integrate with Google Maps API)</p>
        </div>
      </div>

      {/* Status card */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-14 h-14 bg-primary-100 dark:bg-primary-900/20 rounded-2xl flex items-center justify-center">
            <FiTruck size={24} className="text-primary-600" />
          </div>
          <div>
            <p className="font-bold text-lg text-gray-900 dark:text-white capitalize">{order.status?.replace(/_/g, ' ')}</p>
            {order.estimatedDelivery && <p className="text-sm text-gray-500">Est. delivery: {dayjs(order.estimatedDelivery).format('DD MMM YYYY')}</p>}
            {order.trackingNumber && <p className="text-sm font-mono text-gray-500 mt-0.5">{order.trackingNumber}</p>}
          </div>
        </div>

        {/* Timeline */}
        <div className="space-y-0">
          {STEPS.map(({ key, label, icon: Icon }, i) => {
            const done = i <= currentIdx;
            const active = i === currentIdx;
            return (
              <div key={key} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${done ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-400'} ${active ? 'ring-4 ring-primary-100 dark:ring-primary-900/30' : ''}`}>
                    <Icon size={16} />
                  </div>
                  {i < STEPS.length - 1 && <div className={`w-0.5 h-8 mt-0.5 ${i < currentIdx ? 'bg-primary-600' : 'bg-gray-200 dark:bg-gray-700'}`} />}
                </div>
                <div className="pb-8 pt-2 min-w-0">
                  <p className={`font-medium text-sm ${done ? 'text-gray-900 dark:text-white' : 'text-gray-400'}`}>{label}</p>
                  {active && order.updatedAt && (
                    <p className="text-xs text-primary-600 mt-0.5">{dayjs(order.updatedAt).format('DD MMM YYYY, h:mm A')}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Order items summary */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Items in this order</h3>
        <div className="flex gap-2 flex-wrap">
          {order.items?.map((item, i) => (
            <div key={i} className="relative">
              <div className="w-14 h-14 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-700">
                {item.product?.images?.[0]?.url ? <img src={item.product.images[0].url} alt="" className="w-full h-full object-cover" /> : <FiPackage size={18} className="m-auto text-gray-400" />}
              </div>
              {item.quantity > 1 && <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-primary-600 text-white text-xs flex items-center justify-center font-bold">{item.quantity}</span>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
