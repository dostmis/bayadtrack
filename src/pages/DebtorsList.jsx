import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { sampleDebtors, getDashboardStats } from '../data/sampleData';
import DebtorCard from '../components/DebtorCard';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';
import RecordPayment from './RecordPayment';
import { IconSearch, IconPlus, IconFilter } from '../utils/icons';

const FILTERS = [
  { label: 'All', value: 'all' },
  { label: 'Active', value: 'active' },
  { label: 'Overdue', value: 'overdue' },
  { label: 'Paused', value: 'paused' },
  { label: 'Fully Paid', value: 'fully_paid' },
];

export default function DebtorsList() {
  const navigate = useNavigate();
  const stats = useMemo(() => getDashboardStats(), []);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentModal, setPaymentModal] = useState({ open: false, debtor: null });

  const filteredDebtors = useMemo(() => {
    let list = sampleDebtors.map((d) => ({
      ...d,
      paidAmount: stats.debtorPaidMap[d.id] || 0,
    }));

    if (statusFilter !== 'all') {
      list = list.filter((d) => d.status === statusFilter);
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (d) =>
          d.firstName.toLowerCase().includes(q) ||
          d.lastName.toLowerCase().includes(q) ||
          d.contactNumber.includes(q)
      );
    }

    // Sort: overdue first, then active, paused, fully paid
    const statusOrder = { overdue: 0, active: 1, paused: 2, fully_paid: 3 };
    list.sort((a, b) => statusOrder[a.status] - statusOrder[b.status]);

    return list;
  }, [search, statusFilter, stats.debtorPaidMap]);

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-heading font-bold text-slate-800 md:text-2xl">
            Debtors
          </h2>
          <p className="text-sm text-slate-500">
            {sampleDebtors.length} total · {stats.activeCount} active
          </p>
        </div>
        <button
          onClick={() => navigate('/debtors/new')}
          className="btn-primary"
        >
          <IconPlus className="w-5 h-5" />
          Add Debtor
        </button>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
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
                           : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                         }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Debtor Cards */}
      {filteredDebtors.length === 0 ? (
        <EmptyState
          icon={IconSearch}
          title="No debtors found"
          description={search ? 'Try a different search term or filter.' : 'Add your first debtor to get started.'}
          action={
            <button onClick={() => navigate('/debtors/new')} className="btn-primary">
              <IconPlus className="w-4 h-4" />
              Add Debtor
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredDebtors.map((debtor) => (
            <DebtorCard
              key={debtor.id}
              debtor={debtor}
              paidAmount={debtor.paidAmount}
              onRecordPayment={(d) => setPaymentModal({ open: true, debtor: d })}
            />
          ))}
        </div>
      )}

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
