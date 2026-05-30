import { useState, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getDebtorWithStats, getDebtorPayments, sampleDebtors } from '../data/sampleData';
import { PHP, DATE_FULL } from '../utils/format';
import StatusBadge from '../components/StatusBadge';
import ProgressBar from '../components/ProgressBar';
import PaymentRow from '../components/PaymentRow';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';
import RecordPayment from './RecordPayment';
import {
  IconChevronLeft, IconEdit, IconDollar, IconPhone, IconMapPin,
  IconCalendar, IconReceipt,
} from '../utils/icons';

export default function DebtorProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);

  const debtor = useMemo(() => getDebtorWithStats(id), [id]);
  const payments = useMemo(() => getDebtorPayments(id), [id]);

  if (!debtor) {
    return (
      <div className="max-w-lg mx-auto">
        <EmptyState
          icon={IconReceipt}
          title="Debtor not found"
          description="The debtor you're looking for doesn't exist."
          action={
            <button onClick={() => navigate('/debtors')} className="btn-primary">
              Back to Debtors
            </button>
          }
        />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="w-10 h-10 flex items-center justify-center rounded-xl
                     bg-white border border-slate-200 text-slate-500
                     hover:bg-slate-50 transition-colors cursor-pointer
                     focus:outline-none focus:ring-2 focus:ring-brand-500"
          aria-label="Go back"
        >
          <IconChevronLeft className="w-5 h-5" />
        </button>
        <div className="flex-1 min-w-0">
          <h2 className="text-xl font-heading font-bold text-slate-800 truncate">
            {debtor.firstName} {debtor.lastName}
          </h2>
        </div>
        <button
          onClick={() => navigate(`/debtors/${debtor.id}/edit`)}
          className="btn-secondary"
        >
          <IconEdit className="w-4 h-4" />
          Edit
        </button>
      </div>

      {/* Profile Card */}
      <div className="card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-brand-100 flex items-center justify-center">
              <span className="text-xl font-heading font-bold text-brand-700">
                {debtor.firstName[0]}{debtor.lastName[0]}
              </span>
            </div>
            <div>
              <h3 className="text-lg font-heading font-semibold text-slate-800">
                {debtor.firstName} {debtor.lastName}
              </h3>
              <StatusBadge status={debtor.status} />
            </div>
          </div>
          <button
            onClick={() => setPaymentModalOpen(true)}
            className="btn-accent"
          >
            <IconDollar className="w-5 h-5" />
            Record
          </button>
        </div>

        {/* Contact Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {debtor.contactNumber && (
            <div className="flex items-center gap-2 text-sm">
              <IconPhone className="w-4 h-4 text-slate-400 flex-shrink-0" />
              <span className="text-slate-600">{debtor.contactNumber}</span>
            </div>
          )}
          {debtor.address && (
            <div className="flex items-center gap-2 text-sm">
              <IconMapPin className="w-4 h-4 text-slate-400 flex-shrink-0" />
              <span className="text-slate-600 truncate">{debtor.address}</span>
            </div>
          )}
          <div className="flex items-center gap-2 text-sm">
            <IconCalendar className="w-4 h-4 text-slate-400 flex-shrink-0" />
            <span className="text-slate-600">Started {DATE_FULL.format(new Date(debtor.startDate))}</span>
          </div>
        </div>
      </div>

      {/* Debt Summary */}
      <div className="card p-5">
        <h3 className="text-base font-heading font-semibold text-slate-800 mb-4">
          Debt Summary
        </h3>

        <div className="grid grid-cols-3 gap-4 mb-4">
          <div>
            <p className="text-xs text-slate-400 mb-0.5">Total Debt</p>
            <p className="text-lg font-heading font-bold text-slate-800">
              {PHP.format(debtor.totalDebt)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400 mb-0.5">Paid</p>
            <p className="text-lg font-heading font-bold text-accent-600">
              {PHP.format(debtor.paidAmount)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400 mb-0.5">Balance</p>
            <p className="text-lg font-heading font-bold text-slate-800">
              {PHP.format(debtor.remainingBalance)}
            </p>
          </div>
        </div>

        <ProgressBar
          value={debtor.paidAmount}
          max={debtor.totalDebt}
          size="md"
        />

        <div className="mt-4 pt-4 border-t border-slate-50">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-500">Daily Payment Target</span>
            <div className="flex items-center gap-1.5">
              <IconDollar className="w-4 h-4 text-accent-500" />
              <span className="text-base font-heading font-semibold text-slate-800">
                {PHP.format(debtor.dailyPayment)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Payment History */}
      <div className="card p-0 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-50">
          <div className="flex items-center gap-2">
            <IconReceipt className="w-5 h-5 text-slate-500" />
            <h3 className="text-base font-heading font-semibold text-slate-800">
              Payment History
            </h3>
          </div>
          <span className="text-xs text-slate-400">{payments.length} payments</span>
        </div>

        <div className="px-5 py-2 divide-y divide-slate-50 max-h-[420px] overflow-y-auto">
          {payments.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-6">
              No payments recorded yet.
            </p>
          ) : (
            payments.slice(0, 20).map((payment) => (
              <PaymentRow key={payment.id} payment={payment} showDebtor={false} />
            ))
          )}
        </div>
      </div>

      {/* Record Payment Modal */}
      <Modal
        open={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        title="Record Payment"
        size="md"
      >
        <RecordPayment
          debtor={debtor}
          onSuccess={() => setPaymentModalOpen(false)}
        />
      </Modal>
    </div>
  );
}
