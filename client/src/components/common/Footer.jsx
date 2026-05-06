import { Link } from 'react-router-dom';
import { FiInstagram, FiFacebook, FiTwitter, FiMail, FiPhone } from 'react-icons/fi';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <h3 className="text-white font-display font-bold text-lg mb-4">ClothingStore</h3>
            <p className="text-sm leading-relaxed mb-4">
              India's premier multi-vendor marketplace for clothing and jewellery. Shop from thousands of verified vendors.
            </p>
            <div className="flex gap-3">
              {[[FiInstagram, '#'], [FiFacebook, '#'], [FiTwitter, '#']].map(([Icon, href], i) => (
                <a key={i} href={href} className="p-2 bg-gray-800 rounded-lg hover:bg-brand hover:text-white transition-colors">
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              {[['/', 'Home'], ['/products', 'Products'], ['/blogs', 'Blogs'], ['/about', 'About Us'], ['/contact', 'Contact']].map(([to, label]) => (
                <li key={to}><Link to={to} className="hover:text-white transition-colors">{label}</Link></li>
              ))}
            </ul>
          </div>

          {/* Customer */}
          <div>
            <h4 className="text-white font-semibold mb-4">Customer</h4>
            <ul className="space-y-2 text-sm">
              {[['/orders', 'My Orders'], ['/profile', 'My Account'], ['/wishlist', 'Wishlist'], ['/wallet', 'Wallet'], ['/contact', 'Support']].map(([to, label]) => (
                <li key={to}><Link to={to} className="hover:text-white transition-colors">{label}</Link></li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-semibold mb-4">Contact</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2"><FiMail size={14} /><a href="mailto:support@clothingstore.com" className="hover:text-white">support@clothingstore.com</a></li>
              <li className="flex items-center gap-2"><FiPhone size={14} /><span>+91 1800-123-4567</span></li>
            </ul>
            <div className="mt-6">
              <h5 className="text-white text-sm font-medium mb-2">Sell on ClothingStore</h5>
              <Link to="/register?role=vendor" className="btn-primary text-xs py-2 px-3">Become a Vendor</Link>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs">
          <p>© 2025 ClothingStore. All rights reserved.</p>
          <div className="flex gap-4">
            <Link to="/privacy" className="hover:text-white">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-white">Terms of Service</Link>
            <Link to="/refund" className="hover:text-white">Refund Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
