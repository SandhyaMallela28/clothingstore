import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { FiSearch, FiFilter, FiCheckCircle, FiXCircle, FiEye, FiSlash } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../../services/api';
import dayjs from 'dayjs';

const STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  active: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  rejected: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  suspended: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400',
};

export default function VendorsPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-vendors', search, status, page],
    queryFn: () =>
      api.get('/admin/vendors', { params: { search, status, page, limit: 20 } }).then((r) => r.data.data),
    keepPreviousData: true,
  });

  const approve = useMutation({
    mutationFn: (id) => api.patch(`/admin/vendors/${id}/approve`),
    onSuccess: () => { qc.invalidateQueries(['admin-vendors']); toast.success('Vendor approved'); },
  });
  const reject = useMutation({
    mutationFn: ({ id, reason }) => api.patch(`/admin/vendors/${id}/reject`, { reason }),
    onSuccess: () => { qc.invalidateQueries(['admin-vendors']); toast.success('Vendor rejected'); },
  });
  const suspend = useMutation({
    mutationFn: (id) => api.patch(`/admin/vendors/${id}/suspend`),
    onSuccess: () => { qc.invalidateQueries(['admin-vendors']); toast.success('Vendor suspended'); },
  });

  const vendors = data?.vendors || [];
  const total = data?.total || 0;
  const pages = data?.pages || 1;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white">Vendors</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{total} total vendors</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input
            className="input pl-9 w-full"
            placeholder="Search by store name or email..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <div className="flex items-center gap-2">
          <FiFilter size={16} className="text-gray-400" />
          <select className="input" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="active">Active</option>
            <option value="rejected">Rejected</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-800/50">
              <tr className="text-left text-gray-500 dark:text-gray-400">
                <th className="px-4 py-3 font-medium">Vendor</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Products</th>
                <th className="px-4 py-3 font-medium">Revenue</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Joined</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {isLoading
                ? Array.from({ length: 8 }).map((_, i) => (
                    <tr key={i}>
                      {Array.from({ length: 7 }).map((__, j) => (
                        <td key={j} className="px-4 py-3"><div className="skeleton h-4 rounded w-full" /></td>
                      ))}
                    </tr>
                  ))
                : vendors.map((v) => (
                    <tr key={v._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {v.logo ? (
                            <img src={v.logo} alt="" className="w-8 h-8 rounded-lg object-cover" />
                          ) : (
                            <div className="w-8 h-8 rounded-lg bg-brand/10 flex items-center justify-center text-brand font-semibold text-xs">
                              {v.storeName?.[0]?.toUpperCase()}
                            </div>
                          )}
                          <span className="font-medium text-gray-900 dark:text-white">{v.storeName}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{v.user?.email}</td>
                      <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{v.productCount || 0}</td>
                      <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                        ₹{(v.totalRevenue || 0).toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${STATUS_COLORS[v.status] || STATUS_COLORS.pending}`}>
                          {v.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-500 dark:text-gray-400 text-xs">
                        {dayjs(v.createdAt).format('DD MMM YYYY')}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            to={`/vendors/${v._id}`}
                            className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 transition-colors"
                            title="View"
                          >
                            <FiEye size={15} />
                          </Link>
                          {v.status === 'pending' && (
                            <>
                              <button
                                onClick={() => approve.mutate(v._id)}
                                disabled={approve.isLoading}
                                className="p-1.5 rounded-lg hover:bg-green-50 dark:hover:bg-green-900/20 text-green-600 transition-colors"
                                title="Approve"
                              >
                                <FiCheckCircle size={15} />
                              </button>
                              <button
                                onClick={() => {
                                  const reason = prompt('Rejection reason:');
                                  if (reason) reject.mutate({ id: v._id, reason });
                                }}
                                disabled={reject.isLoading}
                                className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 transition-colors"
                                title="Reject"
                              >
                                <FiXCircle size={15} />
                              </button>
                            </>
                          )}
                          {v.status === 'active' && (
                            <button
                              onClick={() => { if (confirm('Suspend this vendor?')) suspend.mutate(v._id); }}
                              disabled={suspend.isLoading}
                              className="p-1.5 rounded-lg hover:bg-orange-50 dark:hover:bg-orange-900/20 text-orange-600 transition-colors"
                              title="Suspend"
                            >
                              <FiSlash size={15} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 dark:border-gray-700">
            <p className="text-sm text-gray-500">Page {page} of {pages}</p>
            <div className="flex gap-2">
              <button className="btn-secondary text-sm py-1" onClick={() => setPage((p) => p - 1)} disabled={page === 1}>Prev</button>
              <button className="btn-secondary text-sm py-1" onClick={() => setPage((p) => p + 1)} disabled={page === pages}>Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
