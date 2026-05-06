import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiHeart, FiShoppingCart, FiStar } from 'react-icons/fi';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart } from '../../store/slices/cartSlice';
import { addToWishlistLocal, removeFromWishlistLocal } from '../../store/slices/wishlistSlice';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function ProductCard({ product }) {
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((s) => s.auth);
  const { ids: wishlistIds } = useSelector((s) => s.wishlist);
  const isWishlisted = wishlistIds.includes(product._id);

  const discount = product.compareAtPrice && product.compareAtPrice > product.price
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : 0;

  async function handleAddToCart(e) {
    e.preventDefault();
    if (!isAuthenticated) { toast.error('Please login to add items to cart'); return; }
    await dispatch(addToCart({ productId: product._id, quantity: 1 }));
    toast.success('Added to cart!');
  }

  async function handleToggleWishlist(e) {
    e.preventDefault();
    if (!isAuthenticated) { toast.error('Please login to wishlist products'); return; }
    try {
      if (isWishlisted) {
        await api.delete(`/wishlist/items/${product._id}`);
        dispatch(removeFromWishlistLocal(product._id));
        toast.success('Removed from wishlist');
      } else {
        await api.post(`/wishlist/items/${product._id}`);
        dispatch(addToWishlistLocal(product._id));
        toast.success('Added to wishlist!');
      }
    } catch { toast.error('Failed to update wishlist'); }
  }

  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="card group overflow-hidden hover:shadow-md transition-shadow"
    >
      <Link to={`/products/${product.slug}`}>
        <div className="relative aspect-[3/4] overflow-hidden bg-gray-100 dark:bg-gray-800">
          <img
            src={product.images?.[0]?.url || '/placeholder-product.jpg'}
            alt={product.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
          {discount > 0 && (
            <span className="absolute top-2 left-2 bg-red-500 text-white text-xs font-medium px-1.5 py-0.5 rounded">
              -{discount}%
            </span>
          )}
          {product.stock === 0 && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <span className="bg-white text-gray-800 text-xs font-medium px-2 py-1 rounded">Out of Stock</span>
            </div>
          )}

          {/* Actions overlay */}
          <div className="absolute top-2 right-2 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button onClick={handleToggleWishlist}
              className={`p-2 rounded-full shadow-md transition-colors ${isWishlisted ? 'bg-red-500 text-white' : 'bg-white text-gray-600 hover:bg-red-50 hover:text-red-500'}`}>
              <FiHeart size={14} fill={isWishlisted ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>

        <div className="p-3">
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">{product.vendor?.storeName}</p>
          <h3 className="font-medium text-gray-900 dark:text-white text-sm line-clamp-2 mb-2 group-hover:text-brand transition-colors">
            {product.title}
          </h3>

          {/* Rating */}
          {product.ratings?.count > 0 && (
            <div className="flex items-center gap-1 mb-2">
              <FiStar size={12} className="text-yellow-400 fill-current" />
              <span className="text-xs text-gray-600 dark:text-gray-400">{product.ratings.average} ({product.ratings.count})</span>
            </div>
          )}

          <div className="flex items-center justify-between mt-auto">
            <div>
              <span className="font-semibold text-gray-900 dark:text-white">
                ₹{product.price.toLocaleString('en-IN')}
              </span>
              {product.compareAtPrice > product.price && (
                <span className="text-xs text-gray-400 line-through ml-1">
                  ₹{product.compareAtPrice.toLocaleString('en-IN')}
                </span>
              )}
            </div>
            {product.stock > 0 && (
              <button onClick={handleAddToCart}
                className="p-1.5 rounded-lg bg-brand text-white hover:bg-brand-dark transition-colors">
                <FiShoppingCart size={14} />
              </button>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
