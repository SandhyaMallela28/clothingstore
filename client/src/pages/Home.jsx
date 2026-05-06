import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowRight, FiTruck, FiShield, FiRefreshCw, FiStar } from 'react-icons/fi';
import api from '../services/api';
import ProductGrid from '../components/product/ProductGrid';

export default function Home() {
  const { data: featured, isLoading: loadingFeatured } = useQuery({
    queryKey: ['featured-products'],
    queryFn: () => api.get('/products/featured?limit=8').then((r) => r.data.data),
    staleTime: 5 * 60 * 1000,
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.get('/categories').then((r) => r.data.data),
    staleTime: 10 * 60 * 1000,
  });

  const { data: newArrivals, isLoading: loadingNew } = useQuery({
    queryKey: ['new-arrivals'],
    queryFn: () => api.get('/products?sort=newest&limit=8').then((r) => r.data.data?.docs),
    staleTime: 5 * 60 * 1000,
  });

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-brand via-primary-700 to-primary-900 text-white overflow-hidden">
        <div className="absolute inset-0 bg-[url('/hero-pattern.svg')] opacity-10" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-2xl"
          >
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold leading-tight mb-6">
              Fashion & Jewellery<br />
              <span className="text-primary-200">Redefined</span>
            </h1>
            <p className="text-lg text-primary-200 mb-8 leading-relaxed">
              Discover thousands of unique pieces from India's top vendors. From ethnic wear to fine jewellery — curated just for you.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/products" className="bg-white text-brand font-semibold px-8 py-3 rounded-full hover:bg-primary-50 transition-colors flex items-center gap-2">
                Shop Now <FiArrowRight />
              </Link>
              <Link to="/register?role=vendor" className="border-2 border-white text-white font-semibold px-8 py-3 rounded-full hover:bg-white/10 transition-colors">
                Sell With Us
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Trust badges */}
      <section className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: FiTruck, title: 'Free Shipping', desc: 'On orders above ₹999' },
              { icon: FiShield, title: 'Secure Payments', desc: 'Razorpay & Stripe protected' },
              { icon: FiRefreshCw, title: 'Easy Returns', desc: '7-day return policy' },
              { icon: FiStar, title: 'Verified Vendors', desc: 'KYC-approved sellers' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-center gap-3 p-3">
                <div className="w-10 h-10 rounded-full bg-brand/10 flex items-center justify-center flex-shrink-0">
                  <Icon className="text-brand" size={20} />
                </div>
                <div>
                  <p className="font-semibold text-sm text-gray-900 dark:text-white">{title}</p>
                  <p className="text-xs text-gray-500">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      {categories?.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white">Shop by Category</h2>
            <Link to="/products" className="text-brand text-sm font-medium hover:underline flex items-center gap-1">
              View All <FiArrowRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-4">
            {categories.slice(0, 6).map((cat) => (
              <Link key={cat._id} to={`/category/${cat.slug}`}
                className="group flex flex-col items-center gap-2 p-4 rounded-xl bg-gray-50 dark:bg-gray-800 hover:bg-brand/5 dark:hover:bg-brand/10 border border-transparent hover:border-brand/20 transition-all">
                {cat.image ? (
                  <img src={cat.image} alt={cat.name} className="w-12 h-12 object-cover rounded-full" />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-brand/20 flex items-center justify-center text-brand font-bold text-xl">
                    {cat.name[0]}
                  </div>
                )}
                <span className="text-xs font-medium text-gray-700 dark:text-gray-300 group-hover:text-brand text-center">{cat.name}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white">Featured Products</h2>
          <Link to="/products?isFeatured=true" className="text-brand text-sm font-medium hover:underline flex items-center gap-1">
            View All <FiArrowRight size={14} />
          </Link>
        </div>
        <ProductGrid products={featured} loading={loadingFeatured} />
      </section>

      {/* New Arrivals */}
      <section className="bg-gray-50 dark:bg-gray-900 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white">New Arrivals</h2>
            <Link to="/products?sort=newest" className="text-brand text-sm font-medium hover:underline flex items-center gap-1">
              View All <FiArrowRight size={14} />
            </Link>
          </div>
          <ProductGrid products={newArrivals} loading={loadingNew} />
        </div>
      </section>

      {/* Vendor CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-gradient-to-r from-brand to-primary-800 rounded-2xl p-8 md:p-12 text-white text-center">
          <h2 className="text-3xl font-display font-bold mb-4">Grow Your Business With Us</h2>
          <p className="text-primary-200 text-lg mb-8 max-w-xl mx-auto">
            Join 10,000+ vendors selling on ClothingStore. Reach millions of customers across India.
          </p>
          <Link to="/register?role=vendor" className="bg-white text-brand font-semibold px-8 py-3 rounded-full hover:bg-primary-50 transition-colors inline-flex items-center gap-2">
            Start Selling Today <FiArrowRight />
          </Link>
        </div>
      </section>
    </div>
  );
}
