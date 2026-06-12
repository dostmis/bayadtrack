import { useState } from 'react';
import api from '../api/client';
import { PHP, todayPHT, nowTimePHT } from '../utils/format';
import { IconDollar, IconCheck } from '../utils/icons';

export default function RecordPayment({ debtor, onSuccess }) {
  const [amount, setAmount] = useState(String(debtor.dailyPayment || debtor.daily_payment || 300));
  const [date, setDate] = useState(todayPHT());
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(null);
  const [errors, setErrors] = useState({});

  const daily = Number(debtor.dailyPayment || debtor.daily_payment || 300);
  const remaining = Number(debtor.remainingBalance || (debtor.totalDebt || debtor.total_debt || 0) - (debtor.paidAmount || debtor.payments_sum_amount || 0));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess(null);
    const errs = {};
    if (!amount || Number(amount) <= 0) errs.amount = 'Amount must be greater than 0.';
    if (!date) errs.date = 'Date is required.';
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setLoading(true);
    try {
      const data = await api.post('/payments', {
        debtor_id: debtor.id,
        amount: Number(amount),
        payment_date: date,
        payment_time: nowTimePHT(),
        notes,
      });
      setSuccess({
        amount: Number(amount),
        newBalance: Math.max(0, data.new_remaining),
      });
      onSuccess?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="label">Amount (PHP) *</label>
        <div className="relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 font-medium text-sm">PHP</div>
          <input type="number" value={amount} onChange={(e) => { setAmount(e.target.value); setErrors({}); }}
            className={`input-field pl-12 text-lg font-heading font-semibold ${errors.amount ? '!border-red-300 !ring-red-500' : ''}`}
            placeholder="0.00" min="0" step="50" autoFocus />
        </div>
        {errors.amount && <p className="text-xs text-red-500 mt-1">{errors.amount}</p>}
        <div className="flex gap-1.5 mt-2">
          {[daily, daily * 2, daily * 5].map((val) => (
            <button key={val} type="button" onClick={() => { setAmount(String(val)); setErrors({}); }}
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-brand-50 hover:text-brand-700 hover:border-brand-200 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-brand-500/10 dark:hover:text-brand-400 dark:hover:border-brand-500/30 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-500">
              {PHP.format(val)}
            </button>
          ))}
        </div>
      </div>
      <div>
        <label htmlFor="payDate" className="label">Payment Date *</label>
        <input id="payDate" type="date" value={date} onChange={(e) => { setDate(e.target.value); setErrors({}); }}
          className={`input-field ${errors.date ? '!border-red-300 !ring-red-500' : ''}`} />
        {errors.date && <p className="text-xs text-red-500 mt-1">{errors.date}</p>}
      </div>
      <div>
        <label htmlFor="payNotes" className="label">Notes</label>
        <input id="payNotes" type="text" value={notes} onChange={(e) => setNotes(e.target.value)} className="input-field" placeholder="e.g., Partial payment, full amount..." />
      </div>
      <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-4 space-y-2">
        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wider">Payment For</p>
        <p className="text-sm font-heading font-semibold text-slate-800 dark:text-slate-100">{debtor.firstName || debtor.first_name} {debtor.lastName || debtor.last_name}</p>
        <div className="flex justify-between text-xs">
          <span className="text-slate-500 dark:text-slate-400">Remaining balance</span>
          <span className="font-heading font-semibold text-slate-800 dark:text-slate-200">{PHP.format(remaining)}</span>
        </div>
      </div>
      {error && <div className="p-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-sm text-red-700 dark:text-red-400">{error}</div>}
      {success && (
        <div className="p-4 rounded-xl bg-accent-50 dark:bg-accent-500/10 border border-accent-200 dark:border-accent-500/20 space-y-2 animate-fade-in">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-accent-500 flex items-center justify-center"><IconCheck className="w-4 h-4 text-white" /></div>
            <div><p className="text-sm font-heading font-semibold text-accent-800 dark:text-accent-400">Payment Recorded</p><p className="text-xs text-accent-600 dark:text-accent-500">{PHP.format(success.amount)} received</p></div>
          </div>
          <div className="flex justify-between items-center pt-2 border-t border-accent-200 dark:border-accent-500/20">
            <span className="text-xs text-accent-700 dark:text-accent-500">New remaining balance</span>
            <span className="text-sm font-heading font-bold text-accent-800 dark:text-accent-400">{PHP.format(success.newBalance)}</span>
          </div>
        </div>
      )}
      {!success && (
        <button type="submit" disabled={loading} className="btn-accent w-full">
          {loading ? (
            <><svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg> Recording...</>
          ) : (
            <><IconDollar className="w-5 h-5" /> Record Payment</>
          )}
        </button>
      )}
    </form>
  );
}
