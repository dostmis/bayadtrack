import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/client';
import { PHP, DATE_FULL } from '../utils/format';
import StatusBadge from '../components/StatusBadge';
import ProgressBar from '../components/ProgressBar';
import PaymentRow from '../components/PaymentRow';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import RecordPayment from './RecordPayment';
import {
  IconChevronLeft, IconEdit, IconDollar, IconPhone, IconMapPin,
  IconCalendar, IconReceipt, IconArchive, IconUnarchive, IconTrash,
} from '../utils/icons';

export default function DebtorProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [debtor, setDebtor] = useState(null);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [editPaymentTarget, setEditPaymentTarget] = useState(null);
  const [deletePaymentTarget, setDeletePaymentTarget] = useState(null);
  const [deletingPayment, setDeletingPayment] = useState(false);

  const handleEditPayment = async (paymentId, formData) => {
    await api.put(`/payments/${paymentId}`, formData);
    fetchDebtor();
  };

  const handleDeletePayment = async () => {
    if (!deletePaymentTarget) return;
    setDeletingPayment(true);
    try {
      await api.delete(`/payments/${deletePaymentTarget.id}`);
      setDeletePaymentTarget(null);
      fetchDebtor();
    } catch (err) {
      console.error('Failed to delete payment:', err);
    } finally {
      setDeletingPayment(false);
    }
  };

  const handleForceDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/debtors/${id}/force`);
      navigate('/debtors', { replace: true });
    } catch (err) {
      console.error('Failed to delete debtor:', err);
    } finally {
      setDeleting(false);
      setDeleteDialogOpen(false);
    }
  };

  const handleToggleArchive = async () => {
    try {
      if (debtor?.is_archived) {
        await api.post(`/debtors/${id}/unarchive`);
      } else {
        await api.post(`/debtors/${id}/archive`);
      }
      fetchDebtor();
    } catch (err) {
      console.error('Failed to toggle archive:', err);
    }
  };

  const fetchDebtor = useCallback(async () => {
    try {
      const data = await api.get(`/debtors/${id}`);
      setDebtor({
        ...data,
        totalDebt: Number(data.total_debt),
        dailyPayment: Number(data.daily_payment),
        paidAmount: Number(data.payments_sum_amount || 0),
        remainingBalance: Number(data.total_debt) - Number(data.payments_sum_amount || 0),
        progressPercent: data.total_debt > 0 ? Math.round((Number(data.payments_sum_amount || 0) / Number(data.total_debt)) * 100) : 0,
      });
      setPayments((data.payments || []).map(p => ({
        ...p,
        debtorName: data.first_name + ' ' + data.last_name,
        date: p.payment_date,
        time: p.payment_time?.substring(0, 5),
        notes: p.notes,
        debtorId: data.id,
      })));
    } catch (err) {
      console.error('Failed to fetch debtor:', err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchDebtor(); }, [fetchDebtor]);

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto space-y-5 animate-pulse">
        <div className="h-8 w-48 bg-slate-200 dark:bg-slate-800 rounded" />
        <div className="h-48 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
      </div>
    );
  }

  if (!debtor) {
    return (
      <div className="max-w-lg mx-auto">
        <EmptyState icon={IconReceipt} title="Debtor not found" description="This debtor doesn't exist or was deleted."
          action={<button onClick={() => navigate('/debtors')} className="btn-primary">Back to Debtors</button>} />
      </div>
    );
  }

  const d = debtor;

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="w-10 h-10 flex items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-500 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-500" aria-label="Go back">
          <IconChevronLeft className="w-5 h-5" />
        </button>
        <div className="flex-1 min-w-0">
          <h2 className="text-xl font-heading font-bold text-slate-800 dark:text-slate-100 truncate">{d.first_name} {d.last_name}</h2>
        </div>
        <button onClick={() => navigate(`/debtors/${d.id}/edit`)} className="btn-secondary">
          <IconEdit className="w-4 h-4" /> Edit
        </button>
        <button
          onClick={handleToggleArchive}
          className="btn-ghost"
          title={d.is_archived ? 'Restore from archive' : 'Archive this debtor'}
        >
          {d.is_archived ? (
            <><IconUnarchive className="w-4 h-4" /> Restore</>
          ) : (
            <><IconArchive className="w-4 h-4" /> Archive</>
          )}
        </button>
        <button
          onClick={() => setDeleteDialogOpen(true)}
          className="btn-ghost text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-500/10"
          title="Permanently delete debtor and all payments"
        >
          <IconTrash className="w-4 h-4" />
        </button>
      </div>

      <div className="card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-brand-100 dark:bg-brand-500/10 flex items-center justify-center">
              <span className="text-xl font-heading font-bold text-brand-700 dark:text-brand-400">{d.first_name[0]}{d.last_name[0]}</span>
            </div>
            <div>
              <h3 className="text-lg font-heading font-semibold text-slate-800 dark:text-slate-100">{d.first_name} {d.last_name}</h3>
              <StatusBadge status={d.status} />
            </div>
          </div>
          <button onClick={() => setPaymentModalOpen(true)} className="btn-accent">
            <IconDollar className="w-5 h-5" /> Record
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {d.contact_number && <div className="flex items-center gap-2 text-sm"><IconPhone className="w-4 h-4 text-slate-400 dark:text-slate-500" /><span className="text-slate-600 dark:text-slate-300">{d.contact_number}</span></div>}
          {d.address && <div className="flex items-center gap-2 text-sm"><IconMapPin className="w-4 h-4 text-slate-400 dark:text-slate-500" /><span className="text-slate-600 dark:text-slate-300 truncate">{d.address}</span></div>}
          <div className="flex items-center gap-2 text-sm"><IconCalendar className="w-4 h-4 text-slate-400 dark:text-slate-500" /><span className="text-slate-600 dark:text-slate-300">Started {DATE_FULL.format(new Date(d.start_date))}</span></div>
        </div>
      </div>

      <div className="card p-5">
        <h3 className="text-base font-heading font-semibold text-slate-800 dark:text-slate-100 mb-4">Debt Summary</h3>
        <div className="space-y-3 sm:hidden mb-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-400 dark:text-slate-500">Total Debt</span>
            <span className="text-base font-heading font-bold text-slate-800 dark:text-slate-100">{PHP.format(d.totalDebt)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-400 dark:text-slate-500">Paid</span>
            <span className="text-base font-heading font-bold text-accent-600 dark:text-accent-400">{PHP.format(d.paidAmount)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-400 dark:text-slate-500">Balance</span>
            <span className="text-base font-heading font-bold text-slate-800 dark:text-slate-100">{PHP.format(d.remainingBalance)}</span>
          </div>
        </div>
        <div className="hidden sm:grid grid-cols-3 gap-4 mb-4">
          <div><p className="text-xs text-slate-400 dark:text-slate-500 mb-0.5">Total Debt</p><p className="text-lg font-heading font-bold text-slate-800 dark:text-slate-100">{PHP.format(d.totalDebt)}</p></div>
          <div><p className="text-xs text-slate-400 dark:text-slate-500 mb-0.5">Paid</p><p className="text-lg font-heading font-bold text-accent-600 dark:text-accent-400">{PHP.format(d.paidAmount)}</p></div>
          <div><p className="text-xs text-slate-400 dark:text-slate-500 mb-0.5">Balance</p><p className="text-lg font-heading font-bold text-slate-800 dark:text-slate-100">{PHP.format(d.remainingBalance)}</p></div>
        </div>
        <ProgressBar value={d.paidAmount} max={d.totalDebt} size="md" />
        <div className="mt-4 pt-4 border-t border-slate-50 dark:border-slate-800 flex items-center justify-between">
          <span className="text-sm text-slate-500 dark:text-slate-400">Daily Payment Target</span>
          <div className="flex items-center gap-1.5"><IconDollar className="w-4 h-4 text-accent-500" /><span className="text-base font-heading font-semibold text-slate-800 dark:text-slate-100">{PHP.format(d.dailyPayment)}</span></div>
        </div>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-50 dark:border-slate-800">
          <div className="flex items-center gap-2"><IconReceipt className="w-5 h-5 text-slate-500 dark:text-slate-400" /><h3 className="text-base font-heading font-semibold text-slate-800 dark:text-slate-100">Payment History</h3></div>
          <span className="text-xs text-slate-400 dark:text-slate-500">{payments.length} payments</span>
        </div>
        <div className="px-5 py-2 divide-y divide-slate-50 dark:divide-slate-800 max-h-[420px] overflow-y-auto">
          {payments.length === 0 ? <p className="text-sm text-slate-400 dark:text-slate-500 text-center py-6">No payments recorded yet.</p>
            : payments.slice(0, 20).map(p => <PaymentRow key={p.id} payment={p} showDebtor={false} onEdit={handleEditPayment} onDelete={(payment) => setDeletePaymentTarget(payment)} />)}
        </div>
      </div>

      <Modal open={paymentModalOpen} onClose={() => setPaymentModalOpen(false)} title="Record Payment" size="md">
        <RecordPayment debtor={debtor} onSuccess={() => { setPaymentModalOpen(false); fetchDebtor(); }} />
      </Modal>

      <ConfirmDialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleForceDelete}
        loading={deleting}
        title="Delete Debtor"
        message={`This will permanently delete ${d.first_name} ${d.last_name} and all ${payments.length} payment records. This action cannot be undone.`}
        confirmLabel="Delete Forever"
        variant="danger"
      />

      <ConfirmDialog
        open={!!deletePaymentTarget}
        onClose={() => setDeletePaymentTarget(null)}
        onConfirm={handleDeletePayment}
        loading={deletingPayment}
        title="Delete Payment"
        message={deletePaymentTarget
          ? `Delete this payment of ${new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(deletePaymentTarget.amount)}? This cannot be undone.`
          : ''}
        confirmLabel="Delete Payment"
        variant="danger"
      />
    </div>
  );
}
