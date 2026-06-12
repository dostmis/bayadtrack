import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLiveClock } from '../utils/useLiveClock';
import api from '../api/client';
import { PHP } from '../utils/format';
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
  const { user } = useAuth();
  const firstName = user?.name?.split(' ')[0] || 'there';
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paymentModal, setPaymentModal] = useState({ open: false, debtor: null });

  const { dateStr, timeStr, now } = useLiveClock();
  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  const fetchStats = useCallback(async () => {
    try {
      const data = await api.get('/dashboard/stats');
      setStats(data);
    } catch (err) {
      console.error('Failed to fetch dashboard stats:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const handleRecordPayment = (debtor) => {
    setPaymentModal({ open: true, debtor });
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto space-y-5 animate-pulse">
        <div className="h-8 w-48 bg-slate-200 dark:bg-slate-800 rounded" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      {/* Greeting */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-heading font-bold text-slate-800 dark:text-slate-100 md:text-2xl">
            {greeting}, {firstName}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {dateStr} · <span className="font-mono tabular-nums text-brand-600 dark:text-brand-400 font-medium">{timeStr}</span>
          </p>
        </div>
        <button
          className="relative w-10 h-10 rounded-xl bg-white border border-slate-200
                     dark:bg-slate-900 dark:border-slate-700
                     flex items-center justify-center text-slate-500 hover:text-slate-700
                     dark:text-slate-400 dark:hover:text-slate-200
                     hover:border-slate-300 dark:hover:border-slate-600
                     transition-colors cursor-pointer
                     focus:outline-none focus:ring-2 focus:ring-brand-500"
          aria-label="Notifications"
        >
          <IconBell className="w-5 h-5" />
          {stats.overdue_count > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500
                             text-white text-[10px] font-bold flex items-center justify-center">
              {stats.overdue_count}
            </span>
          )}
        </button>
      </div>

      {/* Bento Grid Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="col-span-2 md:col-span-1">
          <StatCard
            label="Total Receivable"
            value={PHP.format(stats.total_receivable)}
            subtext="All active debtors"
            icon={IconWallet}
            color="blue"
          />
        </div>
        <div className="col-span-2 md:col-span-1">
          <StatCard
            label="Total Collected"
            value={PHP.format(stats.total_collected)}
            subtext={`${stats.fully_paid_count} fully paid`}
            icon={IconDollar}
            color="green"
          />
        </div>
        <StatCard
          label="Today"
          value={PHP.format(stats.collection_today)}
          subtext="Collection today"
          icon={IconTrendingUp}
          color="purple"
        />
        <StatCard
          label="Active"
          value={stats.active_count}
          subtext={`${stats.overdue_count} overdue`}
          icon={IconUsers}
          color={stats.overdue_count > 0 ? 'red' : 'slate'}
        />
      </div>

      {/* Remaining Balance Card */}
      <div className="card p-5 bg-gradient-to-br from-brand-600 to-brand-700 text-white border-0 shadow-card-lg
                      dark:from-brand-700 dark:to-brand-900">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-sm text-brand-100 font-medium">Remaining Balance</p>
            <p className="text-3xl font-heading font-bold tracking-tight mt-1">
              {PHP.format(Math.max(0, stats.remaining_balance))}
            </p>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center">
            <IconWallet className="w-7 h-7 text-white" />
          </div>
        </div>
        <ProgressBar
          value={stats.total_collected}
          max={stats.total_receivable}
          size="lg"
        />
      </div>

      {/* Recent Payments + Unpaid Debtors */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Recent Payments */}
        <div className="card p-0 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-50 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <IconReceipt className="w-5 h-5 text-slate-500 dark:text-slate-400" />
              <h3 className="text-base font-heading font-semibold text-slate-800 dark:text-slate-100">
                Recent Payments
              </h3>
            </div>
            <button
              onClick={() => navigate('/history')}
              className="text-xs text-brand-600 dark:text-brand-400 font-medium hover:text-brand-700 dark:hover:text-brand-300
                         transition-colors cursor-pointer flex items-center gap-1"
            >
              View all
              <IconChevronRight className="w-3 h-3" />
            </button>
          </div>
          <div className="px-5 py-2 divide-y divide-slate-50 dark:divide-slate-800">
            {stats.recent_payments.length === 0 ? (
              <p className="text-sm text-slate-400 dark:text-slate-500 text-center py-6">No payments yet today.</p>
            ) : (
              stats.recent_payments.slice(0, 5).map((payment) => (
                <PaymentRow
                  key={payment.id}
                  payment={{
                    ...payment,
                    debtorName: payment.debtor?.first_name + ' ' + payment.debtor?.last_name,
                    date: payment.payment_date,
                    time: payment.payment_time?.substring(0, 5),
                  }}
                  compact
                />
              ))
            )}
          </div>
        </div>

        {/* Debtors with Unpaid Balance */}
        <div className="card p-0 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-50 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <IconUsers className="w-5 h-5 text-slate-500 dark:text-slate-400" />
              <h3 className="text-base font-heading font-semibold text-slate-800 dark:text-slate-100">
                Outstanding Balances
              </h3>
            </div>
          </div>
          <div className="divide-y divide-slate-50 dark:divide-slate-800">
            {stats.debtors_with_balance.slice(0, 5).map((debtor) => (
              <div
                key={debtor.id}
                className="px-5 py-3 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer transition-colors"
                onClick={() => navigate(`/debtors/${debtor.id}`)}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-sm font-medium text-slate-800 dark:text-slate-200 font-heading truncate">
                      {debtor.first_name} {debtor.last_name}
                    </span>
                    <StatusBadge status={debtor.status} />
                  </div>
                  <span className="text-sm font-heading font-semibold text-slate-800 dark:text-slate-200 flex-shrink-0">
                    {PHP.format(Math.max(0, (debtor.total_debt - (debtor.payments_sum_amount || 0))))}
                  </span>
                </div>
                <ProgressBar
                  value={debtor.payments_sum_amount || 0}
                  max={debtor.total_debt}
                  size="sm"
                  showLabel={false}
                />
              </div>
            ))}
            {stats.debtors_with_balance.length === 0 && (
              <p className="text-sm text-slate-400 dark:text-slate-500 text-center py-6">All debtors are paid!</p>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button onClick={() => navigate('/record')} className="btn-accent">
          <IconDollar className="w-5 h-5" />
          Record Payment
        </button>
        <button onClick={() => navigate('/debtors/new')} className="btn-primary">
          <IconUsers className="w-5 h-5" />
          Add Debtor
        </button>
        <button onClick={() => navigate('/debtors')} className="btn-secondary">
          View All Debtors
        </button>
        <button onClick={() => navigate('/reports')} className="btn-secondary">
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
            onSuccess={() => {
              setPaymentModal({ open: false, debtor: null });
              fetchStats();
            }}
          />
        )}
      </Modal>
    </div>
  );
}
