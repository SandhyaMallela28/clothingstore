import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { FiArrowLeft, FiUpload, FiX, FiPlus, FiTrash2, FiSave, FiEye } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../../services/api';

const CATEGORIES_MOCK = ['Men', 'Women', 'Kids', 'Accessories', 'Footwear', 'Sports'];

const EMPTY_FORM = {
  title: '', description: '', price: '', compareAtPrice: '', sku: '',
  stock: '', category: '', tags: '', status: 'draft',
  variants: [], attributes: {},
};

export default function ProductFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const fileRef = useRef();

  const [form, setForm]         = useState(EMPTY_FORM);
  const [images, setImages]     = useState([]);
  const [uploading, setUploading] = useState(false);
  const [tagInput, setTagInput] = useState('');

  const { data: product, isLoading } = useQuery({
    queryKey: ['vendor-product', id],
    queryFn: () => api.get(`/vendors/me/products/${id}`).then((r) => r.data.data),
    enabled: isEdit,
    onSuccess: (p) => {
      setForm({
        title: p.title || '',
        description: p.description || '',
        price: String(p.price || ''),
        compareAtPrice: String(p.compareAtPrice || ''),
        sku: p.sku || '',
        stock: String(p.stock || ''),
        category: p.category?._id || p.category || '',
        tags: (p.tags || []).join(', '),
        status: p.status || 'draft',
        variants: p.variants || [],
        attributes: p.attributes || {},
      });
      setImages(p.images || []);
    },
  });

  const { data: catData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.get('/categories').then((r) => r.data.data),
  });
  const categories = catData?.categories || catData || [];

  const save = useMutation({
    mutationFn: (body) => isEdit
      ? api.put(`/vendors/me/products/${id}`, body)
      : api.post('/vendors/me/products', body),
    onSuccess: (r) => {
      toast.success(isEdit ? 'Product updated' : 'Product created');
      navigate(`/products/${r.data.data._id}/edit`);
    },
    onError: (err) => toast.error(err?.response?.data?.message || 'Failed to save product'),
  });

  const handleImageUpload = async (files) => {
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append('image', file);
        const res = await api.post('/media/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        setImages((prev) => [...prev, { url: res.data.data.url, publicId: res.data.data.publicId }]);
      }
    } catch { toast.error('Image upload failed'); }
    setUploading(false);
  };

  const removeImage = (idx) => setImages((prev) => prev.filter((_, i) => i !== idx));

  const handleSubmit = (status) => {
    if (!form.title) return toast.error('Product title is required');
    if (!form.price || isNaN(form.price)) return toast.error('Valid price is required');
    if (!form.stock || isNaN(form.stock)) return toast.error('Valid stock quantity is required');

    save.mutate({
      ...form,
      price: Number(form.price),
      compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : undefined,
      stock: Number(form.stock),
      tags: form.tags ? form.tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
      images,
      status,
    });
  };

  if (isEdit && isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-24 rounded-xl" />)}
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/products')} className="w-9 h-9 rounded-xl border border-gray-200 dark:border-gray-700 flex items-center justify-center hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
            <FiArrowLeft size={16} />
          </button>
          <div>
            <h1 className="text-xl font-display font-bold text-gray-900 dark:text-white">{isEdit ? 'Edit Product' : 'Add New Product'}</h1>
            <p className="text-sm text-gray-500">{isEdit ? `Editing: ${product?.title}` : 'Fill in the details below'}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={() => handleSubmit('draft')} disabled={save.isLoading} className="btn-secondary flex items-center gap-2">
            <FiSave size={14} /> Save Draft
          </button>
          <button onClick={() => handleSubmit('pending_review')} disabled={save.isLoading} className="btn-primary flex items-center gap-2">
            {save.isLoading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <FiEye size={14} />}
            Submit for Review
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main form */}
        <div className="lg:col-span-2 space-y-5">
          {/* Basic info */}
          <div className="card p-5 space-y-4">
            <h3 className="font-semibold text-gray-900 dark:text-white">Basic Information</h3>
            <div>
              <label className="label">Product Title <span className="text-red-500">*</span></label>
              <input className="input w-full" placeholder="e.g. Men's Cotton T-Shirt" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
            </div>
            <div>
              <label className="label">Description</label>
              <textarea
                className="input w-full min-h-[140px] resize-y"
                placeholder="Describe your product — materials, fit, care instructions..."
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              />
            </div>
          </div>

          {/* Pricing */}
          <div className="card p-5 space-y-4">
            <h3 className="font-semibold text-gray-900 dark:text-white">Pricing & Inventory</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Selling Price (₹) <span className="text-red-500">*</span></label>
                <input type="number" min="0" className="input w-full" placeholder="0.00" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} />
              </div>
              <div>
                <label className="label">Compare At Price (₹)</label>
                <input type="number" min="0" className="input w-full" placeholder="Original / MRP" value={form.compareAtPrice} onChange={(e) => setForm((f) => ({ ...f, compareAtPrice: e.target.value }))} />
                <p className="text-xs text-gray-400 mt-1">Used to show discount. Leave blank if no discount.</p>
              </div>
              <div>
                <label className="label">SKU</label>
                <input className="input w-full" placeholder="e.g. TS-BLK-M" value={form.sku} onChange={(e) => setForm((f) => ({ ...f, sku: e.target.value }))} />
              </div>
              <div>
                <label className="label">Stock Quantity <span className="text-red-500">*</span></label>
                <input type="number" min="0" className="input w-full" placeholder="0" value={form.stock} onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))} />
              </div>
            </div>
          </div>

          {/* Images */}
          <div className="card p-5 space-y-4">
            <h3 className="font-semibold text-gray-900 dark:text-white">Product Images</h3>
            <div className="grid grid-cols-4 gap-3">
              {images.map((img, i) => (
                <div key={i} className="relative aspect-square rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-700 group">
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                  <button
                    onClick={() => removeImage(i)}
                    className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500"
                  >
                    <FiX size={11} />
                  </button>
                  {i === 0 && <span className="absolute bottom-1.5 left-1.5 text-xs bg-black/60 text-white px-1.5 py-0.5 rounded">Main</span>}
                </div>
              ))}
              <button
                onClick={() => fileRef.current?.click()}
                disabled={uploading || images.length >= 8}
                className="aspect-square rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-600 flex flex-col items-center justify-center gap-1 text-gray-400 hover:border-brand hover:text-brand transition-colors disabled:opacity-40"
              >
                {uploading ? <span className="w-5 h-5 border-2 border-brand/30 border-t-brand rounded-full animate-spin" /> : <FiUpload size={20} />}
                <span className="text-xs">{uploading ? 'Uploading...' : 'Add Image'}</span>
              </button>
            </div>
            <input ref={fileRef} type="file" multiple accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e.target.files)} />
            <p className="text-xs text-gray-400">Upload up to 8 images. First image is the main product image. Recommended: 800×800px or larger.</p>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          {/* Status */}
          <div className="card p-5 space-y-3">
            <h3 className="font-semibold text-gray-900 dark:text-white">Status</h3>
            <div className={`px-3 py-2 rounded-lg text-sm font-medium capitalize ${
              form.status === 'approved' ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400' :
              form.status === 'pending_review' ? 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400' :
              form.status === 'rejected' ? 'bg-red-50 dark:bg-red-900/20 text-red-600' :
              'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
            }`}>
              {form.status?.replace(/_/g, ' ')}
            </div>
            <p className="text-xs text-gray-400">
              {form.status === 'draft' && 'Save as draft to continue editing later.'}
              {form.status === 'pending_review' && 'Product is awaiting admin review.'}
              {form.status === 'approved' && 'Product is live and visible to customers.'}
              {form.status === 'rejected' && 'Product was rejected. Edit and resubmit.'}
            </p>
          </div>

          {/* Category & Tags */}
          <div className="card p-5 space-y-4">
            <h3 className="font-semibold text-gray-900 dark:text-white">Organization</h3>
            <div>
              <label className="label">Category</label>
              <select className="input w-full" value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}>
                <option value="">Select category</option>
                {(categories.length ? categories : CATEGORIES_MOCK.map((c) => ({ _id: c, name: c }))).map((cat) => (
                  <option key={cat._id} value={cat._id}>{cat.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Tags</label>
              <input
                className="input w-full"
                placeholder="cotton, summer, casual (comma separated)"
                value={form.tags}
                onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))}
              />
            </div>
          </div>

          {/* Variants quick info */}
          <div className="card p-5 space-y-3">
            <h3 className="font-semibold text-gray-900 dark:text-white">Variants</h3>
            <p className="text-xs text-gray-400">Add size, color or other variants to offer multiple options.</p>
            {[
              { key: 'sizes',  placeholder: 'S, M, L, XL, XXL' },
              { key: 'colors', placeholder: 'Red, Blue, Black' },
            ].map(({ key, placeholder }) => (
              <div key={key}>
                <label className="label capitalize">{key}</label>
                <input
                  className="input w-full"
                  placeholder={placeholder}
                  value={(form.attributes[key] || []).join(', ')}
                  onChange={(e) => setForm((f) => ({
                    ...f,
                    attributes: {
                      ...f.attributes,
                      [key]: e.target.value.split(',').map((v) => v.trim()).filter(Boolean),
                    },
                  }))}
                />
              </div>
            ))}
          </div>

          {/* Delete */}
          {isEdit && (
            <div className="card p-5 border-red-100 dark:border-red-900/30">
              <h3 className="font-semibold text-red-600 mb-2 text-sm">Danger Zone</h3>
              <button
                onClick={() => {
                  if (confirm('Delete this product permanently?')) {
                    api.delete(`/vendors/me/products/${id}`)
                      .then(() => { toast.success('Product deleted'); navigate('/products'); })
                      .catch(() => toast.error('Failed to delete'));
                  }
                }}
                className="w-full py-2.5 border border-red-200 dark:border-red-800 text-red-600 rounded-xl text-sm font-medium hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors flex items-center justify-center gap-2"
              >
                <FiTrash2 size={14} /> Delete Product
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
