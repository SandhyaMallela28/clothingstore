import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { FiSearch, FiX, FiFilter, FiStar } from 'react-icons/fi';
import api from '../services/api';
import { useDispatch } from 'react-redux';
import { addToCart } from '../store/slices/cartSlice';
import toast from 'react-hot-toast';

export default function SearchPage() {
  const [params, setParams] = useSearchParams();
  const dispatch             = useDispatch();
  const query                = params.get('q') || '';
  const [input, setInput]    = useState(query);
  const [sort, setSort]      = useState('relevance');
  const [minPrice, setMin]   = useState('');
  const [maxPrice, setMax]   = useState('');
  const [page, setPage]      = useState(1);

  useEffect(() => { setInput(query); setPage(1); }, [query]);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['search', query, sort, minPrice, maxPrice, page],
    queryFn: () => api.get('/products/search', {
      params: { q: query, sort, minPrice: minPrice || undefined, maxPrice: maxPrice || undefined, page, limit: 12 },
    }).then((r) => r.data.data),
    enabled: query.length >= 2,
    keepPreviousData: true,
  });

  const products = data?.docs || data?.products || [];
  const total    = data?.totalDocs || data?.total || 0;
  const pages    = data?.totalPages || data?.pages || 1;

  const doSearch = () => {
    if (input.trim()) { setParams({ q: input.trim() }); setPage(1); }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Search bar */}
      <div className="max-w-2xl mx-auto">
        <div className="relative">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            className="w-full pl-12 pr-12 py-4 text-base border-2 border-gray-200 dark:border-gray-700 rounded-2xl bg-white dark:bg-gray-800 focus:outline-none focus:border-primary-500 transition-colors"
            placeholder="Search for clothes, brands, categories..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && doSearch()}
          />
          {input && (
            <button onClick={() => { setInput(''); setParams({}); }} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
              <FiX size={18} />
            </button>
          )}
        </div>
        <button
          onClick={doSearch}
          className="mt-3 w-full py-3 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 transition-colors sm:hidden"
        >
          Search
        </button>
      </div>

      {query ? (
        <>
          {/* Results header + filters */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display font-bold text-lg text-gray-900 dark:text-white">
                {isLoading ? 'Searching...' : `${total} results for "${query}"`}
              </h2>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500">Min ₹</span>
                <input type="number" placeholder="0" value={minPrice} onChange={(e) => { setMin(e.target.value); setPage(1); }} className="w-20 px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:outline-none focus:ring-1 focus:ring-primary-500" />
                <span className="text-sm text-gray-500">Max ₹</span>
                <input type="number" placeholder="∞" value={maxPrice} onChange={(e) => { setMax(e.target.value); setPage(1); }} className="w-20 px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:outline-none focus:ring-1 focus:ring-primary-500" />
              </div>
              <select
                value={sort}
                onChange={(e) => { setSort(e.target.value); setPage(1); }}
                className="px-3 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:outline-none focus:ring-1 focus:ring-primary-500"
              >
                <option value="relevance">Relevance</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="newest">Newest</option>
                <option value="popular">Most Popular</option>
              </select>
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton aspect-[3/4] rounded-2xl" />)}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                <FiSearch size={32} className="text-gray-300" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">No results found</h3>
              <p className="text-gray-500 text-sm mb-6">Try different keywords or browse our categories</p>
              <Link to="/products" className="inline-flex items-center gap-2 bg-primary-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-primary-700 transition-colors">Browse All Products</Link>
            </div>
          ) : (
            <>
              <div className={`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 transition-opacity ${isFetching ? 'opacity-60' : 'opacity-100'}`}>
                {products.map((p) => {
                  const discount = p.compareAtPrice ? Math.round(((p.compareAtPrice - p.price) / p.compareAtPrice) * 100) : 0;
                  return (
                    <div key={p._id} className="group bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-all">
                      <Link to={`/products/${p._id}`} className="block aspect-[3/4] overflow-hidden bg-gray-100 dark:bg-gray-700 relative">
                        <img src={p.images?.[0]?.url} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        {discount > 0 && <span className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">{discount}% OFF</span>}
                      </Link>
                      <div className="p-3">
                        <Link to={`/products/${p._id}`}>
                          <p className="font-medium text-gray-900 dark:text-white text-sm line-clamp-2 leading-snug">{p.title}</p>
                        </Link>
                        {p.avgRating > 0 && (
                          <div className="flex items-center gap-1 mt-1">
                            <FiStar size={11} className="text-yellow-400 fill-yellow-400" />
                            <span className="text-xs text-gray-500">{p.avgRating.toFixed(1)} ({p.reviewCount || 0})</span>
                          </div>
                        )}
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className="font-bold text-gray-900 dark:text-white text-sm">₹{p.price?.toLocaleString('en-IN')}</span>
                          {p.compareAtPrice && <span className="text-xs text-gray-400 line-through">₹{p.compareAtPrice?.toLocaleString('en-IN')}</span>}
                        </div>
                        <button
                          onClick={() => { dispatch(addToCart({ productId: p._id, quantity: 1 })); toast.success('Added to cart'); }}
                          disabled={!p.stock}
                          className="mt-2.5 w-full py-1.5 text-xs font-semibold bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-lg hover:bg-gray-700 dark:hover:bg-gray-100 disabled:opacity-40 transition-colors"
                        >
                          {p.stock ? 'Add to Cart' : 'Out of Stock'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {pages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-4">
                  <button onClick={() => setPage((p) => p - 1)} disabled={page === 1} className="px-4 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-40 transition-colors">Prev</button>
                  <span className="text-sm text-gray-500">Page {page} of {pages}</span>
                  <button onClick={() => setPage((p) => p + 1)} disabled={page === pages} className="px-4 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-40 transition-colors">Next</button>
                </div>
              )}
            </>
          )}
        </>
      ) : (
        <div className="text-center py-16">
          <p className="text-gray-400 text-sm">Start typing to search for products</p>
          <div className="mt-8">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">Popular searches</p>
            <div className="flex flex-wrap justify-center gap-2">
              {['T-Shirts', 'Jeans', 'Kurta', 'Saree', 'Shoes', 'Jackets', 'Dress', 'Shorts'].map((term) => (
                <button key={term} onClick={() => { setInput(term); setParams({ q: term }); }} className="px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-full text-sm hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:text-primary-600 transition-colors">
                  {term}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
