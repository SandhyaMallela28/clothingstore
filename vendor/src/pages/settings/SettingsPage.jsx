import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FiSave, FiStore, FiCreditCard, FiUser, FiImage } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../../services/api';

function Tab({ active, onClick, icon: Icon, label }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors w-full text-left ${active ? 'bg-brand text-white' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
    >
      <Icon size={16} /> {label}
    </button>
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
  const [tab, setTab] = useState('store');

  const { data: vendorData } = useQuery({
    queryKey: ['vendor-settings'],
    queryFn: () => api.get('/vendors/me').then((r) => r.data.data),
  });

  const [store, setStore] = useState({});
  const [bank, setBank] = useState({});
  const [profile, setProfile] = useState({});

  useEffect(() => {
    if (vendorData) {
      setStore({
        storeName: vendorData.storeName || '',
        description: vendorData.description || '',
        logo: vendorData.logo || '',
        coverImage: vendorData.coverImage || '',
        website: vendorData.website || '',
        instagram: vendorData.socialLinks?.instagram || '',
        facebook: vendorData.socialLinks?.facebook || '',
        returnPolicy: vendorData.returnPolicy || '',
        shippingPolicy: vendorData.shippingPolicy || '',
      });
      setBank({
        accountNumber: vendorData.bankDetails?.accountNumber || '',
        ifscCode: vendorData.bankDetails?.ifscCode || '',
        bankName: vendorData.bankDetails?.bankName || '',
        accountHolderName: vendorData.bankDetails?.accountHolderName || '',
        upiId: vendorData.bankDetails?.upiId || '',
      });
    }
  }, [vendorData]);

  const saveStore = useMutation({
    mutationFn: (body) => api.put('/vendors/me', body),
    onSuccess: () => { qc.invalidateQueries(['vendor-settings']); toast.success('Store updated'); },
  });

  const saveBank = useMutation({
    mutationFn: (body) => api.put('/vendors/me/bank', body),
    onSuccess: () => { qc.invalidateQueries(['vendor-settings']); toast.success('Bank details saved'); },
  });

  const saveProfile = useMutation({
    mutationFn: (body) => api.put('/auth/profile', body),
    onSuccess: () => toast.success('Profile updated'),
  });

  const s = (setFn) => (k) => (e) => setFn((o) => ({ ...o, [k]: e.target.value }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white">Settings</h1>
          <p className="text-sm text-gray-500 mt-1">Manage your store configuration</p>
        </div>
        <button
          onClick={() => {
            if (tab === 'store') saveStore.mutate({ ...store, socialLinks: { instagram: store.instagram, facebook: store.facebook } });
            if (tab === 'bank') saveBank.mutate(bank);
            if (tab === 'profile') saveProfile.mutate(profile);
          }}
          className="btn-primary flex items-center gap-2"
        >
          <FiSave size={16} /> Save Changes
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="lg:w-48 flex lg:flex-col gap-1">
          <Tab active={tab === 'store'} onClick={() => setTab('store')} icon={FiStore} label="Store" />
          <Tab active={tab === 'bank'} onClick={() => setTab('bank')} icon={FiCreditCard} label="Bank Details" />
          <Tab active={tab === 'profile'} onClick={() => setTab('profile')} icon={FiUser} label="Profile" />
        </div>

        <div className="flex-1">
          {tab === 'store' && (
            <div className="card p-6 space-y-4">
              <h3 className="font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-3">Store Information</h3>
              <Field label="Store Name">
                <input className="input w-full" value={store.storeName || ''} onChange={s(setStore)('storeName')} />
              </Field>
              <Field label="Description">
                <textarea className="input w-full resize-none" rows={3} value={store.description || ''} onChange={s(setStore)('description')} />
              </Field>
              <Field label="Logo URL" hint="Square image, min 200x200">
                <input className="input w-full" value={store.logo || ''} onChange={s(setStore)('logo')} placeholder="https://..." />
                {store.logo && <img src={store.logo} alt="" className="w-16 h-16 rounded-lg object-cover mt-2" />}
              </Field>
              <Field label="Cover Image URL">
                <input className="input w-full" value={store.coverImage || ''} onChange={s(setStore)('coverImage')} placeholder="https://..." />
              </Field>
              <Field label="Website">
                <input className="input w-full" value={store.website || ''} onChange={s(setStore)('website')} placeholder="https://mystore.com" />
              </Field>
              <Field label="Instagram">
                <input className="input w-full" value={store.instagram || ''} onChange={s(setStore)('instagram')} placeholder="@handle" />
              </Field>
              <Field label="Facebook">
                <input className="input w-full" value={store.facebook || ''} onChange={s(setStore)('facebook')} placeholder="facebook.com/page" />
              </Field>
              <Field label="Return Policy">
                <textarea className="input w-full resize-none" rows={3} value={store.returnPolicy || ''} onChange={s(setStore)('returnPolicy')} placeholder="Describe your return policy..." />
              </Field>
              <Field label="Shipping Policy">
                <textarea className="input w-full resize-none" rows={3} value={store.shippingPolicy || ''} onChange={s(setStore)('shippingPolicy')} placeholder="Describe your shipping policy..." />
              </Field>
            </div>
          )}

          {tab === 'bank' && (
            <div className="card p-6 space-y-4">
              <h3 className="font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-3">Bank Details</h3>
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3 text-sm text-blue-700 dark:text-blue-400">
                Bank details are used for vendor settlement payouts. Ensure accuracy.
              </div>
              <Field label="Account Holder Name">
                <input className="input w-full" value={bank.accountHolderName || ''} onChange={s(setBank)('accountHolderName')} />
              </Field>
              <Field label="Account Number">
                <input className="input w-full" value={bank.accountNumber || ''} onChange={s(setBank)('accountNumber')} />
              </Field>
              <Field label="IFSC Code">
                <input className="input w-full uppercase" value={bank.ifscCode || ''} onChange={(e) => setBank((b) => ({ ...b, ifscCode: e.target.value.toUpperCase() }))} placeholder="SBIN0001234" />
              </Field>
              <Field label="Bank Name">
                <input className="input w-full" value={bank.bankName || ''} onChange={s(setBank)('bankName')} placeholder="State Bank of India" />
              </Field>
              <Field label="UPI ID" hint="Optional, for UPI withdrawals">
                <input className="input w-full" value={bank.upiId || ''} onChange={s(setBank)('upiId')} placeholder="name@upi" />
              </Field>
            </div>
          )}

          {tab === 'profile' && (
            <ProfileTab />
          )}
        </div>
      </div>
    </div>
  );
}

function ProfileTab() {
  const { data } = useQuery({
    queryKey: ['vendor-me-profile'],
    queryFn: () => api.get('/auth/me').then((r) => r.data.data),
  });
  const [form, setForm] = useState({ firstName: '', lastName: '', phone: '' });
  const [pwd, setPwd] = useState({ current: '', newPass: '', confirm: '' });

  useEffect(() => {
    if (data) setForm({ firstName: data.firstName || '', lastName: data.lastName || '', phone: data.phone || '' });
  }, [data]);

  const updateProfile = useMutation({
    mutationFn: (body) => api.put('/auth/profile', body),
    onSuccess: () => toast.success('Profile updated'),
  });
  const changePassword = useMutation({
    mutationFn: (body) => api.put('/auth/change-password', body),
    onSuccess: () => { toast.success('Password changed'); setPwd({ current: '', newPass: '', confirm: '' }); },
  });

  return (
    <div className="space-y-4">
      <div className="card p-6 space-y-4">
        <h3 className="font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-3">Personal Information</h3>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">First Name</label>
            <input className="input w-full" value={form.firstName} onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))} />
          </div>
          <div>
            <label className="label">Last Name</label>
            <input className="input w-full" value={form.lastName} onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))} />
          </div>
          <div className="col-span-2">
            <label className="label">Phone</label>
            <input className="input w-full" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
          </div>
        </div>
        <button onClick={() => updateProfile.mutate(form)} className="btn-primary">Update Profile</button>
      </div>

      <div className="card p-6 space-y-4">
        <h3 className="font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-3">Change Password</h3>
        <div>
          <label className="label">Current Password</label>
          <input className="input w-full" type="password" value={pwd.current} onChange={(e) => setPwd((p) => ({ ...p, current: e.target.value }))} />
        </div>
        <div>
          <label className="label">New Password</label>
          <input className="input w-full" type="password" value={pwd.newPass} onChange={(e) => setPwd((p) => ({ ...p, newPass: e.target.value }))} />
        </div>
        <div>
          <label className="label">Confirm Password</label>
          <input className="input w-full" type="password" value={pwd.confirm} onChange={(e) => setPwd((p) => ({ ...p, confirm: e.target.value }))} />
        </div>
        <button
          onClick={() => {
            if (pwd.newPass !== pwd.confirm) return toast.error('Passwords do not match');
            changePassword.mutate({ currentPassword: pwd.current, newPassword: pwd.newPass });
          }}
          className="btn-primary"
        >
          Change Password
        </button>
      </div>
    </div>
  );
}
