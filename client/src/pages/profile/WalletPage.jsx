import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FiDollarSign, FiArrowUpRight, FiArrowDownLeft, FiPlus, FiClock, FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../../services/api';
import dayjs from 'dayjs';

const TYPE_CONFIG = {
  credit:   { label: 'Credit',   icon: FiArrowDownLeft,  cls: 'text-green-600',  bg: 'bg-green-50 dark:bg-green-900/20' },
  debit:    { label: 'Debit',    icon: FiArrowUpRight,   cls: 'text-red-500',    bg: 'bg-red-50 dark:bg-red-900/20' },
  refund:   { label: 'Refund',   icon: FiArrowDownLeft,  cls: 'text-blue-600',   bg: 'bg-blue-50 dark:bg-blue-900/20' },
  cashback: { label: 'Cashback', icon: FiArrowDownLeft,  cls: 'text-purple-600', bg: 'bg-purple-50 dark:bg-purple-900/20' },
};

const TOP_UP_AMOUNTS = [100, 250, 500, 1000, 2000, 5000];

export default function WalletPage() {
  const qc = useQueryClient();
  const [filter, setFilter]     = useState('all');
  const [showTopUp, setShowTopUp] = useState(false);
  const [topUpAmt, setTopUpAmt]  = useState('');

  const { data: wallet, isLoading: walletLoading } = useQuery({
    queryKey: ['wallet'],
    queryFn: () => api.get('/wallet').then((r) => r.data.data),
  });

  const { data: txData, isLoading: txLoading } = useQuery({
    queryKey: ['wallet-tx', filter],
    queryFn: () => api.get('/wallet/transactions', { params: { type: filter === 'all' ? undefined : filter, limit: 50 } }).then((r) => r.data.data),
  });

  const topUp = useMutation({
    mutationFn: (amount) => api.post('/wallet/topup', { amount }),
    onSuccess: () => {
      qc.invalidateQueries(['wallet']);
      qc.invalidateQueries(['wallet-tx']);
      toast.success('Wallet topped up!');
      setShowTopUp(false);
      setTopUpAmt('');
    },
    onError: (err) => toast.error(err?.response?.data?.message || 'Top-up failed'),
  });

  const transactions = txData?.transactions || [];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div>
        <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <FiDollarSign className="text-primary-600" size={22} /> My Wallet
        </h1>
        <p className="text-gray-500 text-sm mt-1">Manage your wallet balance and transactions</p>
      </div>

      {/* Balance card */}
      <div className="bg-gradient-to-br from-primary-600 via-primary-700 to-purple-700 rounded-2xl p-8 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10" />
        <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-white/5" />
        <div className="absolute -bottom-8 -left-8 w-32 h-32 rounded-full bg-white/5" />
        <div className="relative">
          <p className="text-white/70 text-sm mb-1">Available Balance</p>
          {walletLoading ? (
            <div className="h-12 w-48 bg-white/20 rounded-xl animate-pulse" />
          ) : (
            <p className="text-5xl font-bold tracking-tight">₹{(wallet?.balance || 0).toLocaleString('en-IN')}</p>
          )}
          <div className="flex items-center gap-4 mt-6">
            <button
              onClick={() => setShowTopUp(true)}
              className="flex items-center gap-2 bg-white text-primary-700 px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-white/90 transition-colors shadow-lg"
            >
              <FiPlus size={16} /> Add Money
            </button>
            <div className="text-sm text-white/70">
              <span>Last updated: {wallet?.updatedAt ? dayjs(wallet.updatedAt).format('DD MMM YYYY') : '—'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Credited', value: wallet?.totalCredited || 0, color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-900/20' },
          { label: 'Total Spent',    value: wallet?.totalDebited   || 0, color: 'text-red-500',   bg: 'bg-red-50 dark:bg-red-900/20' },
          { label: 'Cashback Earned', value: wallet?.cashbackEarned || 0, color: 'text-purple-600', bg: 'bg-purple-50 dark:bg-purple-900/20' },
        ].map(({ label, value, color, bg }) => (
          <div key={label} className={`${bg} rounded-2xl p-4 text-center`}>
            <p className={`text-lg font-bold ${color}`}>₹{Number(value).toLocaleString('en-IN')}</p>
            <p className="text-xs text-gray-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Transactions */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-700">
          <h3 className="font-semibold text-gray-900 dark:text-white">Transaction History</h3>
          <div className="flex gap-1.5">
            {['all', 'credit', 'debit', 'refund'].map((t) => (
              <button
                key={t}
                onClick={() => setFilter(t)}
                className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors capitalize ${filter === t ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {txLoading ? (
          <div className="p-5 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton h-16 rounded-xl" />)}
          </div>
        ) : transactions.length === 0 ? (
          <div className="py-16 text-center">
            <FiClock size={32} className="text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">No transactions yet</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-700">
            {transactions.map((tx) => {
              const cfg = TYPE_CONFIG[tx.type] || TYPE_CONFIG.credit;
              const Icon = cfg.icon;
              return (
                <div key={tx._id} className="flex items-center gap-4 p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                  <div className={`w-10 h-10 rounded-xl ${cfg.bg} flex items-center justify-center flex-shrink-0`}>
                    <Icon size={18} className={cfg.cls} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 dark:text-white text-sm truncate">{tx.description || cfg.label}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{dayjs(tx.createdAt).format('DD MMM YYYY, h:mm A')}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className={`font-bold ${tx.type === 'debit' ? 'text-red-500' : 'text-green-600'}`}>
                      {tx.type === 'debit' ? '-' : '+'}₹{Number(tx.amount).toLocaleString('en-IN')}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">Bal: ₹{Number(tx.balanceAfter || 0).toLocaleString('en-IN')}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Top-up modal */}
      {showTopUp && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md shadow-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-gray-900 dark:text-white text-lg">Add Money to Wallet</h3>
              <button onClick={() => { setShowTopUp(false); setTopUpAmt(''); }} className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                <FiX size={16} />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {TOP_UP_AMOUNTS.map((amt) => (
                <button
                  key={amt}
                  onClick={() => setTopUpAmt(String(amt))}
                  className={`py-2.5 rounded-xl text-sm font-semibold border transition-colors ${topUpAmt === String(amt) ? 'bg-primary-600 text-white border-primary-600' : 'border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-primary-400 hover:text-primary-600'}`}
                >
                  ₹{amt}
                </button>
              ))}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Or enter custom amount</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 font-medium">₹</span>
                <input
                  type="number"
                  min="10"
                  max="100000"
                  placeholder="Enter amount"
                  value={topUpAmt}
                  onChange={(e) => setTopUpAmt(e.target.value)}
                  className="w-full pl-8 pr-4 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>

            <button
              onClick={() => {
                const amount = parseInt(topUpAmt, 10);
                if (!amount || amount < 10) return toast.error('Minimum top-up is ₹10');
                if (amount > 100000) return toast.error('Maximum top-up is ₹1,00,000');
                topUp.mutate(amount);
              }}
              disabled={topUp.isLoading || !topUpAmt}
              className="w-full py-3 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 disabled:opacity-50 transition-colors"
            >
              {topUp.isLoading ? 'Processing...' : `Add ₹${topUpAmt || '0'} to Wallet`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
