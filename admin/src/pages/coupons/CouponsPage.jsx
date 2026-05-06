import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FiPlus, FiTrash2, FiEdit2, FiCopy, FiToggleLeft, FiToggleRight } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../../services/api';
import dayjs from 'dayjs';

function CouponModal({ coupon, onClose, onSave }) {
  const [form, setForm] = useState(coupon || {
    code: '', type: 'percentage', value: '', minOrderAmount: '', maxDiscount: '',
    usageLimit: '', expiresAt: '', isActive: true, description: '',
  });
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md p-6 space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{coupon ? 'Edit Coupon' : 'Create Coupon'}</h3>
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2">
            <label className="label">Code</label>
            <input className="input w-full uppercase" value={form.code} onChange={(e) => set('code', e.target.value.toUpperCase())} placeholder="SAVE20" />
          </div>
          <div>
            <label className="label">Type</label>
            <select className="input w-full" value={form.type} onChange={(e) => set('type', e.target.value)}>
              <option value="percentage">Percentage</option>
              <option value="fixed">Fixed Amount</option>
              <option value="free_shipping">Free Shipping</option>
            </select>
          </div>
          <div>
            <label className="label">Value {form.type === 'percentage' ? '(%)' : '(₹)'}</label>
            <input className="input w-full" type="number" value={form.value} onChange={(e) => set('value', e.target.value)} />
          </div>
          <div>
            <label className="label">Min Order (₹)</label>
            <input className="input w-full" type="number" value={form.minOrderAmount} onChange={(e) => set('minOrderAmount', e.target.value)} />
          </div>
          {form.type === 'percentage' && (
            <div>
              <label className="label">Max Discount (₹)</label>
              <input className="input w-full" type="number" value={form.maxDiscount} onChange={(e) => set('maxDiscount', e.target.value)} />
            </div>
          )}
          <div>
            <label className="label">Usage Limit</label>
            <input className="input w-full" type="number" value={form.usageLimit} onChange={(e) => set('usageLimit', e.target.value)} />
          </div>
          <div>
            <label className="label">Expires At</label>
            <input className="input w-full" type="date" value={form.expiresAt ? dayjs(form.expiresAt).format('YYYY-MM-DD') : ''} onChange={(e) => set('expiresAt', e.target.value)} />
          </div>
          <div className="col-span-2">
            <label className="label">Description</label>
            <input className="input w-full" value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="Optional description" />
          </div>
          <div className="col-span-2 flex items-center gap-2">
            <input type="checkbox" id="active" checked={form.isActive} onChange={(e) => set('isActive', e.target.checked)} className="rounded" />
            <label htmlFor="active" className="text-sm text-gray-700 dark:text-gray-300">Active</label>
          </div>
        </div>
        <div className="flex gap-3 pt-2">
          <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button onClick={() => onSave(form)} className="btn-primary flex-1">Save</button>
        </div>
      </div>
    </div>
  );
}

export default function CouponsPage() {
  const qc = useQueryClient();
  const [modal, setModal] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-coupons'],
    queryFn: () => api.get('/admin/coupons').then((r) => r.data.data),
  });

  const create = useMutation({
    mutationFn: (body) => api.post('/admin/coupons', body),
    onSuccess: () => { qc.invalidateQueries(['admin-coupons']); toast.success('Coupon created'); setModal(null); },
  });
  const update = useMutation({
    mutationFn: ({ id, ...body }) => api.put(`/admin/coupons/${id}`, body),
    onSuccess: () => { qc.invalidateQueries(['admin-coupons']); toast.success('Coupon updated'); setModal(null); },
  });
  const del = useMutation({
    mutationFn: (id) => api.delete(`/admin/coupons/${id}`),
    onSuccess: () => { qc.invalidateQueries(['admin-coupons']); toast.success('Coupon deleted'); },
  });
  const toggle = useMutation({
    mutationFn: ({ id, isActive }) => api.patch(`/admin/coupons/${id}`, { isActive: !isActive }),
    onSuccess: () => qc.invalidateQueries(['admin-coupons']),
  });

  const handleSave = (form) => {
    if (modal._id) update.mutate({ id: modal._id, ...form });
    else create.mutate(form);
  };

  const coupons = data?.coupons || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white">Coupons</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{coupons.length} coupons</p>
        </div>
        <button onClick={() => setModal({})} className="btn-primary flex items-center gap-2">
          <FiPlus size={16} /> New Coupon
        </button>
      </div>

      {modal !== null && (
        <CouponModal coupon={modal._id ? modal : null} onClose={() => setModal(null)} onSave={handleSave} />
      )}

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-800/50">
              <tr className="text-left text-gray-500 dark:text-gray-400">
                <th className="px-4 py-3 font-medium">Code</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium">Value</th>
                <th className="px-4 py-3 font-medium">Min Order</th>
                <th className="px-4 py-3 font-medium">Used / Limit</th>
                <th className="px-4 py-3 font-medium">Expires</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {isLoading
                ? Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}>{Array.from({ length: 8 }).map((__, j) => (
                      <td key={j} className="px-4 py-3"><div className="skeleton h-4 rounded" /></td>
                    ))}</tr>
                  ))
                : coupons.map((c) => (
                    <tr key={c._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <code className="font-mono font-bold text-brand">{c.code}</code>
                          <button
                            onClick={() => { navigator.clipboard.writeText(c.code); toast.success('Copied!'); }}
                            className="text-gray-400 hover:text-gray-600"
                          >
                            <FiCopy size={13} />
                          </button>
                        </div>
                        {c.description && <p className="text-xs text-gray-400 mt-0.5">{c.description}</p>}
                      </td>
                      <td className="px-4 py-3 capitalize text-gray-600 dark:text-gray-400">{c.type?.replace('_', ' ')}</td>
                      <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">
                        {c.type === 'percentage' ? `${c.value}%` : c.type === 'fixed' ? `₹${c.value}` : 'Free'}
                        {c.maxDiscount ? <span className="text-xs text-gray-400 ml-1">(max ₹{c.maxDiscount})</span> : null}
                      </td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{c.minOrderAmount ? `₹${c.minOrderAmount}` : '—'}</td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                        {c.usageCount || 0} / {c.usageLimit || '∞'}
                      </td>
                      <td className="px-4 py-3 text-gray-500 text-xs">
                        {c.expiresAt ? (
                          <span className={dayjs(c.expiresAt).isBefore(dayjs()) ? 'text-red-500' : ''}>
                            {dayjs(c.expiresAt).format('DD MMM YYYY')}
                          </span>
                        ) : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <button onClick={() => toggle.mutate({ id: c._id, isActive: c.isActive })}>
                          {c.isActive
                            ? <FiToggleRight size={22} className="text-green-500" />
                            : <FiToggleLeft size={22} className="text-gray-400" />}
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => setModal(c)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 transition-colors">
                            <FiEdit2 size={14} />
                          </button>
                          <button
                            onClick={() => { if (confirm('Delete coupon?')) del.mutate(c._id); }}
                            className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 transition-colors"
                          >
                            <FiTrash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
