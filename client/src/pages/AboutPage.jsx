import { FiUsers, FiPackage, FiStar, FiGlobe, FiShield, FiTruck, FiRefreshCw, FiHeart } from 'react-icons/fi';
import { Link } from 'react-router-dom';

const STATS = [
  { icon: FiUsers,   value: '2M+',   label: 'Happy Customers' },
  { icon: FiPackage, value: '50K+',  label: 'Products Listed' },
  { icon: FiStar,    value: '4.8',   label: 'Average Rating' },
  { icon: FiGlobe,   value: '500+',  label: 'Vendors' },
];

const VALUES = [
  { icon: FiShield,    title: 'Trust & Quality',    desc: 'Every product is verified before listing. We partner with trusted vendors to ensure quality at every price point.' },
  { icon: FiTruck,     title: 'Fast Delivery',       desc: 'Free shipping on orders above ₹999. Express delivery available in 50+ cities across India.' },
  { icon: FiRefreshCw, title: 'Easy Returns',        desc: '30-day hassle-free returns on all orders. No questions asked, no paperwork.' },
  { icon: FiHeart,     title: 'Customer First',      desc: 'Our support team is available 7 days a week to ensure your shopping experience is perfect.' },
];

const TEAM = [
  { name: 'Arjun Mehta',   role: 'Co-Founder & CEO',      initials: 'AM', color: 'from-blue-400 to-blue-600' },
  { name: 'Priya Sharma',  role: 'Co-Founder & CMO',      initials: 'PS', color: 'from-pink-400 to-rose-600' },
  { name: 'Rahul Verma',   role: 'Head of Technology',    initials: 'RV', color: 'from-purple-400 to-purple-600' },
  { name: 'Sneha Patel',   role: 'Head of Operations',    initials: 'SP', color: 'from-green-400 to-green-600' },
];

export default function AboutPage() {
  return (
    <div>
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-primary-700 via-primary-800 to-purple-900 text-white py-20 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-black/20" />
        <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-white/5" />
        <div className="absolute -bottom-16 -left-16 w-64 h-64 rounded-full bg-white/5" />
        <div className="relative max-w-4xl mx-auto text-center space-y-6">
          <span className="inline-block bg-white/20 px-4 py-1.5 rounded-full text-sm font-medium">Our Story</span>
          <h1 className="text-4xl sm:text-5xl font-display font-black leading-tight">
            Dressing India, <br />One Style at a Time
          </h1>
          <p className="text-white/80 text-lg max-w-2xl mx-auto leading-relaxed">
            ClothingStore was born from a simple idea — everyone deserves access to great fashion at fair prices. We connect India's best clothing vendors with millions of shoppers nationwide.
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="max-w-5xl mx-auto px-4 py-16">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
          {STATS.map(({ icon: Icon, value, label }) => (
            <div key={label} className="text-center">
              <div className="w-14 h-14 bg-primary-50 dark:bg-primary-900/20 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <Icon size={24} className="text-primary-600" />
              </div>
              <p className="text-3xl font-display font-black text-gray-900 dark:text-white">{value}</p>
              <p className="text-sm text-gray-500 mt-1">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Mission */}
      <section className="bg-gray-50 dark:bg-gray-900 py-16 px-4">
        <div className="max-w-4xl mx-auto text-center space-y-5">
          <h2 className="text-3xl font-display font-bold text-gray-900 dark:text-white">Our Mission</h2>
          <p className="text-gray-600 dark:text-gray-400 text-lg leading-relaxed max-w-3xl mx-auto">
            To make fashion accessible, sustainable, and empowering for every Indian. We believe that great style shouldn't come with a steep price tag — and that every vendor, from home tailors to established brands, deserves a platform to grow.
          </p>
        </div>
      </section>

      {/* Values */}
      <section className="max-w-5xl mx-auto px-4 py-16 space-y-10">
        <h2 className="text-3xl font-display font-bold text-gray-900 dark:text-white text-center">Why Choose Us</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {VALUES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-start gap-4 p-6 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-primary-50 dark:bg-primary-900/20 rounded-xl flex items-center justify-center flex-shrink-0">
                <Icon size={22} className="text-primary-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-1">{title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Team */}
      <section className="bg-gray-50 dark:bg-gray-900 py-16 px-4">
        <div className="max-w-4xl mx-auto space-y-10">
          <h2 className="text-3xl font-display font-bold text-gray-900 dark:text-white text-center">Meet the Team</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
            {TEAM.map(({ name, role, initials, color }) => (
              <div key={name} className="text-center">
                <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center mx-auto mb-3 text-white text-xl font-bold shadow-lg`}>
                  {initials}
                </div>
                <p className="font-semibold text-gray-900 dark:text-white text-sm">{name}</p>
                <p className="text-xs text-gray-500 mt-0.5">{role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-3xl mx-auto px-4 py-16 text-center space-y-5">
        <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white">Ready to explore?</h2>
        <p className="text-gray-500 text-sm">Join millions of happy shoppers and discover your next favourite outfit.</p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/products" className="inline-flex items-center justify-center gap-2 bg-primary-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-primary-700 transition-colors">Shop Now</Link>
          <Link to="/contact" className="inline-flex items-center justify-center gap-2 border border-gray-300 dark:border-gray-600 px-8 py-3 rounded-xl font-semibold hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-gray-700 dark:text-gray-300">Contact Us</Link>
        </div>
      </section>
    </div>
  );
}
