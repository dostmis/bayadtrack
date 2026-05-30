import { useState, useMemo } from 'react';
import { samplePayments } from '../data/sampleData';
import { PHP, DATE_FULL } from '../utils/format';
import PaymentRow from '../components/PaymentRow';
import EmptyState from '../components/EmptyState';
import { IconSearch, IconReceipt } from '../utils/icons';

export default function PaymentHistory() {
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('all');

  const DATE_FILTERS = [
    { label: 'All', value: 'all' },
    { label: 'Today', value: 'today' },
    { label: 'This Week', value: 'week' },
    { label: 'This Month', value: 'month' },
  ];

  const today = new Date().toISOString().split('T')[0];
  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - weekStart.getDay());

  const monthlyStats = useMemo(() => {
    const thisMonth = new Date().getMonth();
    const thisYear = new Date().getFullYear();
    const monthPayments = samplePayments.filter((p) => {
      const d = new Date(p.date);
      return d.getMonth() === thisMonth && d.getFullYear() === thisYear;
    });
    return {
      total: monthPayments.reduce((sum, p) => sum + p.amount, 0),
      count: monthPayments.length,
    };
  }, []);

  const filteredPayments = useMemo(() => {
    let list = [...samplePayments];

    // Date filter
    if (dateFilter === 'today') {
      list = list.filter((p) => p.date === today);
    } else if (dateFilter === 'week') {
      list = list.filter((p) => new Date(p.date) >= weekStart);
    } else if (dateFilter === 'month') {
      const now = new Date();
      list = list.filter(
        (p) => new Date(p.date).getMonth() === now.getMonth() &&
              new Date(p.date).getFullYear() === now.getFullYear()
      );
    }

    // Search
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.debtorName.toLowerCase().includes(q) ||
          p.notes.toLowerCase().includes(q)
      );
    }

    return list;
  }, [search, dateFilter, today]);

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {/* Header */}
      <div>
        <h2 className="text-xl font-heading font-bold text-slate-800 md:text-2xl">
          Payment History
        </h2>
        <div className="flex items-center gap-3 mt-1">
          <p className="text-sm text-slate-500">
            {samplePayments.length} total payments
          </p>
          <span className="text-slate-300">·</span>
          <p className="text-sm text-slate-500">
            This month: {PHP.format(monthlyStats.total)} ({monthlyStats.count} payments)
          </p>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by debtor name..."
            className="input-field pl-9"
          />
        </div>
        <div className="flex gap-1.5">
          {DATE_FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setDateFilter(f.value)}
              className={`px-3 py-2 rounded-lg text-xs font-heading font-medium
                         whitespace-nowrap transition-colors duration-150 cursor-pointer
                         min-h-[36px]
                         focus:outline-none focus:ring-2 focus:ring-brand-500
                         ${dateFilter === f.value
                           ? 'bg-brand-600 text-white'
                           : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                         }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Payments List */}
      {filteredPayments.length === 0 ? (
        <EmptyState
          icon={IconReceipt}
          title="No payments found"
          description={search || dateFilter !== 'all' ? 'Try changing your filters.' : 'No payments have been recorded yet.'}
        />
      ) : (
        <div className="card p-0 overflow-hidden">
          <div className="divide-y divide-slate-50">
            {filteredPayments.slice(0, 50).map((payment) => (
              <div key={payment.id} className="px-5 py-3">
                <PaymentRow payment={payment} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
