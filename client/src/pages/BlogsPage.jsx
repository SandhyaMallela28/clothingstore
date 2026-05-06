import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { FiSearch, FiCalendar, FiClock, FiArrowRight } from 'react-icons/fi';
import api from '../services/api';
import dayjs from 'dayjs';

export default function BlogsPage() {
  const [search, setSearch] = useState('');
  const [page, setPage]     = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['blogs', search, page],
    queryFn: () => api.get('/blogs', { params: { search, page, limit: 9, status: 'published' } }).then((r) => r.data.data),
    keepPreviousData: true,
  });

  const blogs   = data?.blogs || data?.docs || [];
  const pages   = data?.pages || data?.totalPages || 1;
  const total   = data?.total || data?.totalDocs || 0;
  const featured = blogs[0];
  const rest     = blogs.slice(1);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      {/* Header */}
      <div className="text-center space-y-3">
        <h1 className="text-3xl font-display font-bold text-gray-900 dark:text-white">Style Journal</h1>
        <p className="text-gray-500 max-w-xl mx-auto text-sm">Fashion tips, trend reports, outfit ideas and style inspiration for every occasion.</p>
        <div className="relative max-w-sm mx-auto mt-4">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input
            className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary-500"
            placeholder="Search articles..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-72 rounded-2xl" />)}
        </div>
      ) : blogs.length === 0 ? (
        <div className="text-center py-20 text-gray-400">No articles found</div>
      ) : (
        <>
          {/* Featured post */}
          {featured && page === 1 && !search && (
            <Link to={`/blogs/${featured.slug || featured._id}`} className="group block rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-all">
              <div className="grid grid-cols-1 md:grid-cols-2">
                <div className="aspect-video md:aspect-auto md:min-h-[280px] overflow-hidden bg-gray-100 dark:bg-gray-800">
                  {featured.coverImage
                    ? <img src={featured.coverImage} alt={featured.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    : <div className="w-full h-full bg-gradient-to-br from-primary-100 to-purple-100 dark:from-primary-900/30 dark:to-purple-900/30" />
                  }
                </div>
                <div className="p-8 flex flex-col justify-center bg-white dark:bg-gray-800">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="bg-primary-100 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400 text-xs font-semibold px-3 py-1 rounded-full">Featured</span>
                    {featured.category && <span className="text-xs text-gray-400 capitalize">{featured.category}</span>}
                  </div>
                  <h2 className="text-xl font-display font-bold text-gray-900 dark:text-white group-hover:text-primary-600 transition-colors line-clamp-3 leading-snug">{featured.title}</h2>
                  {featured.excerpt && <p className="text-gray-500 text-sm mt-3 line-clamp-3">{featured.excerpt}</p>}
                  <div className="flex items-center gap-4 mt-6 text-xs text-gray-400">
                    <span className="flex items-center gap-1"><FiCalendar size={12} /> {dayjs(featured.publishedAt || featured.createdAt).format('DD MMM YYYY')}</span>
                    {featured.readTime && <span className="flex items-center gap-1"><FiClock size={12} /> {featured.readTime} min read</span>}
                  </div>
                </div>
              </div>
            </Link>
          )}

          {/* Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {(page === 1 && !search ? rest : blogs).map((blog) => (
              <Link key={blog._id} to={`/blogs/${blog.slug || blog._id}`} className="group bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-all">
                <div className="aspect-[16/9] overflow-hidden bg-gray-100 dark:bg-gray-700">
                  {blog.coverImage
                    ? <img src={blog.coverImage} alt={blog.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    : <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600" />
                  }
                </div>
                <div className="p-5">
                  {blog.category && <span className="text-xs text-primary-600 font-semibold uppercase tracking-wide">{blog.category}</span>}
                  <h3 className="font-display font-semibold text-gray-900 dark:text-white mt-1 line-clamp-2 leading-snug group-hover:text-primary-600 transition-colors">{blog.title}</h3>
                  {blog.excerpt && <p className="text-gray-500 text-xs mt-2 line-clamp-2">{blog.excerpt}</p>}
                  <div className="flex items-center justify-between mt-4 text-xs text-gray-400">
                    <span>{dayjs(blog.publishedAt || blog.createdAt).format('DD MMM YYYY')}</span>
                    <span className="flex items-center gap-1 text-primary-600 font-medium">Read <FiArrowRight size={12} /></span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {pages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              <button onClick={() => setPage((p) => p - 1)} disabled={page === 1} className="px-4 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-40 transition-colors">Prev</button>
              <span className="text-sm text-gray-500">Page {page} of {pages}</span>
              <button onClick={() => setPage((p) => p + 1)} disabled={page === pages} className="px-4 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-40 transition-colors">Next</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
