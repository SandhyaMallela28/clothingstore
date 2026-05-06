import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FiArrowLeft, FiCheckCircle, FiXCircle, FiSlash, FiMail, FiPhone, FiMapPin, FiPackage, FiDollarSign, FiStar } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../../services/api';
import dayjs from 'dayjs';

const STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-700',
  active: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
  suspended: 'bg-gray-100 text-gray-600',
};

function InfoRow({ label, value }) {
  return (
    <div className="flex justify-between py-2 border-b border-gray-100 dark:border-gray-700 last:border-0">
      <span className="text-sm text-gray-500 dark:text-gray-400">{label}</span>
      <span className="text-sm font-medium text-gray-900 dark:text-white">{value || '—'}</span>
    </div>
  );
}

export default function VendorDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: vendor, isLoading } = useQuery({
    queryKey: ['admin-vendor', id],
    queryFn: () => api.get(`/admin/vendors/${id}`).then((r) => r.data.data),
  });

  const { data: products } = useQuery({
    queryKey: ['vendor-products', id],
    queryFn: () => api.get(`/admin/vendors/${id}/products`, { params: { limit: 10 } }).then((r) => r.data.data),
    enabled: !!id,
  });

  const approve = useMutation({
    mutationFn: () => api.patch(`/admin/vendors/${id}/approve`),
    onSuccess: () => { qc.invalidateQueries(['admin-vendor', id]); toast.success('Vendor approved'); },
  });
  const reject = useMutation({
    mutationFn: (reason) => api.patch(`/admin/vendors/${id}/reject`, { reason }),
    onSuccess: () => { qc.invalidateQueries(['admin-vendor', id]); toast.success('Vendor rejected'); },
  });
  const suspend = useMutation({
    mutationFn: () => api.patch(`/admin/vendors/${id}/suspend`),
    onSuccess: () => { qc.invalidateQueries(['admin-vendor', id]); toast.success('Vendor suspended'); },
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-8 w-48 rounded" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-64 rounded-xl" />)}
        </div>
      </div>
    );
  }

  if (!vendor) return <div className="text-center py-20 text-gray-500">Vendor not found</div>;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
            <FiArrowLeft size={18} />
          </button>
          <div>
            <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white">{vendor.storeName}</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">Vendor #{vendor._id?.slice(-8)}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${STATUS_COLORS[vendor.status]}`}>
            {vendor.status}
          </span>
          {vendor.status === 'pending' && (
            <>
              <button
                onClick={() => approve.mutate()}
                disabled={approve.isLoading}
                className="btn-primary flex items-center gap-2 text-sm"
              >
                <FiCheckCircle size={15} /> Approve
              </button>
              <button
                onClick={() => {
                  const reason = prompt('Rejection reason:');
                  if (reason) reject.mutate(reason);
                }}
                disabled={reject.isLoading}
                className="btn-danger flex items-center gap-2 text-sm"
              >
                <FiXCircle size={15} /> Reject
              </button>
            </>
          )}
          {vendor.status === 'active' && (
            <button
              onClick={() => { if (confirm('Suspend this vendor?')) suspend.mutate(); }}
              disabled={suspend.isLoading}
              className="btn-danger flex items-center gap-2 text-sm"
            >
              <FiSlash size={15} /> Suspend
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Store Info */}
        <div className="card p-6 space-y-4">
          <div className="flex items-center gap-4">
            {vendor.logo ? (
              <img src={vendor.logo} alt="" className="w-16 h-16 rounded-xl object-cover" />
            ) : (
              <div className="w-16 h-16 rounded-xl bg-brand/10 flex items-center justify-center text-brand font-bold text-xl">
                {vendor.storeName?.[0]?.toUpperCase()}
              </div>
            )}
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white">{vendor.storeName}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2">{vendor.description}</p>
            </div>
          </div>
          {vendor.coverImage && (
            <img src={vendor.coverImage} alt="" className="w-full h-32 rounded-lg object-cover" />
          )}
          <div>
            <InfoRow label="Owner" value={`${vendor.user?.firstName} ${vendor.user?.lastName}`} />
            <InfoRow label="Email" value={vendor.user?.email} />
            <InfoRow label="Phone" value={vendor.user?.phone} />
            <InfoRow label="GST Number" value={vendor.gstNumber} />
            <InfoRow label="PAN Number" value={vendor.panNumber} />
            <InfoRow label="Commission" value={`${vendor.commissionRate || 10}%`} />
            <InfoRow label="Joined" value={dayjs(vendor.createdAt).format('DD MMM YYYY')} />
          </div>
        </div>

        {/* Stats */}
        <div className="space-y-4">
          {[
            { icon: FiPackage, label: 'Total Products', value: vendor.productCount || 0, color: 'bg-blue-500' },
            { icon: FiDollarSign, label: 'Total Revenue', value: `₹${(vendor.totalRevenue || 0).toLocaleString('en-IN')}`, color: 'bg-green-500' },
            { icon: FiStar, label: 'Average Rating', value: (vendor.rating || 0).toFixed(1), color: 'bg-yellow-500' },
          ].map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="card p-4 flex items-center gap-4">
              <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center`}>
                <Icon size={18} className="text-white" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{value}</p>
              </div>
            </div>
          ))}

          {/* Address */}
          {vendor.address && (
            <div className="card p-4">
              <div className="flex items-center gap-2 mb-3">
                <FiMapPin size={15} className="text-gray-400" />
                <h4 className="font-medium text-gray-900 dark:text-white text-sm">Business Address</h4>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {[vendor.address.street, vendor.address.city, vendor.address.state, vendor.address.pincode].filter(Boolean).join(', ')}
              </p>
            </div>
          )}

          {/* Bank Details */}
          {vendor.bankDetails?.accountNumber && (
            <div className="card p-4">
              <h4 className="font-medium text-gray-900 dark:text-white text-sm mb-3">Bank Details</h4>
              <InfoRow label="Account" value={`****${vendor.bankDetails.accountNumber.slice(-4)}`} />
              <InfoRow label="IFSC" value={vendor.bankDetails.ifscCode} />
              <InfoRow label="Bank" value={vendor.bankDetails.bankName} />
            </div>
          )}
        </div>

        {/* Recent Products */}
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Recent Products</h3>
          {products?.products?.length ? (
            <div className="space-y-3">
              {products.products.map((p) => (
                <div key={p._id} className="flex items-center gap-3">
                  {p.images?.[0]?.url ? (
                    <img src={p.images[0].url} alt="" className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-700 flex-shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{p.title}</p>
                    <p className="text-xs text-gray-500">₹{(p.price || 0).toLocaleString('en-IN')}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${
                    p.status === 'approved' ? 'bg-green-100 text-green-700' :
                    p.status === 'pending_review' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-gray-100 text-gray-600'
                  }`}>{p.status?.replace('_', ' ')}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500 text-center py-8">No products yet</p>
          )}
        </div>
      </div>
    </div>
  );
}
