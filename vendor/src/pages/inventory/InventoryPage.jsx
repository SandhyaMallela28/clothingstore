import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FiSearch, FiEdit2, FiAlertTriangle } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../../services/api';

function StockModal({ product, onClose, onSave }) {
  const [stock, setStock] = useState(product.stock ?? 0);
  const [adjustment, setAdjustment] = useState(0);
  const [mode, setMode] = useState('set');

  const newStock = mode === 'set' ? Number(stock) : Number(product.stock) + Number(adjustment);

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-sm p-6 space-y-4">
        <h3 className="font-semibold text-gray-900 dark:text-white">Update Stock — {product.title}</h3>
        <div className="flex gap-2">
          <button onClick={() => setMode('set')} className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${mode === 'set' ? 'bg-brand text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'}`}>Set Exact</button>
          <button onClick={() => setMode('adjust')} className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${mode === 'adjust' ? 'bg-brand text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'}`}>Adjust ±</button>
        </div>
        {mode === 'set' ? (
          <div>
            <label className="label">New Stock Quantity</label>
            <input className="input w-full" type="number" min="0" value={stock} onChange={(e) => setStock(e.target.value)} />
          </div>
        ) : (
          <div>
            <label className="label">Adjustment (use negative to decrease)</label>
            <input className="input w-full" type="number" value={adjustment} onChange={(e) => setAdjustment(e.target.value)} />
            <p className="text-sm text-gray-500 mt-1">Current: {product.stock} → New: <strong>{Math.max(0, newStock)}</strong></p>
          </div>
        )}
        <div className="flex gap-3">
          <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button onClick={() => onSave(Math.max(0, newStock))} className="btn-primary flex-1">Update Stock</button>
        </div>
      </div>
    </div>
  );
}

export default function InventoryPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [editing, setEditing] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['vendor-inventory', search, filter],
    queryFn: () =>
      api.get('/vendors/me/inventory', { params: { search, filter } }).then((r) => r.data.data),
  });

  const updateStock = useMutation({
    mutationFn: ({ id, stock }) => api.patch(`/vendors/me/products/${id}/stock`, { stock }),
    onSuccess: () => { qc.invalidateQueries(['vendor-inventory']); toast.success('Stock updated'); setEditing(null); },
  });

  const products = data?.products || [];

  const lowStockCount = products.filter((p) => p.stock <= 10).length;
  const outOfStockCount = products.filter((p) => p.stock === 0).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white">Inventory</h1>
        <p className="text-sm text-gray-500 mt-1">Manage product stock levels</p>
      </div>

      {/* Alerts */}
      {(outOfStockCount > 0 || lowStockCount > 0) && (
        <div className="flex flex-col sm:flex-row gap-3">
          {outOfStockCount > 0 && (
            <div className="card p-4 flex items-center gap-3 border-l-4 border-red-400 flex-1">
              <FiAlertTriangle className="text-red-500 flex-shrink-0" />
              <div>
                <p className="font-medium text-gray-900 dark:text-white">{outOfStockCount} out of stock</p>
                <p className="text-xs text-gray-500">Restock immediately</p>
              </div>
            </div>
          )}
          {lowStockCount > 0 && (
            <div className="card p-4 flex items-center gap-3 border-l-4 border-orange-400 flex-1">
              <FiAlertTriangle className="text-orange-500 flex-shrink-0" />
              <div>
                <p className="font-medium text-gray-900 dark:text-white">{lowStockCount} low stock</p>
                <p className="text-xs text-gray-500">10 or fewer units remaining</p>
              </div>
            </div>
          )}
        </div>
      )}

      {editing && (
        <StockModal
          product={editing}
          onClose={() => setEditing(null)}
          onSave={(stock) => updateStock.mutate({ id: editing._id, stock })}
        />
      )}

      <div className="card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input className="input pl-9 w-full" placeholder="Search products..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="input" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All Products</option>
          <option value="out_of_stock">Out of Stock</option>
          <option value="low_stock">Low Stock (≤10)</option>
          <option value="in_stock">In Stock</option>
        </select>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-800/50">
              <tr className="text-left text-gray-500 dark:text-gray-400">
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">SKU</th>
                <th className="px-4 py-3 font-medium">Current Stock</th>
                <th className="px-4 py-3 font-medium">Reserved</th>
                <th className="px-4 py-3 font-medium">Available</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {isLoading
                ? Array.from({ length: 8 }).map((_, i) => (
                    <tr key={i}>{Array.from({ length: 7 }).map((__, j) => (
                      <td key={j} className="px-4 py-3"><div className="skeleton h-4 rounded" /></td>
                    ))}</tr>
                  ))
                : products.map((p) => {
                    const available = (p.stock || 0) - (p.reservedStock || 0);
                    return (
                      <tr key={p._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            {p.images?.[0]?.url ? (
                              <img src={p.images[0].url} alt="" className="w-8 h-8 rounded-lg object-cover flex-shrink-0" />
                            ) : (
                              <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-700 flex-shrink-0" />
                            )}
                            <span className="font-medium text-gray-900 dark:text-white truncate max-w-[160px]">{p.title}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-gray-500">{p.sku}</td>
                        <td className="px-4 py-3 font-bold text-gray-900 dark:text-white">{p.stock || 0}</td>
                        <td className="px-4 py-3 text-orange-500">{p.reservedStock || 0}</td>
                        <td className="px-4 py-3">
                          <span className={available <= 0 ? 'text-red-600 font-bold' : available <= 10 ? 'text-orange-500 font-medium' : 'text-green-600'}>
                            {available}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          {available <= 0 ? (
                            <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-700">Out of Stock</span>
                          ) : available <= 10 ? (
                            <span className="text-xs px-2 py-0.5 rounded-full bg-orange-100 text-orange-700">Low Stock</span>
                          ) : (
                            <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700">In Stock</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button onClick={() => setEditing(p)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 transition-colors">
                            <FiEdit2 size={14} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
