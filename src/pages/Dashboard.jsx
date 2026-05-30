import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDashboardStats, samplePayments } from '../data/sampleData';
import { PHP, relativeDate } from '../utils/format';
import StatCard from '../components/StatCard';
import PaymentRow from '../components/PaymentRow';
import ProgressBar from '../components/ProgressBar';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import RecordPayment from './RecordPayment';
import {
  IconUsers, IconDollar, IconWallet, IconTrendingUp,
  IconReceipt, IconChevronRight, IconBell,
} from '../utils/icons';

export default function Dashboard() {
  const navigate = useNavigate();
  const stats = useMemo(() => getDashboardStats(), []);
  const [paymentModal, setPaymentModal] = useState({ open: false, debtor: null });

  // Greeting based on time of day
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  const handleRecordPayment = (debtor) => {
    setPaymentModal({ open: true, debtor });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      {/* Greeting */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-heading font-bold text-slate-800 md:text-2xl">
            {greeting}, Ben
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            {new Date().toLocaleDateString('en-PH', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
          </p>
        </div>
        <button
          className="relative w-10 h-10 rounded-xl bg-white border border-slate-200
                     flex items-center justify-center text-slate-500 hover:text-slate-700
                     hover:border-slate-300 transition-colors cursor-pointer
                     focus:outline-none focus:ring-2 focus:ring-brand-500"
          aria-label="Notifications"
        >
          <IconBell className="w-5 h-5" />
          {stats.overdueCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500
                             text-white text-[10px] font-bold flex items-center justify-center">
              {stats.overdueCount}
            </span>
          )}
        </button>
      </div>

      {/* Bento Grid Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="col-span-2 md:col-span-1">
          <StatCard
            label="Total Receivable"
            value={PHP.format(stats.totalReceivable)}
            subtext="All active debtors"
            icon={IconWallet}
            color="blue"
          />
        </div>
        <div className="col-span-2 md:col-span-1">
          <StatCard
            label="Total Collected"
            value={PHP.format(stats.totalCollected)}
            subtext={`${stats.fullyPaidCount} fully paid`}
            icon={IconDollar}
            color="green"
          />
        </div>
        <StatCard
          label="Today"
          value={PHP.format(stats.collectionToday)}
          subtext="Collection today"
          icon={IconTrendingUp}
          color="purple"
        />
        <StatCard
          label="Active"
          value={stats.activeCount}
          subtext={`${stats.overdueCount} overdue`}
          icon={IconUsers}
          color={stats.overdueCount > 0 ? 'red' : 'slate'}
        />
      </div>

      {/* Remaining Balance Card */}
      <div className="card p-5 bg-gradient-to-br from-brand-600 to-brand-700 text-white border-0 shadow-card-lg">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-sm text-brand-100 font-medium">Remaining Balance</p>
            <p className="text-3xl font-heading font-bold tracking-tight mt-1">
              {PHP.format(stats.remainingBalance)}
            </p>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center">
            <IconWallet className="w-7 h-7 text-white" />
          </div>
        </div>
        <ProgressBar
          value={stats.totalCollected}
          max={stats.totalReceivable}
          size="lg"
        />
      </div>

      {/* Recent Payments + Unpaid Debtors */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Recent Payments */}
        <div className="card p-0 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-50">
            <div className="flex items-center gap-2">
              <IconReceipt className="w-5 h-5 text-slate-500" />
              <h3 className="text-base font-heading font-semibold text-slate-800">
                Recent Payments
              </h3>
            </div>
            <button
              onClick={() => navigate('/history')}
              className="text-xs text-brand-600 font-medium hover:text-brand-700
                         transition-colors cursor-pointer flex items-center gap-1"
            >
              View all
              <IconChevronRight className="w-3 h-3" />
            </button>
          </div>
          <div className="px-5 py-2 divide-y divide-slate-50">
            {stats.recentPayments.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-6">No payments yet today.</p>
            ) : (
              stats.recentPayments.slice(0, 5).map((payment) => (
                <PaymentRow key={payment.id} payment={payment} compact />
              ))
            )}
          </div>
        </div>

        {/* Debtors with Unpaid Balance */}
        <div className="card p-0 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-50">
            <div className="flex items-center gap-2">
              <IconUsers className="w-5 h-5 text-slate-500" />
              <h3 className="text-base font-heading font-semibold text-slate-800">
                Outstanding Balances
              </h3>
            </div>
          </div>
          <div className="divide-y divide-slate-50">
            {stats.debtorsWithBalance.slice(0, 5).map((debtor) => (
              <div
                key={debtor.id}
                className="px-5 py-3 hover:bg-slate-50 cursor-pointer transition-colors"
                onClick={() => navigate(`/debtors/${debtor.id}`)}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-sm font-medium text-slate-800 font-heading truncate">
                      {debtor.firstName} {debtor.lastName}
                    </span>
                    <StatusBadge status={debtor.status} />
                  </div>
                  <span className="text-sm font-heading font-semibold text-slate-800 flex-shrink-0">
                    {PHP.format(debtor.remainingBalance)}
                  </span>
                </div>
                <ProgressBar
                  value={debtor.paidAmount}
                  max={debtor.totalDebt}
                  size="sm"
                  showLabel={false}
                />
              </div>
            ))}
            {stats.debtorsWithBalance.length === 0 && (
              <p className="text-sm text-slate-400 text-center py-6">All debtors are paid!</p>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          onClick={() => navigate('/record')}
          className="btn-accent"
        >
          <IconDollar className="w-5 h-5" />
          Record Payment
        </button>
        <button
          onClick={() => navigate('/debtors/new')}
          className="btn-primary"
        >
          <IconUsers className="w-5 h-5" />
          Add Debtor
        </button>
        <button
          onClick={() => navigate('/debtors')}
          className="btn-secondary"
        >
          View All Debtors
        </button>
        <button
          onClick={() => navigate('/reports')}
          className="btn-secondary"
        >
          <IconTrendingUp className="w-5 h-5" />
          Reports
        </button>
      </div>

      {/* Record Payment Modal */}
      <Modal
        open={paymentModal.open}
        onClose={() => setPaymentModal({ open: false, debtor: null })}
        title="Record Payment"
        size="md"
      >
        {paymentModal.debtor && (
          <RecordPayment
            debtor={paymentModal.debtor}
            onSuccess={() => setPaymentModal({ open: false, debtor: null })}
          />
        )}
      </Modal>
    </div>
  );
}
