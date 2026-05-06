import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { FiMapPin, FiCreditCard, FiCheckCircle, FiPlus, FiTruck, FiShield, FiArrowLeft, FiArrowRight } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { clearCart } from '../../store/slices/cartSlice';

const STEPS = ['Address', 'Payment', 'Confirm'];

const PAYMENT_METHODS = [
  { id: 'razorpay',  label: 'Pay Online',      sub: 'Credit/Debit card, UPI, Net Banking, Wallets', icon: '💳' },
  { id: 'cod',       label: 'Cash on Delivery', sub: 'Pay when your order arrives',                 icon: '💵' },
  { id: 'wallet',    label: 'Wallet Balance',   sub: 'Use your store wallet balance',                icon: '👜' },
];

export default function CheckoutPage() {
  const dispatch  = useDispatch();
  const navigate  = useNavigate();
  const location  = useLocation();
  const { items } = useSelector((s) => s.cart);
  const { user }  = useSelector((s) => s.auth);

  const [step, setStep]               = useState(0);
  const [selectedAddr, setSelAddr]    = useState(null);
  const [payMethod, setPayMethod]     = useState('razorpay');
  const [placing, setPlacing]         = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);

  const couponCode = location.state?.couponCode;

  const { data: addrData, isLoading: addrLoading } = useQuery({
    queryKey: ['addresses'],
    queryFn: () => api.get('/addresses').then((r) => r.data.data),
  });

  const { data: wallet } = useQuery({
    queryKey: ['wallet'],
    queryFn: () => api.get('/wallet').then((r) => r.data.data),
    enabled: payMethod === 'wallet',
  });

  const addresses = addrData?.addresses || addrData || [];

  const subtotal = items.reduce((sum, i) => sum + (i.product?.price || 0) * i.quantity, 0);
  const shipping  = subtotal > 0 && subtotal < 999 ? 49 : 0;
  const total     = subtotal + shipping;

  useEffect(() => {
    const def = addresses.find((a) => a.isDefault) || addresses[0];
    if (def && !selectedAddr) setSelAddr(def._id);
  }, [addresses]);

  useEffect(() => {
    if (items.length === 0 && !placedOrder) navigate('/cart');
  }, [items.length]);

  const handlePlaceOrder = async () => {
    const addr = addresses.find((a) => a._id === selectedAddr);
    if (!addr) return toast.error('Select a delivery address');
    setPlacing(true);

    try {
      const orderPayload = {
        items: items.map((i) => ({ product: i.product?._id || i.product, quantity: i.quantity })),
        shippingAddress: {
          name: addr.name, phone: addr.phone, street: addr.street,
          city: addr.city, state: addr.state, pincode: addr.pincode, country: addr.country || 'India',
        },
        paymentMethod: payMethod,
        couponCode: couponCode || undefined,
      };

      if (payMethod === 'razorpay') {
        const initRes = await api.post('/payments/razorpay/init', { amount: total });
        const { key, amount: rzpAmount, orderId: rzpOrderId } = initRes.data.data;

        await new Promise((resolve, reject) => {
          const rzp = new window.Razorpay({
            key, amount: rzpAmount, currency: 'INR',
            name: 'ClothingStore', description: 'Order Payment',
            order_id: rzpOrderId,
            prefill: { name: `${user?.firstName} ${user?.lastName}`, email: user?.email, contact: addr.phone },
            theme: { color: '#6366f1' },
            handler: async (response) => {
              try {
                const res = await api.post('/orders', {
                  ...orderPayload,
                  paymentId: response.razorpay_payment_id,
                  razorpayOrderId: response.razorpay_order_id,
                  razorpaySignature: response.razorpay_signature,
                });
                resolve(res.data.data);
              } catch (e) { reject(e); }
            },
          });
          rzp.on('payment.failed', (r) => reject(new Error(r.error?.description || 'Payment failed')));
          rzp.open();
        }).then((order) => { dispatch(clearCart()); setPlacedOrder(order); setStep(2); });
      } else {
        const res = await api.post('/orders', orderPayload);
        dispatch(clearCart());
        setPlacedOrder(res.data.data);
        setStep(2);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || err.message || 'Failed to place order');
    } finally {
      setPlacing(false);
    }
  };

  // Success screen
  if (step === 2 && placedOrder) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-6">
        <div className="w-24 h-24 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto">
          <FiCheckCircle size={44} className="text-green-500" />
        </div>
        <div>
          <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white">Order Placed!</h1>
          <p className="text-gray-500 mt-2 text-sm">Your order has been confirmed and will be shipped soon.</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 text-left space-y-3">
          {[
            ['Order ID', `#${placedOrder.orderNumber || placedOrder._id?.slice(-8).toUpperCase()}`],
            ['Amount Paid', `₹${(placedOrder.totalAmount || total).toLocaleString('en-IN')}`],
            ['Payment', (placedOrder.paymentMethod || payMethod).replace(/_/g, ' ')],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between text-sm">
              <span className="text-gray-500">{k}</span>
              <span className="font-semibold text-gray-900 dark:text-white capitalize">{v}</span>
            </div>
          ))}
        </div>
        <div className="flex gap-3">
          <button onClick={() => navigate(`/orders/${placedOrder._id}`)} className="flex-1 py-3 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 transition-colors">Track Order</button>
          <button onClick={() => navigate('/products')} className="flex-1 py-3 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">Continue Shopping</button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      {/* Step indicator */}
      <div className="flex items-center justify-center mb-10">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center">
            <div className={`flex items-center gap-2 ${i < step ? 'cursor-pointer' : ''}`} onClick={() => i < step && setStep(i)}>
              <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all ${i < step ? 'bg-primary-600 border-primary-600 text-white' : i === step ? 'border-primary-600 text-primary-600 bg-white dark:bg-gray-900' : 'border-gray-300 dark:border-gray-600 text-gray-400 bg-white dark:bg-gray-900'}`}>
                {i < step ? <FiCheckCircle size={16} /> : i + 1}
              </div>
              <span className={`text-sm font-medium hidden sm:block ${i === step ? 'text-primary-600' : i < step ? 'text-gray-700 dark:text-gray-300' : 'text-gray-400'}`}>{s}</span>
            </div>
            {i < STEPS.length - 1 && <div className={`w-16 sm:w-24 h-0.5 mx-3 transition-colors ${i < step ? 'bg-primary-600' : 'bg-gray-200 dark:bg-gray-700'}`} />}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-5">
          {/* Step 0: Address */}
          {step === 0 && (
            <div>
              <h2 className="font-display font-bold text-xl text-gray-900 dark:text-white mb-5 flex items-center gap-2">
                <FiMapPin className="text-primary-600" /> Delivery Address
              </h2>
              {addrLoading ? (
                <div className="space-y-3">{Array.from({ length: 2 }).map((_, i) => <div key={i} className="skeleton h-28 rounded-2xl" />)}</div>
              ) : addresses.length === 0 ? (
                <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-2xl border border-dashed border-gray-300 dark:border-gray-600">
                  <FiMapPin size={32} className="text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 text-sm mb-4">No saved addresses found</p>
                  <button onClick={() => navigate('/addresses')} className="inline-flex items-center gap-2 bg-primary-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-primary-700 transition-colors">
                    <FiPlus size={15} /> Add Address
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {addresses.map((addr) => (
                    <div key={addr._id} onClick={() => setSelAddr(addr._id)} className={`cursor-pointer rounded-2xl border-2 p-4 transition-all ${selectedAddr === addr._id ? 'border-primary-500 bg-primary-50/30 dark:bg-primary-900/10' : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'}`}>
                      <div className="flex items-start gap-3">
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors ${selectedAddr === addr._id ? 'border-primary-600 bg-primary-600' : 'border-gray-300 dark:border-gray-600'}`}>
                          {selectedAddr === addr._id && <div className="w-2 h-2 rounded-full bg-white" />}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-semibold text-gray-900 dark:text-white text-sm">{addr.name}</p>
                            <span className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-500 px-2 py-0.5 rounded-full capitalize">{addr.type || 'home'}</span>
                            {addr.isDefault && <span className="text-xs bg-primary-100 dark:bg-primary-900/20 text-primary-600 px-2 py-0.5 rounded-full">Default</span>}
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-0.5">{addr.street}, {addr.city}, {addr.state} — {addr.pincode}</p>
                          <p className="text-xs text-gray-400 mt-0.5">{addr.phone}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                  <button onClick={() => navigate('/addresses')} className="flex items-center gap-2 text-sm text-primary-600 font-medium hover:underline mt-1">
                    <FiPlus size={14} /> Add new address
                  </button>
                </div>
              )}
              <button
                onClick={() => { if (!selectedAddr) return toast.error('Select a delivery address'); setStep(1); }}
                disabled={!selectedAddr}
                className="mt-6 w-full py-3 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
              >
                Continue to Payment <FiArrowRight size={16} />
              </button>
            </div>
          )}

          {/* Step 1: Payment */}
          {step === 1 && (
            <div>
              <h2 className="font-display font-bold text-xl text-gray-900 dark:text-white mb-5 flex items-center gap-2">
                <FiCreditCard className="text-primary-600" /> Payment Method
              </h2>
              <div className="space-y-3">
                {PAYMENT_METHODS.map((m) => {
                  const walletOk = m.id !== 'wallet' || (wallet?.balance >= total);
                  return (
                    <div
                      key={m.id}
                      onClick={() => walletOk && setPayMethod(m.id)}
                      className={`cursor-pointer rounded-2xl border-2 p-4 transition-all ${!walletOk ? 'opacity-40 cursor-not-allowed' : payMethod === m.id ? 'border-primary-500 bg-primary-50/30 dark:bg-primary-900/10' : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'}`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${payMethod === m.id ? 'border-primary-600 bg-primary-600' : 'border-gray-300 dark:border-gray-600'}`}>
                          {payMethod === m.id && <div className="w-2 h-2 rounded-full bg-white" />}
                        </div>
                        <span className="text-2xl">{m.icon}</span>
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-white text-sm">{m.label}</p>
                          <p className="text-xs text-gray-500">{m.sub}</p>
                          {m.id === 'wallet' && wallet && (
                            <p className={`text-xs font-medium mt-0.5 ${walletOk ? 'text-green-600' : 'text-red-500'}`}>
                              Balance: ₹{wallet.balance?.toLocaleString('en-IN')}
                              {!walletOk && ' — Insufficient'}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 mt-5 p-4 bg-blue-50 dark:bg-blue-900/10 rounded-xl text-blue-700 dark:text-blue-400 text-sm">
                <FiShield size={16} className="flex-shrink-0" />
                <span>Your payment information is encrypted and secure</span>
              </div>

              <div className="flex gap-3 mt-6">
                <button onClick={() => setStep(0)} className="py-3 px-6 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors flex items-center gap-2">
                  <FiArrowLeft size={15} /> Back
                </button>
                <button
                  onClick={handlePlaceOrder}
                  disabled={placing}
                  className="flex-1 py-3 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
                >
                  {placing ? (
                    <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Placing Order...</>
                  ) : (
                    <>Place Order — ₹{total.toLocaleString('en-IN')} <FiArrowRight size={16} /></>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Order summary sidebar */}
        <div className="space-y-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 space-y-4">
            <h3 className="font-semibold text-gray-900 dark:text-white">Order Summary</h3>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {items.map((item) => {
                const p = item.product;
                if (!p) return null;
                return (
                  <div key={item._id} className="flex items-center gap-3">
                    <div className="relative flex-shrink-0">
                      <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-700">
                        <img src={p.images?.[0]?.url} alt={p.title} className="w-full h-full object-cover" />
                      </div>
                      <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-gray-700 dark:bg-gray-600 text-white text-xs flex items-center justify-center font-bold">{item.quantity}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-gray-700 dark:text-gray-300 line-clamp-2">{p.title}</p>
                    </div>
                    <p className="text-xs font-bold text-gray-900 dark:text-white flex-shrink-0">₹{(p.price * item.quantity).toLocaleString('en-IN')}</p>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-gray-100 dark:border-gray-700 pt-3 space-y-2 text-sm">
              <div className="flex justify-between text-gray-600 dark:text-gray-400">
                <span>Subtotal</span>
                <span>₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-gray-600 dark:text-gray-400">
                <span>Shipping</span>
                <span className={shipping === 0 ? 'text-green-600 font-medium' : ''}>{shipping === 0 ? 'FREE' : `₹${shipping}`}</span>
              </div>
              <div className="flex justify-between font-bold text-base pt-1 border-t border-gray-100 dark:border-gray-700">
                <span className="text-gray-900 dark:text-white">Total</span>
                <span className="text-gray-900 dark:text-white">₹{total.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 dark:bg-gray-800/50 rounded-2xl p-4 space-y-2.5">
            {[
              [FiTruck, 'Free shipping on orders over ₹999'],
              [FiShield, '100% secure payments'],
              [FiCheckCircle, 'Easy 30-day returns'],
            ].map(([Icon, text]) => (
              <div key={text} className="flex items-center gap-2.5 text-sm text-gray-600 dark:text-gray-400">
                <Icon size={14} className="text-primary-600 flex-shrink-0" />
                <span>{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
