import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import DebtorCard from '../components/DebtorCard';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';
import RecordPayment from './RecordPayment';
import { IconSearch, IconPlus, IconArchive } from '../utils/icons';

const FILTERS = [
  { label: 'All', value: 'all' },
  { label: 'Active', value: 'active' },
  { label: 'Overdue', value: 'overdue' },
  { label: 'Paused', value: 'paused' },
  { label: 'Fully Paid', value: 'fully_paid' },
  { label: 'Archived', value: 'archived' },
];

export default function DebtorsList() {
  const navigate = useNavigate();
  const [debtors, setDebtors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentModal, setPaymentModal] = useState({ open: false, debtor: null });

  const isArchivedView = statusFilter === 'archived';

  const fetchDebtors = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (statusFilter === 'archived') {
        params.set('archived', '1');
      } else if (statusFilter !== 'all') {
        params.set('status', statusFilter);
      }
      if (search.trim()) params.set('search', search.trim());
      const data = await api.get(`/debtors?${params.toString()}`);
      setDebtors(data);
    } catch (err) {
      console.error('Failed to fetch debtors:', err);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    fetchDebtors();
  }, [fetchDebtors]);

  const handleRecordPayment = (debtor) => {
    setPaymentModal({ open: true, debtor });
  };

  const handleToggleArchive = async (debtor, e) => {
    e.stopPropagation();
    try {
      if (debtor.is_archived) {
        await api.post(`/debtors/${debtor.id}/unarchive`);
      } else {
        await api.post(`/debtors/${debtor.id}/archive`);
      }
      fetchDebtors();
    } catch (err) {
      console.error('Failed to toggle archive:', err);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-heading font-bold text-slate-800 dark:text-slate-100 md:text-2xl">
            Debtors
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {debtors.length} {isArchivedView ? 'archived' : 'active'}
          </p>
        </div>
        <button onClick={() => navigate('/debtors/new')} className="btn-primary">
          <IconPlus className="w-5 h-5" />
          Add Debtor
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or contact number..."
            className="input-field pl-9"
          />
        </div>
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setStatusFilter(f.value)}
              className={`px-3 py-2 rounded-lg text-xs font-heading font-medium
                         whitespace-nowrap transition-colors duration-150 cursor-pointer
                         min-h-[36px]
                         focus:outline-none focus:ring-2 focus:ring-brand-500
                         ${statusFilter === f.value
                           ? 'bg-brand-600 text-white'
                           : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800'
                         }`}
            >
              {f.value === 'archived' && <IconArchive className="w-3 h-3" />}
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-48 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : debtors.length === 0 ? (
        <EmptyState
          icon={isArchivedView ? IconArchive : IconSearch}
          title={isArchivedView ? 'No archived debtors' : 'No debtors found'}
          description={isArchivedView
            ? 'Archive fully paid or paused debtors to keep your list clean.'
            : search ? 'Try a different search term or filter.' : 'Add your first debtor to get started.'}
          action={
            isArchivedView ? null : (
              <button onClick={() => navigate('/debtors/new')} className="btn-primary">
                <IconPlus className="w-4 h-4" />
                Add Debtor
              </button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {debtors.map((debtor) => (
            <DebtorCard
              key={debtor.id}
              debtor={{
                ...debtor,
                firstName: debtor.first_name,
                lastName: debtor.last_name,
                contactNumber: debtor.contact_number,
                totalDebt: Number(debtor.total_debt),
                dailyPayment: Number(debtor.daily_payment),
                isArchived: debtor.is_archived,
              }}
              paidAmount={Number(debtor.payments_sum_amount || 0)}
              onRecordPayment={handleRecordPayment}
              onToggleArchive={handleToggleArchive}
              isArchivedView={isArchivedView}
            />
          ))}
        </div>
      )}

      <Modal
        open={paymentModal.open}
        onClose={() => setPaymentModal({ open: false, debtor: null })}
        title="Record Payment"
        size="md"
      >
        {paymentModal.debtor && (
          <RecordPayment
            debtor={{
              ...paymentModal.debtor,
              firstName: paymentModal.debtor.first_name,
              lastName: paymentModal.debtor.last_name,
              remainingBalance: Number(paymentModal.debtor.total_debt) - Number(paymentModal.debtor.payments_sum_amount || 0),
              totalDebt: Number(paymentModal.debtor.total_debt),
              dailyPayment: Number(paymentModal.debtor.daily_payment),
            }}
            onSuccess={() => {
              setPaymentModal({ open: false, debtor: null });
              fetchDebtors();
            }}
          />
        )}
      </Modal>
    </div>
  );
}
