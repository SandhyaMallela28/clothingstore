import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FiSave, FiSettings, FiDollarSign, FiMail, FiShield, FiGlobe } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../../services/api';

function TabButton({ active, onClick, icon: Icon, label }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors w-full text-left ${
        active ? 'bg-brand text-white' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
      }`}
    >
      <Icon size={16} /> {label}
    </button>
  );
}

function Section({ title, children }) {
  return (
    <div className="card p-6 space-y-4">
      <h3 className="font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-3">{title}</h3>
      {children}
    </div>
  );
}

function Field({ label, hint, children }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-start">
      <div>
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
        {hint && <p className="text-xs text-gray-400 mt-0.5">{hint}</p>}
      </div>
      <div className="sm:col-span-2">{children}</div>
    </div>
  );
}

export default function SettingsPage() {
  const qc = useQueryClient();
  const [tab, setTab] = useState('general');

  const { data } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: () => api.get('/admin/settings').then((r) => r.data.data),
  });

  const [general, setGeneral] = useState({});
  const [payment, setPayment] = useState({});
  const [email, setEmail] = useState({});
  const [security, setSecurity] = useState({});

  useEffect(() => {
    if (data) {
      setGeneral(data.general || {});
      setPayment(data.payment || {});
      setEmail(data.email || {});
      setSecurity(data.security || {});
    }
  }, [data]);

  const save = useMutation({
    mutationFn: (body) => api.put('/admin/settings', body),
    onSuccess: () => { qc.invalidateQueries(['admin-settings']); toast.success('Settings saved'); },
  });

  const handleSave = () => {
    save.mutate({ general, payment, email, security });
  };

  const g = (obj, setObj) => (k) => (e) => setObj((o) => ({ ...o, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const tabs = [
    { id: 'general', label: 'General', icon: FiSettings },
    { id: 'payment', label: 'Payment', icon: FiDollarSign },
    { id: 'email', label: 'Email', icon: FiMail },
    { id: 'security', label: 'Security', icon: FiShield },
    { id: 'seo', label: 'SEO & Meta', icon: FiGlobe },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white">Settings</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Configure your platform</p>
        </div>
        <button onClick={handleSave} disabled={save.isLoading} className="btn-primary flex items-center gap-2">
          <FiSave size={16} /> {save.isLoading ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar tabs */}
        <div className="lg:w-48 flex lg:flex-col gap-1">
          {tabs.map((t) => (
            <TabButton key={t.id} active={tab === t.id} onClick={() => setTab(t.id)} icon={t.icon} label={t.label} />
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 space-y-4">
          {tab === 'general' && (
            <>
              <Section title="Store Information">
                <Field label="Store Name">
                  <input className="input w-full" value={general.storeName || ''} onChange={g(general, setGeneral)('storeName')} />
                </Field>
                <Field label="Store Logo URL">
                  <input className="input w-full" value={general.logoUrl || ''} onChange={g(general, setGeneral)('logoUrl')} />
                </Field>
                <Field label="Support Email">
                  <input className="input w-full" type="email" value={general.supportEmail || ''} onChange={g(general, setGeneral)('supportEmail')} />
                </Field>
                <Field label="Support Phone">
                  <input className="input w-full" value={general.supportPhone || ''} onChange={g(general, setGeneral)('supportPhone')} />
                </Field>
                <Field label="Currency">
                  <select className="input w-full" value={general.currency || 'INR'} onChange={g(general, setGeneral)('currency')}>
                    <option value="INR">INR (₹)</option>
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                  </select>
                </Field>
                <Field label="Timezone">
                  <select className="input w-full" value={general.timezone || 'Asia/Kolkata'} onChange={g(general, setGeneral)('timezone')}>
                    <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                    <option value="UTC">UTC</option>
                    <option value="America/New_York">America/New_York (EST)</option>
                  </select>
                </Field>
              </Section>
              <Section title="Maintenance">
                <Field label="Maintenance Mode" hint="Disables the storefront for all users">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={!!general.maintenanceMode} onChange={g(general, setGeneral)('maintenanceMode')} className="rounded" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">Enable Maintenance Mode</span>
                  </label>
                </Field>
                {general.maintenanceMode && (
                  <Field label="Maintenance Message">
                    <textarea
                      className="input w-full resize-none"
                      rows={2}
                      value={general.maintenanceMessage || ''}
                      onChange={g(general, setGeneral)('maintenanceMessage')}
                    />
                  </Field>
                )}
              </Section>
            </>
          )}

          {tab === 'payment' && (
            <Section title="Payment Configuration">
              <Field label="Default Gateway">
                <select className="input w-full" value={payment.defaultGateway || 'razorpay'} onChange={g(payment, setPayment)('defaultGateway')}>
                  <option value="razorpay">Razorpay</option>
                  <option value="stripe">Stripe</option>
                  <option value="both">Both</option>
                </select>
              </Field>
              <Field label="Razorpay Key ID">
                <input className="input w-full font-mono text-sm" value={payment.razorpayKeyId || ''} onChange={g(payment, setPayment)('razorpayKeyId')} placeholder="rzp_live_..." />
              </Field>
              <Field label="Razorpay Key Secret" hint="Stored encrypted">
                <input className="input w-full font-mono text-sm" type="password" value={payment.razorpayKeySecret || ''} onChange={g(payment, setPayment)('razorpayKeySecret')} placeholder="••••••••" />
              </Field>
              <Field label="Stripe Publishable Key">
                <input className="input w-full font-mono text-sm" value={payment.stripePublishableKey || ''} onChange={g(payment, setPayment)('stripePublishableKey')} placeholder="pk_live_..." />
              </Field>
              <Field label="Stripe Secret Key" hint="Stored encrypted">
                <input className="input w-full font-mono text-sm" type="password" value={payment.stripeSecretKey || ''} onChange={g(payment, setPayment)('stripeSecretKey')} placeholder="••••••••" />
              </Field>
              <Field label="Commission Rate (%)" hint="Platform commission on vendor sales">
                <input className="input" type="number" min="0" max="100" value={payment.defaultCommission || ''} onChange={g(payment, setPayment)('defaultCommission')} />
              </Field>
              <Field label="Settlement Cycle">
                <select className="input w-full" value={payment.settlementCycle || 'weekly'} onChange={g(payment, setPayment)('settlementCycle')}>
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </Field>
              <Field label="COD Enabled">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={!!payment.codEnabled} onChange={g(payment, setPayment)('codEnabled')} className="rounded" />
                  <span className="text-sm text-gray-700 dark:text-gray-300">Allow Cash on Delivery</span>
                </label>
              </Field>
            </Section>
          )}

          {tab === 'email' && (
            <Section title="Email Configuration">
              <Field label="Email Provider">
                <select className="input w-full" value={email.provider || 'smtp'} onChange={g(email, setEmail)('provider')}>
                  <option value="smtp">SMTP</option>
                  <option value="sendgrid">SendGrid</option>
                  <option value="ses">AWS SES</option>
                </select>
              </Field>
              <Field label="From Name">
                <input className="input w-full" value={email.fromName || ''} onChange={g(email, setEmail)('fromName')} placeholder="ClothingStore" />
              </Field>
              <Field label="From Email">
                <input className="input w-full" type="email" value={email.fromEmail || ''} onChange={g(email, setEmail)('fromEmail')} placeholder="noreply@yourstore.com" />
              </Field>
              {email.provider === 'smtp' && (
                <>
                  <Field label="SMTP Host">
                    <input className="input w-full" value={email.smtpHost || ''} onChange={g(email, setEmail)('smtpHost')} />
                  </Field>
                  <Field label="SMTP Port">
                    <input className="input" type="number" value={email.smtpPort || ''} onChange={g(email, setEmail)('smtpPort')} />
                  </Field>
                  <Field label="SMTP User">
                    <input className="input w-full" value={email.smtpUser || ''} onChange={g(email, setEmail)('smtpUser')} />
                  </Field>
                  <Field label="SMTP Password">
                    <input className="input w-full" type="password" value={email.smtpPass || ''} onChange={g(email, setEmail)('smtpPass')} />
                  </Field>
                </>
              )}
              {email.provider === 'sendgrid' && (
                <Field label="SendGrid API Key">
                  <input className="input w-full font-mono text-sm" type="password" value={email.sendgridKey || ''} onChange={g(email, setEmail)('sendgridKey')} />
                </Field>
              )}
            </Section>
          )}

          {tab === 'security' && (
            <Section title="Security Settings">
              <Field label="Max Login Attempts" hint="Account locks after this many failed attempts">
                <input className="input" type="number" min="3" max="20" value={security.maxLoginAttempts || 5} onChange={g(security, setSecurity)('maxLoginAttempts')} />
              </Field>
              <Field label="Account Lock Duration (min)">
                <input className="input" type="number" min="1" value={security.lockDuration || 30} onChange={g(security, setSecurity)('lockDuration')} />
              </Field>
              <Field label="Access Token Expiry">
                <input className="input" value={security.accessTokenExpiry || '15m'} onChange={g(security, setSecurity)('accessTokenExpiry')} placeholder="15m, 1h, 7d" />
              </Field>
              <Field label="Refresh Token Expiry">
                <input className="input" value={security.refreshTokenExpiry || '7d'} onChange={g(security, setSecurity)('refreshTokenExpiry')} placeholder="7d, 30d" />
              </Field>
              <Field label="OTP Expiry (min)">
                <input className="input" type="number" min="1" value={security.otpExpiry || 10} onChange={g(security, setSecurity)('otpExpiry')} />
              </Field>
              <Field label="Rate Limiting">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={!!security.rateLimitEnabled} onChange={g(security, setSecurity)('rateLimitEnabled')} className="rounded" />
                  <span className="text-sm text-gray-700 dark:text-gray-300">Enable API rate limiting</span>
                </label>
              </Field>
              <Field label="Two-Factor Auth">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={!!security.twoFactorEnabled} onChange={g(security, setSecurity)('twoFactorEnabled')} className="rounded" />
                  <span className="text-sm text-gray-700 dark:text-gray-300">Allow 2FA for admin accounts</span>
                </label>
              </Field>
            </Section>
          )}

          {tab === 'seo' && (
            <Section title="SEO & Meta Tags">
              <Field label="Site Title">
                <input className="input w-full" value={general.seoTitle || ''} onChange={(e) => setGeneral((o) => ({ ...o, seoTitle: e.target.value }))} />
              </Field>
              <Field label="Meta Description">
                <textarea
                  className="input w-full resize-none"
                  rows={3}
                  value={general.seoDescription || ''}
                  onChange={(e) => setGeneral((o) => ({ ...o, seoDescription: e.target.value }))}
                />
              </Field>
              <Field label="OG Image URL">
                <input className="input w-full" value={general.ogImage || ''} onChange={(e) => setGeneral((o) => ({ ...o, ogImage: e.target.value }))} />
              </Field>
              <Field label="Google Analytics ID">
                <input className="input w-full font-mono text-sm" value={general.gaId || ''} onChange={(e) => setGeneral((o) => ({ ...o, gaId: e.target.value }))} placeholder="G-XXXXXXXXXX" />
              </Field>
              <Field label="Facebook Pixel ID">
                <input className="input w-full font-mono text-sm" value={general.fbPixelId || ''} onChange={(e) => setGeneral((o) => ({ ...o, fbPixelId: e.target.value }))} />
              </Field>
            </Section>
          )}
        </div>
      </div>
    </div>
  );
}
