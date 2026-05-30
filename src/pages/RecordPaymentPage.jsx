import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { sampleDebtors, getDashboardStats } from '../data/sampleData';
import { PHP } from '../utils/format';
import RecordPayment from './RecordPayment';
import StatusBadge from '../components/StatusBadge';
import { IconSearch, IconChevronRight } from '../utils/icons';

export default function RecordPaymentPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [selectedDebtor, setSelectedDebtor] = useState(null);

  const stats = useMemo(() => getDashboardStats(), []);

  const activeDebtors = useMemo(() => {
    let list = sampleDebtors.filter((d) => d.status !== 'fully_paid');

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (d) =>
          d.firstName.toLowerCase().includes(q) ||
          d.lastName.toLowerCase().includes(q)
      );
    }

    return list.map((d) => ({
      ...d,
      paidAmount: stats.debtorPaidMap[d.id] || 0,
      remaining: d.totalDebt - (stats.debtorPaidMap[d.id] || 0),
    }));
  }, [search, stats.debtorPaidMap]);

  // If a debtor is selected, show the payment form
  if (selectedDebtor) {
    return (
      <div className="max-w-lg mx-auto space-y-4">
        <button
          onClick={() => setSelectedDebtor(null)}
          className="flex items-center gap-2 text-sm text-brand-600 font-medium
                     hover:text-brand-700 transition-colors cursor-pointer mb-2"
        >
          <IconChevronRight className="w-4 h-4 rotate-180" />
          Choose different debtor
        </button>

        <div className="card p-5">
          <RecordPayment
            debtor={selectedDebtor}
            onSuccess={() => {
              setTimeout(() => setSelectedDebtor(null), 1500);
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto space-y-4">
      <div>
        <h2 className="text-xl font-heading font-bold text-slate-800 md:text-2xl">
          Record Payment
        </h2>
        <p className="text-sm text-slate-500">Select a debtor to record payment</p>
      </div>

      <div className="relative">
        <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search debtor..."
          className="input-field pl-9"
          autoFocus
        />
      </div>

      <div className="space-y-2">
        {activeDebtors.map((debtor) => (
          <button
            key={debtor.id}
            onClick={() => setSelectedDebtor(debtor)}
            className="w-full card p-4 flex items-center justify-between
                       hover:shadow-card-hover transition-all duration-150
                       cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-500
                       text-left"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-heading font-semibold text-slate-800 truncate">
                  {debtor.firstName} {debtor.lastName}
                </span>
                <StatusBadge status={debtor.status} />
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-500">
                <span>Daily: {PHP.format(debtor.dailyPayment)}</span>
                <span>Balance: {PHP.format(debtor.remaining)}</span>
              </div>
            </div>
            <IconChevronRight className="w-5 h-5 text-slate-300 flex-shrink-0" />
          </button>
        ))}
      </div>

      {activeDebtors.length === 0 && (
        <p className="text-sm text-slate-400 text-center py-8">
          No active debtors to record payment for.
        </p>
      )}
    </div>
  );
}
