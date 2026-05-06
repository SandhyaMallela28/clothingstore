import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FiDollarSign, FiArrowDownCircle, FiClock, FiCheckCircle, FiXCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../../services/api';
import dayjs from 'dayjs';

function WithdrawModal({ balance, onClose, onSubmit }) {
  const [amount, setAmount] = useState('');
  const [upiId, setUpiId] = useState('');
  const [method, setMethod] = useState('bank');

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md p-6 space-y-4">
        <h3 className="font-semibold text-gray-900 dark:text-white">Request Withdrawal</h3>
        <p className="text-sm text-gray-500">Available balance: <strong className="text-green-600">₹{balance.toLocaleString('en-IN')}</strong></p>
        <div>
          <label className="label">Amount (₹)</label>
          <input
            className="input w-full"
            type="number"
            min="100"
            max={balance}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Minimum ₹100"
          />
        </div>
        <div>
          <label className="label">Withdrawal Method</label>
          <select className="input w-full" value={method} onChange={(e) => setMethod(e.target.value)}>
            <option value="bank">Bank Transfer</option>
            <option value="upi">UPI</option>
          </select>
        </div>
        {method === 'upi' && (
          <div>
            <label className="label">UPI ID</label>
            <input className="input w-full" value={upiId} onChange={(e) => setUpiId(e.target.value)} placeholder="name@upi" />
          </div>
        )}
        <div className="flex gap-3">
          <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button
            onClick={() => {
              if (!amount || Number(amount) < 100) return toast.error('Minimum withdrawal is ₹100');
              if (Number(amount) > balance) return toast.error('Insufficient balance');
              onSubmit({ amount: Number(amount), method, upiId });
            }}
            className="btn-primary flex-1"
          >
            Submit Request
          </button>
        </div>
      </div>
    </div>
  );
}

export default function WalletPage() {
  const qc = useQueryClient();
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [txPage, setTxPage] = useState(1);

  const { data: wallet } = useQuery({
    queryKey: ['vendor-wallet'],
    queryFn: () => api.get('/vendors/me/wallet').then((r) => r.data.data),
  });

  const { data: txData } = useQuery({
    queryKey: ['vendor-transactions', txPage],
    queryFn: () => api.get('/vendors/me/transactions', { params: { page: txPage, limit: 15 } }).then((r) => r.data.data),
    keepPreviousData: true,
  });

  const withdraw = useMutation({
    mutationFn: (body) => api.post('/vendors/me/withdrawals', body),
    onSuccess: () => {
      qc.invalidateQueries(['vendor-wallet']);
      toast.success('Withdrawal request submitted');
      setShowWithdraw(false);
    },
  });

  const transactions = txData?.transactions || [];

  return (
    <div className="space-y-6">
      {showWithdraw && (
        <WithdrawModal
          balance={wallet?.availableBalance || 0}
          onClose={() => setShowWithdraw(false)}
          onSubmit={(d) => withdraw.mutate(d)}
        />
      )}

      <div>
        <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white">Wallet</h1>
        <p className="text-sm text-gray-500 mt-1">Earnings and withdrawals</p>
      </div>

      {/* Balance cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total Earnings', value: wallet?.totalEarnings || 0, icon: FiDollarSign, color: 'bg-green-500' },
          { label: 'Available Balance', value: wallet?.availableBalance || 0, icon: FiCheckCircle, color: 'bg-brand' },
          { label: 'Pending Settlement', value: wallet?.pendingBalance || 0, icon: FiClock, color: 'bg-yellow-500' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="stat-card">
            <div className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center flex-shrink-0`}>
              <Icon size={20} className="text-white" />
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">₹{value.toLocaleString('en-IN')}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-end">
        <button
          onClick={() => setShowWithdraw(true)}
          disabled={!wallet?.availableBalance || wallet.availableBalance < 100}
          className="btn-primary flex items-center gap-2"
        >
          <FiArrowDownCircle size={16} /> Withdraw Funds
        </button>
      </div>

      {/* Transactions */}
      <div className="card p-6">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Transaction History</h3>
        {transactions.length === 0 ? (
          <p className="text-center text-gray-400 py-8">No transactions yet</p>
        ) : (
          <div className="space-y-3">
            {transactions.map((t) => (
              <div key={t._id} className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700 last:border-0">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${t.type === 'credit' ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30'}`}>
                    {t.type === 'credit'
                      ? <FiCheckCircle size={14} className="text-green-600" />
                      : <FiXCircle size={14} className="text-red-500" />}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{t.description}</p>
                    <p className="text-xs text-gray-400">{dayjs(t.createdAt).format('DD MMM YYYY, HH:mm')}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-semibold ${t.type === 'credit' ? 'text-green-600' : 'text-red-500'}`}>
                    {t.type === 'credit' ? '+' : '-'}₹{(t.amount || 0).toLocaleString('en-IN')}
                  </p>
                  <p className="text-xs text-gray-400">Bal: ₹{(t.balanceAfter || 0).toLocaleString('en-IN')}</p>
                </div>
              </div>
            ))}
          </div>
        )}
        {txData?.pages > 1 && (
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <p className="text-sm text-gray-500">Page {txPage} of {txData.pages}</p>
            <div className="flex gap-2">
              <button className="btn-secondary text-sm py-1" onClick={() => setTxPage((p) => p - 1)} disabled={txPage === 1}>Prev</button>
              <button className="btn-secondary text-sm py-1" onClick={() => setTxPage((p) => p + 1)} disabled={txPage === txData.pages}>Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
