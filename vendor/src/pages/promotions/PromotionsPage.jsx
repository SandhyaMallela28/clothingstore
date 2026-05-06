import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FiPlus, FiTrash2, FiTag } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../../services/api';
import dayjs from 'dayjs';

function PromoModal({ onClose, onSave }) {
  const [form, setForm] = useState({
    code: '', discountType: 'percentage', discountValue: '', minOrderAmount: '',
    usageLimit: '', expiresAt: '', description: '',
  });
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md p-6 space-y-4">
        <h3 className="font-semibold text-gray-900 dark:text-white">Create Promotion</h3>
        <div className="space-y-3">
          <div>
            <label className="label">Coupon Code</label>
            <input className="input w-full uppercase" value={form.code} onChange={(e) => set('code', e.target.value.toUpperCase())} placeholder="STORE20" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Type</label>
              <select className="input w-full" value={form.discountType} onChange={(e) => set('discountType', e.target.value)}>
                <option value="percentage">Percentage</option>
                <option value="fixed">Fixed</option>
              </select>
            </div>
            <div>
              <label className="label">Value</label>
              <input className="input w-full" type="number" value={form.discountValue} onChange={(e) => set('discountValue', e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Min Order (₹)</label>
              <input className="input w-full" type="number" value={form.minOrderAmount} onChange={(e) => set('minOrderAmount', e.target.value)} />
            </div>
            <div>
              <label className="label">Usage Limit</label>
              <input className="input w-full" type="number" value={form.usageLimit} onChange={(e) => set('usageLimit', e.target.value)} />
            </div>
          </div>
          <div>
            <label className="label">Expires At</label>
            <input className="input w-full" type="date" value={form.expiresAt} onChange={(e) => set('expiresAt', e.target.value)} />
          </div>
          <div>
            <label className="label">Description</label>
            <input className="input w-full" value={form.description} onChange={(e) => set('description', e.target.value)} />
          </div>
        </div>
        <div className="flex gap-3">
          <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button onClick={() => onSave(form)} className="btn-primary flex-1">Create</button>
        </div>
      </div>
    </div>
  );
}

export default function PromotionsPage() {
  const qc = useQueryClient();
  const [showModal, setShowModal] = useState(false);

  const { data } = useQuery({
    queryKey: ['vendor-promotions'],
    queryFn: () => api.get('/vendors/me/coupons').then((r) => r.data.data),
  });

  const create = useMutation({
    mutationFn: (body) => api.post('/vendors/me/coupons', body),
    onSuccess: () => { qc.invalidateQueries(['vendor-promotions']); toast.success('Promotion created'); setShowModal(false); },
  });

  const del = useMutation({
    mutationFn: (id) => api.delete(`/vendors/me/coupons/${id}`),
    onSuccess: () => { qc.invalidateQueries(['vendor-promotions']); toast.success('Deleted'); },
  });

  const coupons = data?.coupons || [];

  return (
    <div className="space-y-6">
      {showModal && <PromoModal onClose={() => setShowModal(false)} onSave={(f) => create.mutate(f)} />}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white">Promotions</h1>
          <p className="text-sm text-gray-500 mt-1">Manage store-level coupons</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
          <FiPlus size={16} /> Create Coupon
        </button>
      </div>

      {coupons.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <FiTag size={40} className="mx-auto mb-3 opacity-40" />
          <p>No promotions yet. Create your first coupon!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {coupons.map((c) => (
            <div key={c._id} className="card p-4">
              <div className="flex items-start justify-between">
                <div>
                  <code className="text-lg font-bold font-mono text-brand">{c.code}</code>
                  {c.description && <p className="text-xs text-gray-500 mt-0.5">{c.description}</p>}
                </div>
                <button onClick={() => { if (confirm('Delete?')) del.mutate(c._id); }} className="text-red-400 hover:text-red-600 p-1">
                  <FiTrash2 size={14} />
                </button>
              </div>
              <div className="mt-3 space-y-1 text-sm">
                <p className="text-gray-700 dark:text-gray-300">
                  {c.discountType === 'percentage' ? `${c.discountValue}% off` : `₹${c.discountValue} off`}
                  {c.minOrderAmount ? ` on orders above ₹${c.minOrderAmount}` : ''}
                </p>
                <p className="text-gray-500 text-xs">Used: {c.usageCount || 0} / {c.usageLimit || '∞'}</p>
                {c.expiresAt && <p className="text-xs text-gray-400">Expires: {dayjs(c.expiresAt).format('DD MMM YYYY')}</p>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
