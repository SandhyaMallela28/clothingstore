import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { FiHeart, FiShoppingCart, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { addToCart } from '../../store/slices/cartSlice';

export default function WishlistPage() {
  const qc = useQueryClient();
  const dispatch = useDispatch();

  const { data, isLoading } = useQuery({
    queryKey: ['wishlist'],
    queryFn: () => api.get('/wishlist').then((r) => r.data.data),
  });

  const remove = useMutation({
    mutationFn: (productId) => api.delete(`/wishlist/${productId}`),
    onSuccess: () => { qc.invalidateQueries(['wishlist']); toast.success('Removed from wishlist'); },
  });

  const items = data?.items || [];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div>
        <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <FiHeart className="text-red-500" size={22} /> Wishlist
        </h1>
        <p className="text-gray-500 text-sm mt-1">{items.length} item{items.length !== 1 ? 's' : ''} saved</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton aspect-[3/4] rounded-2xl" />)}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-24 h-24 bg-red-50 dark:bg-red-900/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <FiHeart size={36} className="text-red-300" />
          </div>
          <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Your wishlist is empty</h3>
          <p className="text-gray-500 text-sm mb-6">Save items you love to buy them later</p>
          <Link to="/products" className="inline-flex items-center gap-2 bg-primary-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-primary-700 transition-colors">
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map(({ product: p }) => {
            if (!p) return null;
            const discount = p.compareAtPrice ? Math.round(((p.compareAtPrice - p.price) / p.compareAtPrice) * 100) : 0;
            return (
              <div key={p._id} className="group relative bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-all">
                {/* Image */}
                <Link to={`/products/${p._id}`} className="block aspect-[3/4] overflow-hidden bg-gray-100 dark:bg-gray-700">
                  <img src={p.images?.[0]?.url} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  {discount > 0 && <span className="absolute top-2.5 left-2.5 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">{discount}% OFF</span>}
                  {!p.stock && <div className="absolute inset-0 bg-black/30 flex items-center justify-center"><span className="bg-black/60 text-white text-xs px-3 py-1 rounded-full">Out of Stock</span></div>}
                </Link>

                {/* Remove */}
                <button onClick={() => remove.mutate(p._id)} className="absolute top-2.5 right-2.5 w-8 h-8 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center shadow-md text-red-400 hover:text-red-600 hover:scale-110 transition-all">
                  <FiTrash2 size={13} />
                </button>

                {/* Info */}
                <div className="p-3">
                  <Link to={`/products/${p._id}`}>
                    <p className="font-medium text-gray-900 dark:text-white text-sm line-clamp-2 leading-snug">{p.title}</p>
                  </Link>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="font-bold text-gray-900 dark:text-white">₹{p.price?.toLocaleString('en-IN')}</span>
                    {p.compareAtPrice && <span className="text-sm text-gray-400 line-through">₹{p.compareAtPrice?.toLocaleString('en-IN')}</span>}
                  </div>
                  <button
                    onClick={() => { dispatch(addToCart({ productId: p._id, quantity: 1 })); }}
                    disabled={!p.stock}
                    className="mt-3 w-full flex items-center justify-center gap-2 py-2 text-sm font-medium bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl hover:bg-gray-700 dark:hover:bg-gray-100 transition-colors disabled:opacity-40"
                  >
                    <FiShoppingCart size={14} /> Add to Cart
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
