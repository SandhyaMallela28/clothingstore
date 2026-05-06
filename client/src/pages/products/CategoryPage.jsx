import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { FiChevronRight, FiStar, FiShoppingCart, FiSlidersHorizontal } from 'react-icons/fi';
import { useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { addToCart } from '../../store/slices/cartSlice';

const SORT_OPTIONS = [
  { value: 'newest',     label: 'Newest' },
  { value: 'popular',   label: 'Most Popular' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating',    label: 'Top Rated' },
];

export default function CategoryPage() {
  const { slug }    = useParams();
  const dispatch    = useDispatch();
  const [sort, setSort]   = useState('newest');
  const [page, setPage]   = useState(1);
  const [minP, setMinP]   = useState('');
  const [maxP, setMaxP]   = useState('');

  const { data: category } = useQuery({
    queryKey: ['category', slug],
    queryFn: () => api.get(`/categories/${slug}`).then((r) => r.data.data),
  });

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['category-products', slug, sort, minP, maxP, page],
    queryFn: () => api.get(`/products`, {
      params: { category: slug, sort, minPrice: minP || undefined, maxPrice: maxP || undefined, page, limit: 16 },
    }).then((r) => r.data.data),
    keepPreviousData: true,
  });

  const products = data?.docs || data?.products || [];
  const total    = data?.totalDocs || data?.total || 0;
  const pages    = data?.totalPages || data?.pages || 1;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-500">
        <Link to="/" className="hover:text-primary-600 transition-colors">Home</Link>
        <FiChevronRight size={14} />
        <Link to="/products" className="hover:text-primary-600 transition-colors">Products</Link>
        <FiChevronRight size={14} />
        <span className="text-gray-900 dark:text-white font-medium capitalize">{category?.name || slug}</span>
      </nav>

      {/* Category header */}
      {category?.banner ? (
        <div className="relative rounded-2xl overflow-hidden h-40 sm:h-56">
          <img src={category.banner} alt={category.name} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent flex items-center px-8">
            <div className="text-white">
              <h1 className="text-3xl font-display font-bold">{category.name}</h1>
              {category.description && <p className="text-white/80 text-sm mt-1">{category.description}</p>}
            </div>
          </div>
        </div>
      ) : (
        <div>
          <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white capitalize">{category?.name || slug}</h1>
          {category?.description && <p className="text-gray-500 text-sm mt-1">{category.description}</p>}
        </div>
      )}

      {/* Filters bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-sm text-gray-500">{isLoading ? '...' : `${total} products`}</p>
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-gray-500 whitespace-nowrap">Price ₹</span>
            <input type="number" placeholder="Min" value={minP} onChange={(e) => { setMinP(e.target.value); setPage(1); }} className="w-16 px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:outline-none focus:ring-1 focus:ring-primary-500" />
            <span className="text-gray-400">–</span>
            <input type="number" placeholder="Max" value={maxP} onChange={(e) => { setMaxP(e.target.value); setPage(1); }} className="w-16 px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:outline-none focus:ring-1 focus:ring-primary-500" />
          </div>
          <select
            value={sort}
            onChange={(e) => { setSort(e.target.value); setPage(1); }}
            className="px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
      </div>

      {/* Products grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton aspect-[3/4] rounded-2xl" />)}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20">
          <FiSlidersHorizontal size={36} className="text-gray-300 mx-auto mb-4" />
          <h3 className="font-semibold text-gray-900 dark:text-white mb-2">No products found</h3>
          <p className="text-gray-500 text-sm mb-6">Try adjusting your filters</p>
          <button onClick={() => { setMinP(''); setMaxP(''); setSort('newest'); setPage(1); }} className="text-sm text-primary-600 hover:underline">Clear filters</button>
        </div>
      ) : (
        <div className={`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 transition-opacity ${isFetching ? 'opacity-60' : ''}`}>
          {products.map((p) => {
            const discount = p.compareAtPrice ? Math.round(((p.compareAtPrice - p.price) / p.compareAtPrice) * 100) : 0;
            return (
              <div key={p._id} className="group bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-all">
                <Link to={`/products/${p._id}`} className="block aspect-[3/4] overflow-hidden bg-gray-100 dark:bg-gray-700 relative">
                  <img src={p.images?.[0]?.url} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  {discount > 0 && <span className="absolute top-2.5 left-2.5 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">{discount}% OFF</span>}
                  {!p.stock && <div className="absolute inset-0 bg-black/30 flex items-center justify-center"><span className="bg-black/60 text-white text-xs px-3 py-1 rounded-full">Out of Stock</span></div>}
                </Link>
                <div className="p-3">
                  <Link to={`/products/${p._id}`}>
                    <p className="font-medium text-gray-900 dark:text-white text-sm line-clamp-2 leading-snug">{p.title}</p>
                  </Link>
                  {p.avgRating > 0 && (
                    <div className="flex items-center gap-1 mt-1">
                      <FiStar size={11} className="text-yellow-400 fill-yellow-400" />
                      <span className="text-xs text-gray-500">{p.avgRating.toFixed(1)}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="font-bold text-gray-900 dark:text-white text-sm">₹{p.price?.toLocaleString('en-IN')}</span>
                    {p.compareAtPrice && <span className="text-xs text-gray-400 line-through">₹{p.compareAtPrice?.toLocaleString('en-IN')}</span>}
                  </div>
                  <button
                    onClick={(e) => { e.preventDefault(); dispatch(addToCart({ productId: p._id, quantity: 1 })); toast.success('Added to cart'); }}
                    disabled={!p.stock}
                    className="mt-2.5 w-full flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl hover:bg-gray-700 dark:hover:bg-gray-100 disabled:opacity-40 transition-colors"
                  >
                    <FiShoppingCart size={12} /> Add to Cart
                  </button>
                </div>
              </div>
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
