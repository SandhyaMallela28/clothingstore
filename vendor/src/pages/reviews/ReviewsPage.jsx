import { useQuery } from '@tanstack/react-query';
import { FiStar } from 'react-icons/fi';
import api from '../../services/api';
import dayjs from 'dayjs';

export default function ReviewsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['vendor-reviews'],
    queryFn: () => api.get('/vendors/me/reviews').then((r) => r.data.data),
  });

  const reviews = data?.reviews || [];
  const avgRating = data?.avgRating || 0;
  const distribution = data?.distribution || {};

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white">Reviews</h1>
        <p className="text-sm text-gray-500 mt-1">Customer feedback for your products</p>
      </div>

      {/* Summary */}
      <div className="card p-6 flex flex-col sm:flex-row gap-6">
        <div className="text-center">
          <p className="text-5xl font-bold text-gray-900 dark:text-white">{avgRating.toFixed(1)}</p>
          <div className="flex items-center justify-center gap-1 mt-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <FiStar key={i} size={18} className={i < Math.round(avgRating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'} />
            ))}
          </div>
          <p className="text-sm text-gray-500 mt-1">{reviews.length} reviews</p>
        </div>
        <div className="flex-1 space-y-2">
          {[5, 4, 3, 2, 1].map((star) => {
            const count = distribution[star] || 0;
            const pct = reviews.length ? Math.round((count / reviews.length) * 100) : 0;
            return (
              <div key={star} className="flex items-center gap-3 text-sm">
                <span className="w-8 text-gray-500 text-right">{star}★</span>
                <div className="flex-1 bg-gray-100 dark:bg-gray-700 rounded-full h-2">
                  <div className="bg-yellow-400 rounded-full h-2 transition-all" style={{ width: `${pct}%` }} />
                </div>
                <span className="w-8 text-gray-500">{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Review list */}
      <div className="card divide-y divide-gray-100 dark:divide-gray-700">
        {isLoading ? (
          Array.from({ length: 5 }).map((_, i) => <div key={i} className="p-4 skeleton h-20 rounded" />)
        ) : reviews.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <FiStar size={40} className="mx-auto mb-3 opacity-40" />
            <p>No reviews yet</p>
          </div>
        ) : (
          reviews.map((r) => (
            <div key={r._id} className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <FiStar key={i} size={14} className={i < r.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'} />
                      ))}
                    </div>
                    <span className="font-medium text-gray-900 dark:text-white text-sm">{r.user?.firstName} {r.user?.lastName}</span>
                  </div>
                  {r.product?.title && <p className="text-xs text-gray-400 mt-0.5">on {r.product.title}</p>}
                </div>
                <span className="text-xs text-gray-400">{dayjs(r.createdAt).format('DD MMM YYYY')}</span>
              </div>
              {r.comment && <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">{r.comment}</p>}
              {r.images?.length > 0 && (
                <div className="flex gap-2 mt-2">
                  {r.images.map((img, i) => (
                    <img key={i} src={img} alt="" className="w-12 h-12 rounded-lg object-cover" />
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
