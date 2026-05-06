import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiHeart, FiShoppingCart, FiStar, FiTruck, FiShield,
  FiRefreshCw, FiShare2, FiMinus, FiPlus, FiChevronRight,
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { addToCart } from '../../store/slices/cartSlice';
import dayjs from 'dayjs';

export default function ProductDetail() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [activeImg, setActiveImg] = useState(0);
  const [selectedAttrs, setSelectedAttrs] = useState({});
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState('description');

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', id],
    queryFn: () => api.get(`/products/${id}`).then((r) => r.data.data),
  });

  const { data: reviewData } = useQuery({
    queryKey: ['product-reviews', id],
    queryFn: () => api.get(`/products/${id}/reviews`).then((r) => r.data.data),
    enabled: !!id,
  });

  const { data: relatedData } = useQuery({
    queryKey: ['related', id],
    queryFn: () => api.get(`/products/${id}/related`).then((r) => r.data.data),
    enabled: !!id,
  });

  const toggleWishlist = useMutation({
    mutationFn: () => api.post('/wishlist/toggle', { productId: id }),
    onSuccess: (r) => {
      qc.invalidateQueries(['product', id]);
      toast.success(r.data.data.inWishlist ? 'Added to wishlist' : 'Removed');
    },
  });

  if (isLoading) return (
    <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 lg:grid-cols-2 gap-10">
      <div className="skeleton aspect-square rounded-2xl" />
      <div className="space-y-4">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-8 rounded-xl" />)}</div>
    </div>
  );

  if (!product) return <div className="text-center py-20 text-gray-500">Product not found</div>;

  const attrKeys = [...new Set((product.variants || []).flatMap((v) => Object.keys(v.attributes || {})))];
  const selectedVariant = product.variants?.find((v) =>
    attrKeys.every((k) => !selectedAttrs[k] || v.attributes?.[k] === selectedAttrs[k])
  ) || product.variants?.[0];

  const price = selectedVariant?.price || product.price;
  const comparePrice = selectedVariant?.compareAtPrice || product.compareAtPrice;
  const stock = selectedVariant ? selectedVariant.stock : product.stock;
  const discount = comparePrice ? Math.round(((comparePrice - price) / comparePrice) * 100) : 0;
  const images = product.images || [];
  const reviews = reviewData?.reviews || [];

  const handleAddToCart = () => {
    dispatch(addToCart({ productId: id, variantId: selectedVariant?._id, quantity: qty }));
  };

  const handleBuyNow = () => {
    dispatch(addToCart({ productId: id, variantId: selectedVariant?._id, quantity: qty }));
    navigate('/checkout');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-16">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-gray-500">
        <Link to="/" className="hover:text-gray-900 dark:hover:text-white">Home</Link>
        <FiChevronRight size={13} />
        <Link to="/products" className="hover:text-gray-900 dark:hover:text-white">Products</Link>
        {product.category && <><FiChevronRight size={13} /><Link to={`/categories/${product.category.slug}`} className="hover:text-gray-900 dark:hover:text-white">{product.category.name}</Link></>}
        <FiChevronRight size={13} />
        <span className="text-gray-900 dark:text-white truncate">{product.title}</span>
      </nav>

      {/* Main product section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
        {/* Gallery */}
        <div className="space-y-4">
          <div className="relative aspect-square rounded-2xl overflow-hidden bg-gray-100 dark:bg-gray-800">
            <AnimatePresence mode="wait">
              <motion.img
                key={activeImg}
                src={images[activeImg]?.url || 'https://placehold.co/600x600?text=No+Image'}
                alt={product.title}
                className="w-full h-full object-cover"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
              />
            </AnimatePresence>
            {discount > 0 && <span className="absolute top-4 left-4 bg-red-500 text-white text-sm font-bold px-3 py-1 rounded-full">{discount}% OFF</span>}
            {stock === 0 && <div className="absolute inset-0 bg-black/50 flex items-center justify-center"><span className="text-white font-bold text-xl">Out of Stock</span></div>}
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {images.map((img, i) => (
                <button key={i} onClick={() => setActiveImg(i)}
                  className={`flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition-all ${activeImg === i ? 'border-primary-500' : 'border-transparent opacity-70 hover:opacity-100'}`}>
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="space-y-5">
          {product.brand && <p className="text-xs font-bold text-primary-600 uppercase tracking-widest">{product.brand}</p>}
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-gray-900 dark:text-white">{product.title}</h1>
          <div className="flex items-center gap-2">
            <div className="flex gap-0.5">{Array.from({ length: 5 }).map((_, i) => <FiStar key={i} size={14} className={i < Math.round(product.ratings?.average || 0) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'} />)}</div>
            <span className="text-sm text-gray-500">{(product.ratings?.average || 0).toFixed(1)} · {product.ratings?.count || 0} reviews</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-3xl font-bold text-gray-900 dark:text-white">₹{price?.toLocaleString('en-IN')}</span>
            {comparePrice && <><span className="text-xl text-gray-400 line-through">₹{comparePrice?.toLocaleString('en-IN')}</span><span className="bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400 text-sm font-semibold px-2 py-0.5 rounded-lg">{discount}% OFF</span></>}
          </div>
          {comparePrice && <p className="text-sm text-green-600 font-medium">You save ₹{(comparePrice - price).toLocaleString('en-IN')}!</p>}

          {/* Variant selectors */}
          {attrKeys.map((key) => {
            const vals = [...new Set(product.variants.map((v) => v.attributes?.[key]).filter(Boolean))];
            const isColor = key.toLowerCase() === 'color';
            return (
              <div key={key}>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 capitalize">{key}{selectedAttrs[key] ? `: ${selectedAttrs[key]}` : ''}</p>
                <div className="flex flex-wrap gap-2">
                  {vals.map((val) => {
                    const sel = selectedAttrs[key] === val;
                    return isColor ? (
                      <button key={val} onClick={() => setSelectedAttrs((a) => ({ ...a, [key]: val }))} title={val}
                        className={`w-9 h-9 rounded-full border-4 transition-all ${sel ? 'border-primary-500 scale-110' : 'border-transparent hover:border-gray-300'}`}
                        style={{ backgroundColor: val.toLowerCase() }} />
                    ) : (
                      <button key={val} onClick={() => setSelectedAttrs((a) => ({ ...a, [key]: val }))}
                        className={`px-3.5 py-2 text-sm rounded-xl border-2 font-medium transition-all ${sel ? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400' : 'border-gray-200 dark:border-gray-600 hover:border-gray-400'}`}>
                        {val}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {/* Quantity */}
          <div>
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Quantity</p>
            <div className="flex items-center gap-4">
              <div className="flex items-center border border-gray-300 dark:border-gray-600 rounded-xl overflow-hidden">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="px-3.5 py-2.5 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"><FiMinus size={14} /></button>
                <span className="px-5 py-2 font-semibold min-w-[3rem] text-center">{qty}</span>
                <button onClick={() => setQty((q) => Math.min(stock || 99, q + 1))} disabled={qty >= (stock || 99)} className="px-3.5 py-2.5 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-40"><FiPlus size={14} /></button>
              </div>
              <span className={`text-sm font-medium ${stock === 0 ? 'text-red-500' : stock <= 10 ? 'text-orange-500' : 'text-green-600'}`}>
                {stock === 0 ? 'Out of Stock' : stock <= 10 ? `Only ${stock} left!` : 'In Stock'}
              </span>
            </div>
          </div>

          {/* CTAs */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <button onClick={handleAddToCart} disabled={!stock} className="flex items-center justify-center gap-2 py-3.5 rounded-xl border-2 border-gray-900 dark:border-white text-gray-900 dark:text-white font-semibold hover:bg-gray-900 hover:text-white dark:hover:bg-white dark:hover:text-gray-900 transition-all disabled:opacity-40">
              <FiShoppingCart size={18} /> Add to Cart
            </button>
            <button onClick={handleBuyNow} disabled={!stock} className="flex items-center justify-center gap-2 py-3.5 rounded-xl bg-primary-600 text-white font-semibold hover:bg-primary-700 transition-colors disabled:opacity-40">
              Buy Now
            </button>
          </div>
          <div className="flex gap-2">
            <button onClick={() => toggleWishlist.mutate()} className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-sm font-medium transition-all ${product.inWishlist ? 'text-red-500 border-red-200 bg-red-50 dark:bg-red-900/10' : 'text-gray-600 dark:text-gray-400 hover:border-red-200 hover:text-red-500'}`}>
              <FiHeart size={15} className={product.inWishlist ? 'fill-red-500' : ''} /> {product.inWishlist ? 'Wishlisted' : 'Add to Wishlist'}
            </button>
            <button onClick={() => { navigator.share?.({ title: product.title, url: window.location.href }); }} className="px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-500 hover:text-gray-700 transition-colors">
              <FiShare2 size={15} />
            </button>
          </div>

          {/* Trust */}
          <div className="grid grid-cols-3 gap-2 pt-1">
            {[{ icon: FiTruck, t: 'Free Delivery', s: 'Above ₹499' }, { icon: FiShield, t: 'Secure Pay', s: 'Razorpay/Stripe' }, { icon: FiRefreshCw, t: 'Easy Returns', s: '7-day policy' }].map(({ icon: Icon, t, s }) => (
              <div key={t} className="text-center p-3 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
                <Icon size={16} className="mx-auto text-primary-600 mb-1.5" />
                <p className="text-xs font-semibold text-gray-800 dark:text-gray-200">{t}</p>
                <p className="text-xs text-gray-400">{s}</p>
              </div>
            ))}
          </div>

          {product.vendor && (
            <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
              <div className="w-10 h-10 rounded-lg bg-primary-100 dark:bg-primary-900/20 flex items-center justify-center text-primary-600 font-bold text-sm">{product.vendor.storeName?.[0]}</div>
              <div>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">Sold by {product.vendor.storeName}</p>
                <div className="flex items-center gap-1 mt-0.5">{Array.from({ length: 5 }).map((_, i) => <FiStar key={i} size={10} className={i < Math.round(product.vendor.rating || 4) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'} />)}</div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div>
        <div className="flex border-b border-gray-200 dark:border-gray-700 gap-1 mb-8">
          {['description', 'specs', 'reviews'].map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`px-5 py-3 text-sm font-medium capitalize transition-colors border-b-2 -mb-px ${tab === t ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'}`}>
              {t}{t === 'reviews' && ` (${reviews.length})`}
            </button>
          ))}
        </div>
        {tab === 'description' && (
          <div className="prose dark:prose-invert max-w-none text-gray-600 dark:text-gray-400 leading-relaxed whitespace-pre-wrap">{product.description || 'No description provided.'}</div>
        )}
        {tab === 'specs' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {product.attributes && Object.entries(product.attributes).map(([k, v]) => (
              <div key={k} className="flex justify-between py-3 px-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl text-sm">
                <span className="text-gray-500 capitalize">{k}</span>
                <span className="font-medium text-gray-900 dark:text-white">{Array.isArray(v) ? v.join(', ') : String(v)}</span>
              </div>
            ))}
            {[['SKU', product.sku], ['Type', product.type], ['Category', product.category?.name], ['Brand', product.brand]].filter(([, v]) => v).map(([k, v]) => (
              <div key={k} className="flex justify-between py-3 px-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl text-sm">
                <span className="text-gray-500">{k}</span>
                <span className="font-medium text-gray-900 dark:text-white">{v}</span>
              </div>
            ))}
          </div>
        )}
        {tab === 'reviews' && (
          <div className="space-y-4">
            {reviews.length === 0 ? <div className="text-center py-12 text-gray-400"><FiStar size={36} className="mx-auto mb-3 opacity-30" /><p>No reviews yet</p></div> :
              reviews.map((r) => (
                <div key={r._id} className="p-5 bg-gray-50 dark:bg-gray-800/50 rounded-2xl">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-primary-100 dark:bg-primary-900/20 flex items-center justify-center text-primary-600 font-semibold text-sm">{r.user?.firstName?.[0]}</div>
                      <div>
                        <p className="font-medium text-sm text-gray-900 dark:text-white">{r.user?.firstName} {r.user?.lastName}</p>
                        <div className="flex gap-0.5">{Array.from({ length: 5 }).map((_, i) => <FiStar key={i} size={11} className={i < r.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'} />)}</div>
                      </div>
                    </div>
                    <span className="text-xs text-gray-400">{dayjs(r.createdAt).format('DD MMM YYYY')}</span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{r.comment}</p>
                </div>
              ))}
          </div>
        )}
      </div>

      {/* Related */}
      {relatedData?.products?.length > 0 && (
        <div>
          <h2 className="text-xl font-display font-bold text-gray-900 dark:text-white mb-6">You May Also Like</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {relatedData.products.slice(0, 4).map((p) => (
              <Link key={p._id} to={`/products/${p._id}`} className="group">
                <div className="aspect-[3/4] rounded-2xl overflow-hidden bg-gray-100 dark:bg-gray-800 mb-3">
                  <img src={p.images?.[0]?.url} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <p className="font-medium text-sm line-clamp-2 text-gray-900 dark:text-white">{p.title}</p>
                <p className="text-primary-600 font-bold text-sm mt-1">₹{p.price?.toLocaleString('en-IN')}</p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
