import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiUser, FiMail, FiLock, FiPhone, FiGlobe, FiEye, FiEyeOff, FiCheckCircle, FiShield, FiArrowRight, FiArrowLeft } from 'react-icons/fi';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../../services/api';

const STEPS = ['Account', 'Store Info', 'Documents'];

const CATEGORIES = ['Men', 'Women', 'Kids', 'Accessories', 'Footwear', 'Sports', 'Ethnic Wear', 'Western Wear', 'Innerwear', 'Bags'];

const EMPTY = {
  firstName: '', lastName: '', email: '', password: '', phone: '',
  storeName: '', storeDescription: '', category: '', website: '',
  gstNumber: '', panNumber: '', bankAccountNumber: '', ifscCode: '', accountHolderName: '',
};

export default function RegisterPage() {
  const navigate   = useNavigate();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(EMPTY);
  const [showPwd, setShowPwd]   = useState(false);
  const [success, setSuccess]   = useState(false);

  const f = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const register = useMutation({
    mutationFn: () => api.post('/vendors/register', {
      firstName: form.firstName, lastName: form.lastName,
      email: form.email, password: form.password, phone: form.phone,
      storeName: form.storeName, storeDescription: form.storeDescription,
      category: form.category, website: form.website,
      gstNumber: form.gstNumber, panNumber: form.panNumber,
      bankDetails: { accountNumber: form.bankAccountNumber, ifscCode: form.ifscCode, accountHolderName: form.accountHolderName },
    }),
    onSuccess: () => setSuccess(true),
    onError: (err) => toast.error(err?.response?.data?.message || 'Registration failed'),
  });

  const validateStep = () => {
    if (step === 0) {
      if (!form.firstName || !form.lastName) return toast.error('Enter your full name');
      if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return toast.error('Enter a valid email');
      if (!form.password || form.password.length < 8) return toast.error('Password must be at least 8 characters');
      if (!form.phone || !/^[6-9]\d{9}$/.test(form.phone.replace(/\s/g, ''))) return toast.error('Enter a valid 10-digit mobile number');
    }
    if (step === 1) {
      if (!form.storeName) return toast.error('Store name is required');
      if (!form.category) return toast.error('Select a product category');
    }
    return true;
  };

  const next = () => { if (validateStep() === true) setStep((s) => s + 1); };
  const back = () => setStep((s) => s - 1);

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center space-y-6 py-16">
          <div className="w-24 h-24 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto">
            <FiCheckCircle size={44} className="text-green-500" />
          </div>
          <div>
            <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white">Application Submitted!</h1>
            <p className="text-gray-500 mt-2 text-sm leading-relaxed">
              Your vendor application has been submitted successfully. Our team will review it within 2-3 business days and notify you at <span className="font-semibold text-gray-700 dark:text-gray-300">{form.email}</span>.
            </p>
          </div>
          <div className="bg-blue-50 dark:bg-blue-900/10 rounded-xl p-4 text-sm text-blue-700 dark:text-blue-400 text-left">
            <p className="font-semibold mb-2">What happens next?</p>
            <ol className="space-y-1.5 text-xs list-decimal list-inside">
              <li>Our team reviews your application (1-2 days)</li>
              <li>You'll receive an email with approval or feedback</li>
              <li>Once approved, log in and start listing products</li>
            </ol>
          </div>
          <Link to="/login" className="inline-flex items-center gap-2 bg-brand text-white px-6 py-3 rounded-xl font-semibold hover:bg-brand-dark transition-colors">
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-10 h-10 bg-brand rounded-xl flex items-center justify-center">
              <span className="text-white font-black text-lg">C</span>
            </div>
            <div className="text-left">
              <p className="font-bold text-gray-900 dark:text-white leading-none">ClothingStore</p>
              <p className="text-gray-500 text-xs">Vendor Registration</p>
            </div>
          </div>
          <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white">Start Selling Today</h1>
          <p className="text-gray-500 text-sm mt-1">Join 500+ vendors on India's fastest-growing fashion platform</p>
        </div>

        {/* Stepper */}
        <div className="flex items-center justify-center mb-8">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center">
              <div className={`flex items-center gap-2 ${i < step ? 'cursor-pointer' : ''}`} onClick={() => i < step && setStep(i)}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${i < step ? 'bg-brand border-brand text-white' : i === step ? 'border-brand text-brand bg-white dark:bg-gray-900' : 'border-gray-300 dark:border-gray-600 text-gray-400 bg-white dark:bg-gray-900'}`}>
                  {i < step ? <FiCheckCircle size={14} /> : i + 1}
                </div>
                <span className={`text-xs font-medium hidden sm:block ${i === step ? 'text-brand' : i < step ? 'text-gray-600 dark:text-gray-400' : 'text-gray-400'}`}>{s}</span>
              </div>
              {i < STEPS.length - 1 && <div className={`w-10 sm:w-16 h-0.5 mx-2 transition-colors ${i < step ? 'bg-brand' : 'bg-gray-200 dark:bg-gray-700'}`} />}
            </div>
          ))}
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-7 shadow-sm space-y-5">
          {/* Step 0: Account */}
          {step === 0 && (
            <>
              <h3 className="font-semibold text-gray-900 dark:text-white">Personal Information</h3>
              <div className="grid grid-cols-2 gap-4">
                {[['firstName', 'First Name', FiUser], ['lastName', 'Last Name', FiUser]].map(([key, label, Icon]) => (
                  <div key={key}>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">{label}</label>
                    <div className="relative">
                      <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                      <input className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-brand" placeholder={label} value={form[key]} onChange={f(key)} />
                    </div>
                  </div>
                ))}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Email Address</label>
                <div className="relative">
                  <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                  <input type="email" className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-brand" placeholder="you@example.com" value={form.email} onChange={f('email')} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Mobile Number</label>
                <div className="relative">
                  <FiPhone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                  <input type="tel" className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-brand" placeholder="10-digit mobile number" value={form.phone} onChange={f('phone')} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Password</label>
                <div className="relative">
                  <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                  <input type={showPwd ? 'text' : 'password'} className="w-full pl-9 pr-10 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-brand" placeholder="Min 8 characters" value={form.password} onChange={f('password')} />
                  <button type="button" onClick={() => setShowPwd((s) => !s)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showPwd ? <FiEyeOff size={14} /> : <FiEye size={14} />}
                  </button>
                </div>
              </div>
            </>
          )}

          {/* Step 1: Store Info */}
          {step === 1 && (
            <>
              <h3 className="font-semibold text-gray-900 dark:text-white">Store Information</h3>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Store Name <span className="text-red-500">*</span></label>
                <input className="w-full px-3 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-brand" placeholder="e.g. Riya Fashion House" value={form.storeName} onChange={f('storeName')} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Product Category <span className="text-red-500">*</span></label>
                <select className="w-full px-3 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-brand" value={form.category} onChange={f('category')}>
                  <option value="">Select main category</option>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Store Description</label>
                <textarea rows={3} className="w-full px-3 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-brand resize-none" placeholder="Tell customers about your store, products and brand story..." value={form.storeDescription} onChange={f('storeDescription')} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Website (Optional)</label>
                <div className="relative">
                  <FiGlobe className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                  <input className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-brand" placeholder="https://yourstore.com" value={form.website} onChange={f('website')} />
                </div>
              </div>
            </>
          )}

          {/* Step 2: Documents */}
          {step === 2 && (
            <>
              <h3 className="font-semibold text-gray-900 dark:text-white">Business & Banking Details</h3>
              <div className="bg-blue-50 dark:bg-blue-900/10 rounded-xl p-3 text-xs text-blue-700 dark:text-blue-400 flex items-start gap-2">
                <FiShield size={14} className="flex-shrink-0 mt-0.5" />
                <span>Your information is encrypted and only used for verification and payouts. We never share it with third parties.</span>
              </div>
              {[
                ['gstNumber', 'GST Number', 'e.g. 22AAAAA0000A1Z5'],
                ['panNumber', 'PAN Number', 'e.g. ABCDE1234F'],
              ].map(([key, label, placeholder]) => (
                <div key={key}>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">{label} <span className="text-gray-400 font-normal">(Optional)</span></label>
                  <input className="w-full px-3 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-brand uppercase" placeholder={placeholder} value={form[key]} onChange={f(key)} />
                </div>
              ))}
              <div className="border-t border-gray-100 dark:border-gray-700 pt-4">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Bank Account (for payouts)</p>
                {[
                  ['accountHolderName', 'Account Holder Name', 'As per bank records'],
                  ['bankAccountNumber', 'Account Number', ''],
                  ['ifscCode', 'IFSC Code', 'e.g. HDFC0001234'],
                ].map(([key, label, placeholder]) => (
                  <div key={key} className="mb-3">
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">{label}</label>
                    <input className="w-full px-3 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-brand uppercase" placeholder={placeholder || label} value={form[key]} onChange={f(key)} />
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Navigation */}
          <div className="flex gap-3 pt-2">
            {step > 0 && (
              <button onClick={back} className="py-3 px-6 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors flex items-center gap-2">
                <FiArrowLeft size={14} /> Back
              </button>
            )}
            {step < STEPS.length - 1 ? (
              <button onClick={next} className="flex-1 py-3 bg-brand text-white rounded-xl font-semibold hover:bg-brand-dark transition-colors flex items-center justify-center gap-2">
                Continue <FiArrowRight size={15} />
              </button>
            ) : (
              <button
                onClick={() => register.mutate()}
                disabled={register.isLoading}
                className="flex-1 py-3 bg-brand text-white rounded-xl font-semibold hover:bg-brand-dark disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
              >
                {register.isLoading ? (
                  <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Submitting...</>
                ) : <>Submit Application <FiArrowRight size={15} /></>}
              </button>
            )}
          </div>
        </div>

        <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-6">
          Already have a vendor account?{' '}
          <Link to="/login" className="text-brand font-semibold hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
