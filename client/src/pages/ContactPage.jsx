import { useState } from 'react';
import { FiMail, FiPhone, FiMapPin, FiMessageSquare, FiSend, FiCheckCircle, FiInstagram, FiFacebook, FiTwitter } from 'react-icons/fi';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../services/api';

const FAQS = [
  { q: 'How do I track my order?', a: 'Visit the "My Orders" section in your account to track your order in real-time.' },
  { q: 'What is your return policy?', a: 'We offer 30-day hassle-free returns on all items. Items must be unworn and in original packaging.' },
  { q: 'How long does delivery take?', a: 'Standard delivery takes 3-5 business days. Express delivery (1-2 days) is available in select cities.' },
  { q: 'Is my payment information secure?', a: 'Yes. We use 256-bit SSL encryption. We never store card details on our servers.' },
];

export default function ContactPage() {
  const [form, setForm]       = useState({ name: '', email: '', subject: '', message: '' });
  const [sent, setSent]       = useState(false);
  const [openFaq, setOpenFaq] = useState(null);

  const submit = useMutation({
    mutationFn: () => api.post('/contact', form),
    onSuccess: () => setSent(true),
    onError: (err) => toast.error(err?.response?.data?.message || 'Failed to send message'),
  });

  const handleSubmit = () => {
    if (!form.name || !form.email || !form.message) return toast.error('Please fill all required fields');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return toast.error('Enter a valid email');
    submit.mutate();
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-16">
      {/* Header */}
      <div className="text-center space-y-3">
        <h1 className="text-3xl font-display font-bold text-gray-900 dark:text-white">Get in Touch</h1>
        <p className="text-gray-500 text-sm max-w-lg mx-auto">Have a question, feedback, or just want to say hello? We'd love to hear from you.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
        {/* Contact info */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-gradient-to-br from-primary-600 to-purple-700 rounded-2xl p-7 text-white space-y-6">
            <div>
              <h3 className="font-bold text-lg mb-1">Contact Information</h3>
              <p className="text-white/70 text-sm">Reach out through any of these channels</p>
            </div>
            {[
              [FiPhone, '+91 98765 43210', 'Mon–Sat, 9am–6pm'],
              [FiMail, 'support@clothingstore.in', 'We reply within 24 hours'],
              [FiMapPin, 'Mumbai, Maharashtra', 'India — 400001'],
            ].map(([Icon, title, sub]) => (
              <div key={title} className="flex items-start gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Icon size={18} />
                </div>
                <div>
                  <p className="font-medium text-sm">{title}</p>
                  <p className="text-white/60 text-xs mt-0.5">{sub}</p>
                </div>
              </div>
            ))}
            <div>
              <p className="text-white/70 text-xs mb-3">Follow us</p>
              <div className="flex gap-3">
                {[FiInstagram, FiFacebook, FiTwitter].map((Icon, i) => (
                  <a key={i} href="#" className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center hover:bg-white/30 transition-colors">
                    <Icon size={16} />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="lg:col-span-3">
          {sent ? (
            <div className="h-full flex items-center justify-center">
              <div className="text-center space-y-4">
                <div className="w-20 h-20 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto">
                  <FiCheckCircle size={36} className="text-green-500" />
                </div>
                <h3 className="text-xl font-display font-bold text-gray-900 dark:text-white">Message Sent!</h3>
                <p className="text-gray-500 text-sm max-w-xs">Thank you for reaching out. We'll get back to you within 24 hours.</p>
                <button onClick={() => { setSent(false); setForm({ name: '', email: '', subject: '', message: '' }); }} className="text-sm text-primary-600 hover:underline">Send another message</button>
              </div>
            </div>
          ) : (
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-7 space-y-5">
              <div className="flex items-center gap-2 mb-1">
                <FiMessageSquare size={18} className="text-primary-600" />
                <h3 className="font-semibold text-gray-900 dark:text-white">Send us a Message</h3>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Full Name <span className="text-red-500">*</span></label>
                  <input className="w-full px-3 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500" placeholder="Your name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Email <span className="text-red-500">*</span></label>
                  <input type="email" className="w-full px-3 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500" placeholder="you@example.com" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Subject</label>
                <input className="w-full px-3 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500" placeholder="What is this about?" value={form.subject} onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Message <span className="text-red-500">*</span></label>
                <textarea
                  rows={5}
                  className="w-full px-3 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                  placeholder="Tell us how we can help..."
                  value={form.message}
                  onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                />
              </div>
              <button
                onClick={handleSubmit}
                disabled={submit.isLoading}
                className="w-full py-3 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
              >
                {submit.isLoading ? (
                  <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Sending...</>
                ) : (
                  <><FiSend size={16} /> Send Message</>
                )}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* FAQ */}
      <div className="space-y-6">
        <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white text-center">Frequently Asked Questions</h2>
        <div className="max-w-2xl mx-auto space-y-3">
          {FAQS.map((faq, i) => (
            <div key={i} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
              <button
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="w-full flex items-center justify-between px-5 py-4 text-left text-sm font-semibold text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
              >
                <span>{faq.q}</span>
                <span className={`text-primary-600 transition-transform ${openFaq === i ? 'rotate-180' : ''}`}>▼</span>
              </button>
              {openFaq === i && (
                <div className="px-5 pb-4 text-sm text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-gray-700 pt-3">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
