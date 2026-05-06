import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FiSearch, FiFilter, FiLock, FiUnlock, FiUser } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../../services/api';
import dayjs from 'dayjs';

const ROLE_COLORS = {
  customer: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  vendor: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  admin: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  super_admin: 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400',
  support: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
};

export default function UsersPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', search, role, page],
    queryFn: () =>
      api.get('/admin/users', { params: { search, role, page, limit: 20 } }).then((r) => r.data.data),
    keepPreviousData: true,
  });

  const toggleLock = useMutation({
    mutationFn: ({ id, isLocked }) =>
      api.patch(`/admin/users/${id}/${isLocked ? 'unlock' : 'lock'}`),
    onSuccess: (_, { isLocked }) => {
      qc.invalidateQueries(['admin-users']);
      toast.success(isLocked ? 'User unlocked' : 'User locked');
    },
  });

  const changeRole = useMutation({
    mutationFn: ({ id, role }) => api.patch(`/admin/users/${id}/role`, { role }),
    onSuccess: () => { qc.invalidateQueries(['admin-users']); toast.success('Role updated'); },
  });

  const users = data?.users || [];
  const total = data?.total || 0;
  const pages = data?.pages || 1;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white">Users</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{total} registered users</p>
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input
            className="input pl-9 w-full"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <div className="flex items-center gap-2">
          <FiFilter size={16} className="text-gray-400" />
          <select className="input" value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }}>
            <option value="">All Roles</option>
            <option value="customer">Customer</option>
            <option value="vendor">Vendor</option>
            <option value="admin">Admin</option>
            <option value="support">Support</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-800/50">
              <tr className="text-left text-gray-500 dark:text-gray-400">
                <th className="px-4 py-3 font-medium">User</th>
                <th className="px-4 py-3 font-medium">Phone</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Orders</th>
                <th className="px-4 py-3 font-medium">Loyalty Pts</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Joined</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {isLoading
                ? Array.from({ length: 8 }).map((_, i) => (
                    <tr key={i}>{Array.from({ length: 8 }).map((__, j) => (
                      <td key={j} className="px-4 py-3"><div className="skeleton h-4 rounded" /></td>
                    ))}</tr>
                  ))
                : users.map((u) => (
                    <tr key={u._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {u.avatar ? (
                            <img src={u.avatar} alt="" className="w-8 h-8 rounded-full object-cover" />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-brand/10 flex items-center justify-center">
                              <FiUser size={14} className="text-brand" />
                            </div>
                          )}
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">{u.firstName} {u.lastName}</p>
                            <p className="text-xs text-gray-400">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{u.phone || '—'}</td>
                      <td className="px-4 py-3">
                        <select
                          className={`text-xs px-2 py-1 rounded-full font-medium border-0 cursor-pointer capitalize ${ROLE_COLORS[u.role] || 'bg-gray-100 text-gray-600'}`}
                          value={u.role}
                          onChange={(e) => changeRole.mutate({ id: u._id, role: e.target.value })}
                        >
                          {['customer', 'vendor', 'support', 'manager', 'admin'].map((r) => (
                            <option key={r} value={r}>{r}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{u.orderCount || 0}</td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{u.loyaltyPoints || 0}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-col gap-0.5">
                          <span className={`text-xs font-medium ${u.isActive ? 'text-green-600' : 'text-red-500'}`}>
                            {u.isActive ? 'Active' : 'Inactive'}
                          </span>
                          {u.isEmailVerified && <span className="text-xs text-gray-400">✓ Email verified</span>}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-500">{dayjs(u.createdAt).format('DD MMM YYYY')}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => toggleLock.mutate({ id: u._id, isLocked: u.isLocked })}
                            disabled={toggleLock.isLoading}
                            className={`p-1.5 rounded-lg transition-colors ${
                              u.isLocked
                                ? 'hover:bg-green-50 text-green-600 dark:hover:bg-green-900/20'
                                : 'hover:bg-orange-50 text-orange-600 dark:hover:bg-orange-900/20'
                            }`}
                            title={u.isLocked ? 'Unlock' : 'Lock'}
                          >
                            {u.isLocked ? <FiUnlock size={15} /> : <FiLock size={15} />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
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
