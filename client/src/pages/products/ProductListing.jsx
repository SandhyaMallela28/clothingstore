import { useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { FiFilter, FiX, FiChevronDown } from 'react-icons/fi';
import api from '../../services/api';
import ProductGrid from '../../components/product/ProductGrid';
import Pagination from '../../components/ui/Pagination';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'popular', label: 'Most Popular' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
];

export default function ProductListing() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const page = parseInt(searchParams.get('page') || '1');
  const sort = searchParams.get('sort') || 'newest';
  const category = searchParams.get('category') || '';
  const brand = searchParams.get('brand') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const minRating = searchParams.get('minRating') || '';

  const { data, isLoading } = useQuery({
    queryKey: ['products', Object.fromEntries(searchParams)],
    queryFn: () => api.get(`/products?${searchParams.toString()}`).then((r) => r.data),
    keepPreviousData: true,
  });

  const { data: categories } = useQuery({
    queryKey: ['categories-list'],
    queryFn: () => api.get('/categories').then((r) => r.data.data),
    staleTime: 10 * 60 * 1000,
  });

  const { data: brands } = useQuery({
    queryKey: ['brands-list'],
    queryFn: () => api.get('/brands?limit=20').then((r) => r.data.data?.docs),
    staleTime: 10 * 60 * 1000,
  });

  function updateParam(key, value) {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(key, value); else params.delete(key);
    params.set('page', '1');
    setSearchParams(params);
  }

  const products = data?.data?.docs || [];
  const meta = data?.meta || {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white">All Products</h1>
          {meta.total && <p className="text-sm text-gray-500 mt-1">{meta.total} products found</p>}
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setFiltersOpen(!filtersOpen)} className="lg:hidden btn-outline flex items-center gap-2">
            <FiFilter size={16} /> Filters
          </button>
          <div className="relative">
            <select value={sort} onChange={(e) => updateParam('sort', e.target.value)}
              className="input-field py-1.5 pr-8 appearance-none">
              {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Filters sidebar */}
        <aside className={`${filtersOpen ? 'block' : 'hidden'} lg:block w-64 flex-shrink-0`}>
          <div className="card p-4 space-y-6">
            <div className="flex items-center justify-between lg:hidden">
              <h3 className="font-semibold">Filters</h3>
              <button onClick={() => setFiltersOpen(false)}><FiX /></button>
            </div>

            {/* Categories */}
            {categories?.length > 0 && (
              <div>
                <h4 className="font-semibold text-gray-900 dark:text-white mb-3 text-sm">Category</h4>
                <div className="space-y-2">
                  {categories.map((cat) => (
                    <label key={cat._id} className="flex items-center gap-2 cursor-pointer text-sm text-gray-600 dark:text-gray-400 hover:text-brand">
                      <input type="radio" name="category" value={cat._id} checked={category === cat._id}
                        onChange={() => updateParam('category', cat._id === category ? '' : cat._id)}
                        className="text-brand" />
                      {cat.name}
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Price Range */}
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-3 text-sm">Price Range</h4>
              <div className="flex gap-2">
                <input type="number" placeholder="Min" value={minPrice}
                  onChange={(e) => updateParam('minPrice', e.target.value)}
                  className="input-field text-sm py-1.5" />
                <input type="number" placeholder="Max" value={maxPrice}
                  onChange={(e) => updateParam('maxPrice', e.target.value)}
                  className="input-field text-sm py-1.5" />
              </div>
            </div>

            {/* Rating */}
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-3 text-sm">Min Rating</h4>
              <div className="space-y-1.5">
                {[4, 3, 2, 1].map((r) => (
                  <label key={r} className="flex items-center gap-2 cursor-pointer text-sm text-gray-600 dark:text-gray-400">
                    <input type="radio" name="rating" value={r} checked={minRating === String(r)}
                      onChange={() => updateParam('minRating', String(r) === minRating ? '' : String(r))}
                      className="text-brand" />
                    {r}+ Stars
                  </label>
                ))}
              </div>
            </div>

            {/* Availability */}
            <div>
              <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-700 dark:text-gray-300 font-medium">
                <input type="checkbox" checked={searchParams.get('inStock') === 'true'}
                  onChange={(e) => updateParam('inStock', e.target.checked ? 'true' : '')}
                  className="text-brand rounded" />
                In Stock Only
              </label>
            </div>

            <button onClick={() => setSearchParams(new URLSearchParams())} className="btn-outline w-full text-sm py-1.5">
              Clear All Filters
            </button>
          </div>
        </aside>

        {/* Products */}
        <div className="flex-1">
          <ProductGrid products={products} loading={isLoading} />
          {meta.totalPages > 1 && (
            <Pagination
              page={page}
              totalPages={meta.totalPages}
              onChange={(p) => updateParam('page', p)}
            />
          )}
        </div>
      </div>
    </div>
  );
}
