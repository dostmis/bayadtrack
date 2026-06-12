import { useState, useEffect } from 'react';
import api from '../api/client';
import { PHP } from '../utils/format';
import RecordPayment from './RecordPayment';
import StatusBadge from '../components/StatusBadge';
import { IconSearch, IconChevronRight } from '../utils/icons';

export default function RecordPaymentPage() {
  const [search, setSearch] = useState('');
  const [selectedDebtor, setSelectedDebtor] = useState(null);
  const [debtors, setDebtors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await api.get('/debtors?status=active&status=overdue&status=paused');
        setDebtors(data);
      } catch (err) {
        console.error('Failed to fetch debtors:', err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filtered = debtors.filter(d => {
    if (!search.trim()) return d.status !== 'fully_paid';
    const q = search.toLowerCase();
    return (d.first_name + ' ' + d.last_name).toLowerCase().includes(q);
  });

  if (selectedDebtor) {
    const d = selectedDebtor;
    const rem = Number(d.total_debt) - Number(d.payments_sum_amount || 0);
    return (
      <div className="max-w-lg mx-auto space-y-4">
        <button onClick={() => setSelectedDebtor(null)}
          className="flex items-center gap-2 text-sm text-brand-600 dark:text-brand-400 font-medium hover:text-brand-700 dark:hover:text-brand-300 transition-colors cursor-pointer mb-2">
          <IconChevronRight className="w-4 h-4 rotate-180" /> Choose different debtor
        </button>
        <div className="card p-5">
          <RecordPayment debtor={{
            id: d.id,
            firstName: d.first_name, lastName: d.last_name,
            dailyPayment: Number(d.daily_payment), totalDebt: Number(d.total_debt),
            remainingBalance: rem,
          }} onSuccess={() => { setTimeout(() => setSelectedDebtor(null), 1500); }} />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto space-y-4">
      <div>
        <h2 className="text-xl font-heading font-bold text-slate-800 dark:text-slate-100 md:text-2xl">Record Payment</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">Select a debtor to record payment</p>
      </div>
      <div className="relative">
        <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500" />
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search debtor..." className="input-field pl-9" autoFocus />
      </div>
      {loading ? (
        <div className="space-y-2">{[...Array(4)].map((_, i) => <div key={i} className="h-20 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />)}</div>
      ) : (
        <div className="space-y-2">
          {filtered.map((d) => (
            <button key={d.id} onClick={() => setSelectedDebtor(d)}
              className="w-full card p-4 flex items-center justify-between hover:shadow-card-hover transition-all duration-150 cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-500 text-left">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-heading font-semibold text-slate-800 dark:text-slate-100 truncate">{d.first_name} {d.last_name}</span>
                  <StatusBadge status={d.status} />
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                  <span>Daily: {PHP.format(Number(d.daily_payment))}</span>
                  <span>Balance: {PHP.format(Number(d.total_debt) - Number(d.payments_sum_amount || 0))}</span>
                </div>
              </div>
              <IconChevronRight className="w-5 h-5 text-slate-300 dark:text-slate-600 flex-shrink-0" />
            </button>
          ))}
          {filtered.length === 0 && <p className="text-sm text-slate-400 dark:text-slate-500 text-center py-8">No active debtors to record payment for.</p>}
        </div>
      )}
    </div>
  );
}
