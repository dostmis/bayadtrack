import { useState, useEffect, useCallback } from 'react';
import api from '../api/client';
import PaymentRow from '../components/PaymentRow';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import { IconSearch, IconReceipt } from '../utils/icons';

const DATE_FILTERS = [
  { label: 'All', value: 'all' },
  { label: 'Today', value: 'today' },
  { label: 'This Week', value: 'week' },
  { label: 'This Month', value: 'month' },
];

export default function PaymentHistory() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('all');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (dateFilter !== 'all') params.set('date', dateFilter);
      if (search.trim()) params.set('search', search.trim());
      const data = await api.get(`/payments?${params.toString()}`);
      setPayments(data.map(p => ({
        ...p,
        debtorName: p.debtor?.first_name + ' ' + p.debtor?.last_name,
        date: p.payment_date,
        time: p.payment_time?.substring(0, 5),
      })));
    } catch (err) {
      console.error('Failed to fetch payments:', err);
    } finally {
      setLoading(false);
    }
  }, [search, dateFilter]);

  useEffect(() => { fetchPayments(); }, [fetchPayments]);

  const handleEdit = async (paymentId, formData) => {
    await api.put(`/payments/${paymentId}`, formData);
    fetchPayments();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/payments/${deleteTarget.id}`);
      setDeleteTarget(null);
      fetchPayments();
    } catch (err) {
      console.error('Failed to delete payment:', err);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div>
        <h2 className="text-xl font-heading font-bold text-slate-800 dark:text-slate-100 md:text-2xl">Payment History</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">{payments.length} payments shown</p>
      </div>
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by debtor name..." className="input-field pl-9" />
        </div>
        <div className="flex gap-1.5">
          {DATE_FILTERS.map((f) => (
            <button key={f.value} onClick={() => setDateFilter(f.value)}
              className={`px-3 py-2 rounded-lg text-xs font-heading font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer min-h-[36px] focus:outline-none focus:ring-2 focus:ring-brand-500
                ${dateFilter === f.value ? 'bg-brand-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800'}`}>
              {f.label}
            </button>
          ))}
        </div>
      </div>
      {loading ? (
        <div className="space-y-2">{[...Array(6)].map((_, i) => <div key={i} className="h-16 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />)}</div>
      ) : payments.length === 0 ? (
        <EmptyState icon={IconReceipt} title="No payments found"
          description={search || dateFilter !== 'all' ? 'Try changing your filters.' : 'No payments have been recorded yet.'} />
      ) : (
        <div className="card p-0 overflow-hidden">
          <div className="divide-y divide-slate-50 dark:divide-slate-800">
            {payments.map((payment) => (
              <div key={payment.id} className="px-5 py-3">
                <PaymentRow
                  payment={payment}
                  onEdit={handleEdit}
                  onDelete={(p) => setDeleteTarget(p)}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Payment"
        message={deleteTarget
          ? `Delete this payment of ${new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(deleteTarget.amount)} by ${deleteTarget.debtorName}? This cannot be undone.`
          : ''}
        confirmLabel="Delete Payment"
        variant="danger"
      />
    </div>
  );
}
