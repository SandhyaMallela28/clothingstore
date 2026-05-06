import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FiBell, FiPackage, FiTag, FiDollarSign, FiAlertCircle, FiCheckCircle, FiCheck, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../../services/api';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

const TYPE_ICON = {
  order:    { icon: FiPackage,      bg: 'bg-blue-50 dark:bg-blue-900/20',    cls: 'text-blue-600' },
  offer:    { icon: FiTag,          bg: 'bg-orange-50 dark:bg-orange-900/20', cls: 'text-orange-600' },
  payment:  { icon: FiDollarSign,   bg: 'bg-green-50 dark:bg-green-900/20',  cls: 'text-green-600' },
  alert:    { icon: FiAlertCircle,  bg: 'bg-red-50 dark:bg-red-900/20',      cls: 'text-red-500' },
  general:  { icon: FiBell,         bg: 'bg-gray-100 dark:bg-gray-700',      cls: 'text-gray-500' },
  success:  { icon: FiCheckCircle,  bg: 'bg-green-50 dark:bg-green-900/20',  cls: 'text-green-600' },
};

export default function NotificationsPage() {
  const qc = useQueryClient();
  const [filter, setFilter] = useState('all');

  const { data, isLoading } = useQuery({
    queryKey: ['notifications', filter],
    queryFn: () => api.get('/notifications', { params: { unreadOnly: filter === 'unread', limit: 50 } }).then((r) => r.data.data),
  });

  const markRead = useMutation({
    mutationFn: (id) => api.patch(`/notifications/${id}/read`),
    onSuccess: () => qc.invalidateQueries(['notifications']),
  });

  const markAllRead = useMutation({
    mutationFn: () => api.patch('/notifications/read-all'),
    onSuccess: () => { qc.invalidateQueries(['notifications']); toast.success('All notifications marked as read'); },
  });

  const deleteNotif = useMutation({
    mutationFn: (id) => api.delete(`/notifications/${id}`),
    onSuccess: () => { qc.invalidateQueries(['notifications']); toast.success('Notification deleted'); },
  });

  const notifications = data?.notifications || data || [];
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <FiBell className="text-primary-600" size={22} /> Notifications
            {unreadCount > 0 && <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">{unreadCount}</span>}
          </h1>
          <p className="text-gray-500 text-sm mt-1">{notifications.length} notification{notifications.length !== 1 ? 's' : ''}</p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={() => markAllRead.mutate()}
            disabled={markAllRead.isLoading}
            className="flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700 font-medium transition-colors"
          >
            <FiCheck size={14} /> Mark all as read
          </button>
        )}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl w-fit">
        {[{ key: 'all', label: 'All' }, { key: 'unread', label: 'Unread' }].map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`px-5 py-2 text-sm font-medium rounded-lg transition-colors ${filter === key ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        {isLoading ? (
          <div className="p-5 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton h-16 rounded-xl" />)}
          </div>
        ) : notifications.length === 0 ? (
          <div className="py-20 text-center">
            <div className="w-20 h-20 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
              <FiBell size={32} className="text-gray-300" />
            </div>
            <p className="font-semibold text-gray-900 dark:text-white mb-1">{filter === 'unread' ? 'All caught up!' : 'No notifications'}</p>
            <p className="text-gray-500 text-sm">{filter === 'unread' ? "You've read all your notifications" : "We'll notify you about orders, offers and more"}</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-700">
            {notifications.map((n) => {
              const cfg = TYPE_ICON[n.type] || TYPE_ICON.general;
              const Icon = cfg.icon;
              return (
                <div
                  key={n._id}
                  className={`flex items-start gap-4 p-4 transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/50 ${!n.isRead ? 'bg-blue-50/30 dark:bg-blue-900/5' : ''}`}
                >
                  <div className={`w-10 h-10 rounded-xl ${cfg.bg} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                    <Icon size={18} className={cfg.cls} />
                  </div>
                  <div className="flex-1 min-w-0" onClick={() => !n.isRead && markRead.mutate(n._id)} style={{ cursor: n.isRead ? 'default' : 'pointer' }}>
                    <div className="flex items-start justify-between gap-2">
                      <p className={`text-sm leading-snug ${!n.isRead ? 'font-semibold text-gray-900 dark:text-white' : 'text-gray-700 dark:text-gray-300'}`}>{n.title}</p>
                      {!n.isRead && <span className="w-2 h-2 rounded-full bg-primary-500 flex-shrink-0 mt-1.5" />}
                    </div>
                    {n.body && <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{n.body}</p>}
                    <p className="text-xs text-gray-400 mt-1.5">{dayjs(n.createdAt).fromNow()}</p>
                  </div>
                  <button
                    onClick={() => deleteNotif.mutate(n._id)}
                    className="w-7 h-7 rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center justify-center transition-colors flex-shrink-0 mt-0.5"
                  >
                    <FiTrash2 size={13} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
