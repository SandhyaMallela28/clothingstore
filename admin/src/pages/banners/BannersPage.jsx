import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FiPlus, FiTrash2, FiEdit2, FiImage } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../../services/api';

function BannerModal({ banner, onClose, onSave }) {
  const [form, setForm] = useState(banner || {
    title: '', subtitle: '', image: '', link: '', position: 'hero',
    isActive: true, order: 0,
  });
  const [uploading, setUploading] = useState(false);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleImage = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'banners');
      const res = await api.post('/media/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      set('image', res.data.data.url);
    } catch {
      toast.error('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-lg p-6 space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{banner ? 'Edit Banner' : 'Add Banner'}</h3>
        <div className="space-y-3">
          {/* Image upload */}
          <div>
            <label className="label">Banner Image</label>
            <div className="border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
              {form.image ? (
                <div className="relative group">
                  <img src={form.image} alt="" className="w-full h-40 object-cover" />
                  <label className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer text-white text-sm">
                    <FiImage size={20} className="mr-2" /> Change Image
                    <input type="file" accept="image/*" className="hidden" onChange={handleImage} />
                  </label>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center h-40 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                  <FiImage size={28} className="text-gray-300 mb-2" />
                  <span className="text-sm text-gray-400">{uploading ? 'Uploading...' : 'Click to upload'}</span>
                  <input type="file" accept="image/*" className="hidden" onChange={handleImage} disabled={uploading} />
                </label>
              )}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="label">Title</label>
              <input className="input w-full" value={form.title} onChange={(e) => set('title', e.target.value)} />
            </div>
            <div className="col-span-2">
              <label className="label">Subtitle</label>
              <input className="input w-full" value={form.subtitle} onChange={(e) => set('subtitle', e.target.value)} />
            </div>
            <div>
              <label className="label">Link URL</label>
              <input className="input w-full" value={form.link} onChange={(e) => set('link', e.target.value)} placeholder="/products?category=..." />
            </div>
            <div>
              <label className="label">Position</label>
              <select className="input w-full" value={form.position} onChange={(e) => set('position', e.target.value)}>
                <option value="hero">Hero</option>
                <option value="mid_page">Mid Page</option>
                <option value="sidebar">Sidebar</option>
                <option value="popup">Popup</option>
              </select>
            </div>
            <div>
              <label className="label">Order</label>
              <input className="input w-full" type="number" value={form.order} onChange={(e) => set('order', Number(e.target.value))} />
            </div>
            <div className="flex items-end gap-2 pb-1">
              <input type="checkbox" id="bannerActive" checked={form.isActive} onChange={(e) => set('isActive', e.target.checked)} className="rounded" />
              <label htmlFor="bannerActive" className="text-sm text-gray-700 dark:text-gray-300">Active</label>
            </div>
          </div>
        </div>
        <div className="flex gap-3 pt-2">
          <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button onClick={() => onSave(form)} disabled={uploading} className="btn-primary flex-1">Save</button>
        </div>
      </div>
    </div>
  );
}

export default function BannersPage() {
  const qc = useQueryClient();
  const [modal, setModal] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-banners'],
    queryFn: () => api.get('/admin/banners').then((r) => r.data.data),
  });

  const create = useMutation({
    mutationFn: (body) => api.post('/admin/banners', body),
    onSuccess: () => { qc.invalidateQueries(['admin-banners']); toast.success('Banner created'); setModal(null); },
  });
  const update = useMutation({
    mutationFn: ({ id, ...body }) => api.put(`/admin/banners/${id}`, body),
    onSuccess: () => { qc.invalidateQueries(['admin-banners']); toast.success('Banner updated'); setModal(null); },
  });
  const del = useMutation({
    mutationFn: (id) => api.delete(`/admin/banners/${id}`),
    onSuccess: () => { qc.invalidateQueries(['admin-banners']); toast.success('Banner deleted'); },
  });

  const handleSave = (form) => {
    if (modal?._id) update.mutate({ id: modal._id, ...form });
    else create.mutate(form);
  };

  const banners = data?.banners || [];

  const byPosition = banners.reduce((acc, b) => {
    if (!acc[b.position]) acc[b.position] = [];
    acc[b.position].push(b);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white">Banners</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Manage promotional banners</p>
        </div>
        <button onClick={() => setModal({})} className="btn-primary flex items-center gap-2">
          <FiPlus size={16} /> Add Banner
        </button>
      </div>

      {modal !== null && (
        <BannerModal banner={modal?._id ? modal : null} onClose={() => setModal(null)} onSave={handleSave} />
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-48 rounded-xl" />)}
        </div>
      ) : (
        Object.entries(byPosition).map(([pos, items]) => (
          <div key={pos}>
            <h3 className="font-semibold text-gray-700 dark:text-gray-300 mb-3 capitalize">{pos.replace('_', ' ')} Banners</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {items.map((b) => (
                <div key={b._id} className={`card overflow-hidden relative group ${!b.isActive ? 'opacity-60' : ''}`}>
                  {b.image ? (
                    <img src={b.image} alt={b.title} className="w-full h-40 object-cover" />
                  ) : (
                    <div className="w-full h-40 bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                      <FiImage size={32} className="text-gray-300" />
                    </div>
                  )}
                  <div className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="min-w-0">
                        <p className="font-medium text-gray-900 dark:text-white truncate">{b.title || 'Untitled'}</p>
                        {b.subtitle && <p className="text-sm text-gray-500 truncate">{b.subtitle}</p>}
                        {b.link && <p className="text-xs text-brand truncate mt-0.5">{b.link}</p>}
                      </div>
                      <div className="flex gap-1 ml-2">
                        <button onClick={() => setModal(b)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 transition-colors">
                          <FiEdit2 size={14} />
                        </button>
                        <button
                          onClick={() => { if (confirm('Delete banner?')) del.mutate(b._id); }}
                          className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 transition-colors"
                        >
                          <FiTrash2 size={14} />
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${b.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        {b.isActive ? 'Active' : 'Inactive'}
                      </span>
                      <span className="text-xs text-gray-400">Order: {b.order}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}

      {!isLoading && banners.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          <FiImage size={40} className="mx-auto mb-3 opacity-40" />
          <p>No banners yet. Add your first banner.</p>
        </div>
      )}
    </div>
  );
}
