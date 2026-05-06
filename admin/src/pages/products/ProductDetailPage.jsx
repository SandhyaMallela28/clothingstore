import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FiArrowLeft, FiCheckCircle, FiXCircle, FiStar } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../../services/api';
import dayjs from 'dayjs';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: product, isLoading } = useQuery({
    queryKey: ['admin-product', id],
    queryFn: () => api.get(`/admin/products/${id}`).then((r) => r.data.data),
  });

  const approve = useMutation({
    mutationFn: () => api.patch(`/admin/products/${id}/approve`),
    onSuccess: () => { qc.invalidateQueries(['admin-product', id]); toast.success('Product approved'); },
  });
  const reject = useMutation({
    mutationFn: (reason) => api.patch(`/admin/products/${id}/reject`, { reason }),
    onSuccess: () => { qc.invalidateQueries(['admin-product', id]); toast.success('Product rejected'); },
  });

  if (isLoading) return <div className="space-y-6">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-40 rounded-xl" />)}</div>;
  if (!product) return <div className="text-center py-20 text-gray-500">Product not found</div>;

  const statusColor = {
    pending_review: 'bg-yellow-100 text-yellow-700',
    approved: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
    draft: 'bg-gray-100 text-gray-600',
  }[product.status] || 'bg-gray-100 text-gray-600';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
            <FiArrowLeft size={18} />
          </button>
          <div>
            <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white line-clamp-1">{product.title}</h1>
            <p className="text-sm text-gray-500">SKU: {product.sku}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${statusColor}`}>
            {product.status?.replace('_', ' ')}
          </span>
          {product.status === 'pending_review' && (
            <>
              <button onClick={() => approve.mutate()} disabled={approve.isLoading} className="btn-primary flex items-center gap-2 text-sm">
                <FiCheckCircle size={15} /> Approve
              </button>
              <button
                onClick={() => { const r = prompt('Rejection reason:'); if (r) reject.mutate(r); }}
                disabled={reject.isLoading}
                className="btn-danger flex items-center gap-2 text-sm"
              >
                <FiXCircle size={15} /> Reject
              </button>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Images */}
        <div className="card p-4">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Images</h3>
          {product.images?.length ? (
            <div className="grid grid-cols-2 gap-2">
              {product.images.map((img, i) => (
                <img key={i} src={img.url} alt="" className={`rounded-lg object-cover w-full ${i === 0 ? 'col-span-2 h-48' : 'h-24'}`} />
              ))}
            </div>
          ) : (
            <div className="h-48 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center text-gray-400 text-sm">No images</div>
          )}
        </div>

        {/* Details */}
        <div className="space-y-4">
          <div className="card p-4">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Details</h3>
            <div className="space-y-2 text-sm">
              {[
                ['Vendor', product.vendor?.storeName],
                ['Category', product.category?.name],
                ['Brand', product.brand],
                ['Price', `₹${(product.price || 0).toLocaleString('en-IN')}`],
                ['Compare Price', product.compareAtPrice ? `₹${product.compareAtPrice.toLocaleString('en-IN')}` : null],
                ['Stock', product.stock],
                ['Type', product.type],
                ['Added', dayjs(product.createdAt).format('DD MMM YYYY')],
              ].map(([k, v]) => v != null && (
                <div key={k} className="flex justify-between border-b border-gray-100 dark:border-gray-700 pb-2 last:border-0">
                  <span className="text-gray-500">{k}</span>
                  <span className="font-medium text-gray-900 dark:text-white">{v}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Ratings */}
          <div className="card p-4">
            <div className="flex items-center gap-2 mb-3">
              <FiStar size={15} className="text-yellow-500" />
              <h3 className="font-semibold text-gray-900 dark:text-white">Ratings</h3>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-3xl font-bold text-gray-900 dark:text-white">{(product.ratings?.average || 0).toFixed(1)}</span>
              <div>
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <FiStar key={i} size={14} className={i < Math.round(product.ratings?.average || 0) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'} />
                  ))}
                </div>
                <p className="text-xs text-gray-500 mt-0.5">{product.ratings?.count || 0} reviews</p>
              </div>
            </div>
          </div>
        </div>

        {/* Description + Variants */}
        <div className="space-y-4">
          <div className="card p-4">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Description</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed line-clamp-6">{product.description || 'No description'}</p>
          </div>

          {product.variants?.length > 0 && (
            <div className="card p-4">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Variants ({product.variants.length})</h3>
              <div className="space-y-2">
                {product.variants.slice(0, 5).map((v, i) => (
                  <div key={i} className="flex items-center justify-between text-sm border-b border-gray-100 dark:border-gray-700 pb-2 last:border-0">
                    <span className="text-gray-600 dark:text-gray-400">{v.sku}</span>
                    <span className="font-medium text-gray-900 dark:text-white">₹{v.price?.toLocaleString('en-IN')} · Stock: {v.stock}</span>
                  </div>
                ))}
                {product.variants.length > 5 && <p className="text-xs text-gray-400 text-right">+{product.variants.length - 5} more</p>}
              </div>
            </div>
          )}

          {product.tags?.length > 0 && (
            <div className="card p-4">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Tags</h3>
              <div className="flex flex-wrap gap-2">
                {product.tags.map((t) => (
                  <span key={t} className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded-full text-xs">{t}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
