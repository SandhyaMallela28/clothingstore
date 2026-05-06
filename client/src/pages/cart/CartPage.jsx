import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { FiShoppingCart, FiTrash2, FiPlus, FiMinus, FiArrowRight, FiTag, FiX } from 'react-icons/fi';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { fetchCart, removeFromCart, updateCartItem, clearCart } from '../../store/slices/cartSlice';

export default function CartPage() {
  const dispatch   = useDispatch();
  const navigate   = useNavigate();
  const { items, loading } = useSelector((s) => s.cart);
  const [coupon, setCoupon]   = useState('');
  const [applied, setApplied] = useState(null);

  useEffect(() => { dispatch(fetchCart()); }, [dispatch]);

  const applyCoupon = useMutation({
    mutationFn: (code) => api.post('/coupons/validate', { code, cartTotal: subtotal }),
    onSuccess: (r) => { setApplied(r.data.data); toast.success('Coupon applied!'); },
    onError: (err) => toast.error(err?.response?.data?.message || 'Invalid coupon'),
  });

  const subtotal = items.reduce((sum, i) => sum + (i.product?.price || 0) * i.quantity, 0);
  const discount = applied
    ? (applied.type === 'percentage' ? Math.round(subtotal * applied.value / 100) : applied.value)
    : 0;
  const shipping = subtotal > 0 && subtotal < 999 ? 49 : 0;
  const total    = subtotal - discount + shipping;

  if (!loading && items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 text-center">
        <div className="w-28 h-28 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6">
          <FiShoppingCart size={44} className="text-gray-300" />
        </div>
        <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white mb-2">Your cart is empty</h2>
        <p className="text-gray-500 text-sm mb-8">Looks like you haven't added anything yet</p>
        <Link to="/products" className="inline-flex items-center gap-2 bg-primary-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-primary-700 transition-colors">
          Start Shopping <FiArrowRight size={16} />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <FiShoppingCart size={22} className="text-primary-600" /> Shopping Cart
          </h1>
          <p className="text-gray-500 text-sm mt-1">{items.length} item{items.length !== 1 ? 's' : ''} in your cart</p>
        </div>
        {items.length > 0 && (
          <button
            onClick={() => { if (confirm('Clear all items from cart?')) dispatch(clearCart()); }}
            className="text-sm text-red-500 hover:text-red-700 transition-colors flex items-center gap-1.5"
          >
            <FiTrash2 size={14} /> Clear all
          </button>
        )}
      </div>

      {loading && items.length === 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-24 rounded-2xl" />)}
          </div>
          <div className="skeleton h-64 rounded-2xl" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => {
              const p = item.product;
              if (!p) return null;
              const discountPct = p.compareAtPrice ? Math.round(((p.compareAtPrice - p.price) / p.compareAtPrice) * 100) : 0;

              return (
                <div key={item._id} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-4 flex items-center gap-4 hover:shadow-md transition-shadow">
                  <Link to={`/products/${p._id}`} className="relative flex-shrink-0">
                    <div className="w-20 h-20 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-700">
                      <img src={p.images?.[0]?.url} alt={p.title} className="w-full h-full object-cover" />
                    </div>
                    {discountPct > 0 && <span className="absolute -top-1.5 -left-1.5 bg-red-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full">{discountPct}%</span>}
                  </Link>

                  <div className="flex-1 min-w-0">
                    <Link to={`/products/${p._id}`} className="font-medium text-gray-900 dark:text-white hover:text-primary-600 transition-colors line-clamp-2 text-sm leading-snug">{p.title}</Link>
                    {!p.stock && <span className="text-xs text-red-500 font-medium">Out of stock</span>}
                    {item.selectedSize && <p className="text-xs text-gray-400 mt-0.5">Size: {item.selectedSize}</p>}
                    <div className="flex items-center gap-3 mt-2">
                      <span className="font-bold text-gray-900 dark:text-white">₹{p.price?.toLocaleString('en-IN')}</span>
                      {p.compareAtPrice && <span className="text-xs text-gray-400 line-through">₹{p.compareAtPrice?.toLocaleString('en-IN')}</span>}
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-3 flex-shrink-0">
                    <button onClick={() => dispatch(removeFromCart(item._id))} className="text-gray-300 hover:text-red-500 transition-colors">
                      <FiX size={16} />
                    </button>
                    <div className="flex items-center gap-1 border border-gray-200 dark:border-gray-600 rounded-xl overflow-hidden">
                      <button
                        onClick={() => item.quantity > 1
                          ? dispatch(updateCartItem({ itemId: item._id, quantity: item.quantity - 1 }))
                          : dispatch(removeFromCart(item._id))
                        }
                        className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                      >
                        <FiMinus size={13} />
                      </button>
                      <span className="w-8 text-center text-sm font-semibold text-gray-900 dark:text-white">{item.quantity}</span>
                      <button
                        onClick={() => p.stock && item.quantity < p.stock && dispatch(updateCartItem({ itemId: item._id, quantity: item.quantity + 1 }))}
                        disabled={!p.stock || item.quantity >= p.stock}
                        className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-30 transition-colors"
                      >
                        <FiPlus size={13} />
                      </button>
                    </div>
                    <p className="text-sm font-bold text-gray-900 dark:text-white">₹{(p.price * item.quantity).toLocaleString('en-IN')}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Order summary */}
          <div className="space-y-4">
            {/* Coupon */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2"><FiTag size={15} className="text-primary-600" /> Coupon Code</h3>
              {applied ? (
                <div className="flex items-center justify-between bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-3">
                  <div>
                    <p className="text-sm font-semibold text-green-700 dark:text-green-400">{applied.code}</p>
                    <p className="text-xs text-green-600">-₹{discount.toLocaleString('en-IN')} saved</p>
                  </div>
                  <button onClick={() => setApplied(null)} className="text-gray-400 hover:text-red-500 transition-colors"><FiX size={15} /></button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    className="flex-1 px-3 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 uppercase placeholder:normal-case"
                    placeholder="Enter coupon code"
                    value={coupon}
                    onChange={(e) => setCoupon(e.target.value.toUpperCase())}
                    onKeyDown={(e) => e.key === 'Enter' && coupon && applyCoupon.mutate(coupon)}
                  />
                  <button
                    onClick={() => coupon && applyCoupon.mutate(coupon)}
                    disabled={applyCoupon.isLoading || !coupon}
                    className="px-4 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 disabled:opacity-50 transition-colors"
                  >
                    Apply
                  </button>
                </div>
              )}
            </div>

            {/* Summary */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 space-y-3">
              <h3 className="font-semibold text-gray-900 dark:text-white">Order Summary</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                  <span>Subtotal ({items.length} items)</span>
                  <span>₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                  <span>Shipping</span>
                  <span className={shipping === 0 ? 'text-green-600 font-medium' : ''}>{shipping === 0 ? 'FREE' : `₹${shipping}`}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Coupon Discount</span>
                    <span>-₹{discount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                {shipping === 49 && <p className="text-xs text-gray-400">Add ₹{(999 - subtotal).toLocaleString('en-IN')} more for free shipping</p>}
              </div>
              <div className="border-t border-gray-100 dark:border-gray-700 pt-3 flex justify-between font-bold text-base">
                <span className="text-gray-900 dark:text-white">Total</span>
                <span className="text-gray-900 dark:text-white">₹{total.toLocaleString('en-IN')}</span>
              </div>
              {discount > 0 && (
                <p className="text-xs text-center text-green-600 bg-green-50 dark:bg-green-900/20 rounded-lg py-2">
                  You're saving ₹{discount.toLocaleString('en-IN')} on this order!
                </p>
              )}
              <button
                onClick={() => navigate('/checkout', { state: { couponCode: applied?.code } })}
                className="w-full py-3 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 transition-colors flex items-center justify-center gap-2 mt-1"
              >
                Proceed to Checkout <FiArrowRight size={16} />
              </button>
              <Link to="/products" className="block text-center text-sm text-primary-600 hover:underline">Continue Shopping</Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
