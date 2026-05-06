import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FiMapPin, FiPlus, FiEdit2, FiTrash2, FiX, FiCheck, FiHome, FiBriefcase } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../../services/api';

const EMPTY = { name: '', phone: '', street: '', city: '', state: '', pincode: '', country: 'India', type: 'home', isDefault: false };

export default function AddressesPage() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing]   = useState(null);
  const [form, setForm]         = useState(EMPTY);

  const { data, isLoading } = useQuery({
    queryKey: ['addresses'],
    queryFn: () => api.get('/addresses').then((r) => r.data.data),
  });

  const save = useMutation({
    mutationFn: (body) => editing ? api.put(`/addresses/${editing}`, body) : api.post('/addresses', body),
    onSuccess: () => {
      qc.invalidateQueries(['addresses']);
      toast.success(editing ? 'Address updated' : 'Address added');
      closeForm();
    },
    onError: (err) => toast.error(err?.response?.data?.message || 'Failed to save address'),
  });

  const remove = useMutation({
    mutationFn: (id) => api.delete(`/addresses/${id}`),
    onSuccess: () => { qc.invalidateQueries(['addresses']); toast.success('Address deleted'); },
  });

  const setDefault = useMutation({
    mutationFn: (id) => api.patch(`/addresses/${id}/default`),
    onSuccess: () => { qc.invalidateQueries(['addresses']); toast.success('Default address updated'); },
  });

  const openAdd = () => { setForm(EMPTY); setEditing(null); setShowForm(true); };
  const openEdit = (addr) => { setForm({ name: addr.name, phone: addr.phone, street: addr.street, city: addr.city, state: addr.state, pincode: addr.pincode, country: addr.country || 'India', type: addr.type || 'home', isDefault: addr.isDefault }); setEditing(addr._id); setShowForm(true); };
  const closeForm = () => { setShowForm(false); setEditing(null); setForm(EMPTY); };

  const addresses = data?.addresses || data || [];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <FiMapPin className="text-primary-600" size={22} /> Saved Addresses
          </h1>
          <p className="text-gray-500 text-sm mt-1">{addresses.length} address{addresses.length !== 1 ? 'es' : ''} saved</p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-primary-700 transition-colors"
        >
          <FiPlus size={16} /> Add New
        </button>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-36 rounded-2xl" />)}
        </div>
      ) : addresses.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700">
          <div className="w-20 h-20 bg-primary-50 dark:bg-primary-900/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <FiMapPin size={32} className="text-primary-300" />
          </div>
          <h3 className="font-semibold text-gray-900 dark:text-white mb-2">No saved addresses</h3>
          <p className="text-gray-500 text-sm mb-6">Add an address to speed up checkout</p>
          <button onClick={openAdd} className="inline-flex items-center gap-2 bg-primary-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-primary-700 transition-colors">
            <FiPlus size={16} /> Add Address
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {addresses.map((addr) => (
            <div key={addr._id} className={`bg-white dark:bg-gray-800 rounded-2xl border-2 transition-all p-5 ${addr.isDefault ? 'border-primary-500' : 'border-gray-200 dark:border-gray-700'}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${addr.type === 'work' ? 'bg-blue-50 dark:bg-blue-900/20' : 'bg-green-50 dark:bg-green-900/20'}`}>
                    {addr.type === 'work' ? <FiBriefcase size={18} className="text-blue-600" /> : <FiHome size={18} className="text-green-600" />}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-gray-900 dark:text-white">{addr.name}</p>
                      <span className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-500 px-2 py-0.5 rounded-full capitalize">{addr.type || 'home'}</span>
                      {addr.isDefault && <span className="text-xs bg-primary-100 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400 px-2 py-0.5 rounded-full font-medium">Default</span>}
                    </div>
                    <address className="text-sm text-gray-600 dark:text-gray-400 not-italic mt-1 leading-relaxed">
                      <span>{addr.street}, {addr.city}</span><br />
                      <span>{addr.state} — {addr.pincode}</span><br />
                      <span className="text-gray-400">{addr.phone}</span>
                    </address>
                  </div>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  {!addr.isDefault && (
                    <button
                      onClick={() => setDefault.mutate(addr._id)}
                      title="Set as default"
                      className="w-8 h-8 rounded-xl bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-gray-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors"
                    >
                      <FiCheck size={14} />
                    </button>
                  )}
                  <button
                    onClick={() => openEdit(addr)}
                    className="w-8 h-8 rounded-xl bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                  >
                    <FiEdit2 size={14} />
                  </button>
                  <button
                    onClick={() => { if (confirm('Delete this address?')) remove.mutate(addr._id); }}
                    className="w-8 h-8 rounded-xl bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                  >
                    <FiTrash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-lg shadow-2xl p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-gray-900 dark:text-white text-lg">{editing ? 'Edit Address' : 'Add New Address'}</h3>
              <button onClick={closeForm} className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center hover:bg-gray-200 transition-colors">
                <FiX size={16} />
              </button>
            </div>

            {/* Address type */}
            <div className="flex gap-3">
              {['home', 'work', 'other'].map((t) => (
                <button
                  key={t}
                  onClick={() => setForm((f) => ({ ...f, type: t }))}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-medium border transition-colors capitalize ${form.type === t ? 'bg-primary-600 text-white border-primary-600' : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-primary-400'}`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4">
              {[
                { key: 'name',    label: 'Full Name',   span: 1 },
                { key: 'phone',   label: 'Phone',       span: 1 },
                { key: 'street',  label: 'Street Address', span: 2 },
                { key: 'city',    label: 'City',        span: 1 },
                { key: 'state',   label: 'State',       span: 1 },
                { key: 'pincode', label: 'Pincode',     span: 1 },
                { key: 'country', label: 'Country',     span: 1 },
              ].map(({ key, label, span }) => (
                <div key={key} className={span === 2 ? 'col-span-2' : ''}>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">{label}</label>
                  <input
                    className="w-full px-3 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    value={form[key]}
                    onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                    placeholder={label}
                  />
                </div>
              ))}
            </div>

            <label className="flex items-center gap-3 cursor-pointer">
              <div
                onClick={() => setForm((f) => ({ ...f, isDefault: !f.isDefault }))}
                className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-colors ${form.isDefault ? 'bg-primary-600 border-primary-600' : 'border-gray-300 dark:border-gray-600'}`}
              >
                {form.isDefault && <FiCheck size={11} className="text-white" />}
              </div>
              <span className="text-sm text-gray-700 dark:text-gray-300">Set as default address</span>
            </label>

            <div className="flex gap-3 pt-1">
              <button onClick={closeForm} className="flex-1 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">Cancel</button>
              <button
                onClick={() => {
                  const required = ['name', 'phone', 'street', 'city', 'state', 'pincode'];
                  if (required.some((k) => !form[k])) return toast.error('Please fill all required fields');
                  save.mutate(form);
                }}
                disabled={save.isLoading}
                className="flex-1 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 disabled:opacity-50 transition-colors"
              >
                {save.isLoading ? 'Saving...' : editing ? 'Update Address' : 'Save Address'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
