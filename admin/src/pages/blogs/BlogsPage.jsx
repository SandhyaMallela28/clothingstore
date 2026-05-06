import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FiPlus, FiTrash2, FiEdit2, FiEye, FiFileText } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../../services/api';
import dayjs from 'dayjs';

function BlogModal({ blog, onClose, onSave }) {
  const [form, setForm] = useState(blog || {
    title: '', slug: '', excerpt: '', content: '', coverImage: '',
    tags: '', status: 'draft', category: '',
  });
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const autoSlug = (title) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-2xl p-6 space-y-4 my-8">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{blog ? 'Edit Post' : 'New Post'}</h3>
        <div className="space-y-3">
          <div>
            <label className="label">Title</label>
            <input
              className="input w-full"
              value={form.title}
              onChange={(e) => { set('title', e.target.value); if (!blog) set('slug', autoSlug(e.target.value)); }}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Slug</label>
              <input className="input w-full" value={form.slug} onChange={(e) => set('slug', e.target.value)} />
            </div>
            <div>
              <label className="label">Category</label>
              <input className="input w-full" value={form.category} onChange={(e) => set('category', e.target.value)} placeholder="Fashion, Style, etc." />
            </div>
          </div>
          <div>
            <label className="label">Cover Image URL</label>
            <input className="input w-full" value={form.coverImage} onChange={(e) => set('coverImage', e.target.value)} placeholder="https://..." />
          </div>
          <div>
            <label className="label">Excerpt</label>
            <textarea
              className="input w-full resize-none"
              rows={2}
              value={form.excerpt}
              onChange={(e) => set('excerpt', e.target.value)}
              placeholder="Short description..."
            />
          </div>
          <div>
            <label className="label">Content (HTML / Markdown)</label>
            <textarea
              className="input w-full resize-none font-mono text-xs"
              rows={8}
              value={form.content}
              onChange={(e) => set('content', e.target.value)}
              placeholder="Write your content here..."
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Tags (comma separated)</label>
              <input className="input w-full" value={form.tags} onChange={(e) => set('tags', e.target.value)} placeholder="fashion, sale, new" />
            </div>
            <div>
              <label className="label">Status</label>
              <select className="input w-full" value={form.status} onChange={(e) => set('status', e.target.value)}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>
        </div>
        <div className="flex gap-3 pt-2">
          <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button onClick={() => onSave({ ...form, tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean) })} className="btn-primary flex-1">Save</button>
        </div>
      </div>
    </div>
  );
}

export default function BlogsPage() {
  const qc = useQueryClient();
  const [modal, setModal] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-blogs'],
    queryFn: () => api.get('/admin/blogs').then((r) => r.data.data),
  });

  const create = useMutation({
    mutationFn: (body) => api.post('/admin/blogs', body),
    onSuccess: () => { qc.invalidateQueries(['admin-blogs']); toast.success('Post created'); setModal(null); },
  });
  const update = useMutation({
    mutationFn: ({ id, ...body }) => api.put(`/admin/blogs/${id}`, body),
    onSuccess: () => { qc.invalidateQueries(['admin-blogs']); toast.success('Post updated'); setModal(null); },
  });
  const del = useMutation({
    mutationFn: (id) => api.delete(`/admin/blogs/${id}`),
    onSuccess: () => { qc.invalidateQueries(['admin-blogs']); toast.success('Post deleted'); },
  });

  const handleSave = (form) => {
    if (modal?._id) update.mutate({ id: modal._id, ...form });
    else create.mutate(form);
  };

  const blogs = data?.blogs || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white">Blog Posts</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{blogs.length} posts</p>
        </div>
        <button onClick={() => setModal({})} className="btn-primary flex items-center gap-2">
          <FiPlus size={16} /> New Post
        </button>
      </div>

      {modal !== null && (
        <BlogModal
          blog={modal?._id ? { ...modal, tags: modal.tags?.join(', ') || '' } : null}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-56 rounded-xl" />)}
        </div>
      ) : blogs.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <FiFileText size={40} className="mx-auto mb-3 opacity-40" />
          <p>No blog posts yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {blogs.map((b) => (
            <div key={b._id} className={`card overflow-hidden flex flex-col ${b.status !== 'published' ? 'opacity-70' : ''}`}>
              {b.coverImage ? (
                <img src={b.coverImage} alt={b.title} className="w-full h-36 object-cover" />
              ) : (
                <div className="w-full h-36 bg-gradient-to-br from-brand/10 to-purple-100 dark:from-brand/20 dark:to-purple-900/20 flex items-center justify-center">
                  <FiFileText size={28} className="text-brand/40" />
                </div>
              )}
              <div className="p-4 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="font-semibold text-gray-900 dark:text-white text-sm leading-snug line-clamp-2">{b.title}</h3>
                  <span className={`text-xs px-2 py-0.5 rounded-full flex-shrink-0 capitalize ${
                    b.status === 'published' ? 'bg-green-100 text-green-700' :
                    b.status === 'draft' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-gray-100 text-gray-500'
                  }`}>{b.status}</span>
                </div>
                {b.excerpt && <p className="text-xs text-gray-500 line-clamp-2 flex-1">{b.excerpt}</p>}
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
                  <span className="text-xs text-gray-400">{dayjs(b.createdAt).format('DD MMM YYYY')}</span>
                  <div className="flex gap-1">
                    {b.slug && (
                      <a href={`/blog/${b.slug}`} target="_blank" rel="noreferrer" className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 transition-colors">
                        <FiEye size={14} />
                      </a>
                    )}
                    <button onClick={() => setModal(b)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 transition-colors">
                      <FiEdit2 size={14} />
                    </button>
                    <button
                      onClick={() => { if (confirm('Delete post?')) del.mutate(b._id); }}
                      className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 transition-colors"
                    >
                      <FiTrash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
