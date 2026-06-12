import { useState } from 'react';
import { PHP, relativeDate, formatTime } from '../utils/format';
import { IconDollar, IconClock, IconUser, IconEdit, IconTrash, IconCheck, IconX } from '../utils/icons';

export default function PaymentRow({
  payment,
  showDebtor = true,
  compact = false,
  onEdit,
  onDelete,
}) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    amount: payment.amount,
    payment_date: payment.date || payment.payment_date,
    notes: payment.notes || '',
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onEdit?.(payment.id, form);
      setEditing(false);
    } catch (err) {
      console.error('Failed to update payment:', err);
    } finally {
      setSaving(false);
    }
  };

  if (editing) {
    return (
      <div className="flex items-center gap-3 py-2 px-3 -mx-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl animate-fade-in">
        <div className="flex-1 grid grid-cols-1 sm:grid-cols-4 gap-2">
          <div>
            <label className="text-[10px] text-slate-400 mb-0.5 block">Amount (PHP)</label>
            <input
              type="number"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              className="input-field text-xs py-1.5 min-h-[32px]"
              step="0.01"
              autoFocus
            />
          </div>
          <div>
            <label className="text-[10px] text-slate-400 mb-0.5 block">Date</label>
            <input
              type="date"
              value={form.payment_date?.split('T')[0] || form.payment_date}
              onChange={(e) => setForm({ ...form, payment_date: e.target.value })}
              className="input-field text-xs py-1.5 min-h-[32px]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-[10px] text-slate-400 mb-0.5 block">Notes</label>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="input-field text-xs py-1.5 flex-1 min-h-[32px]"
                placeholder="Optional"
              />
              <button
                onClick={handleSave}
                disabled={saving}
                className="w-8 h-8 flex items-center justify-center rounded-lg bg-accent-500 text-white hover:bg-accent-600 transition-colors flex-shrink-0"
                aria-label="Save"
              >
                <IconCheck className="w-4 h-4" />
              </button>
              <button
                onClick={() => setEditing(false)}
                className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-200 text-slate-500 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-400 dark:hover:bg-slate-600 transition-colors flex-shrink-0"
                aria-label="Cancel"
              >
                <IconX className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 py-3 group hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg px-3 -mx-3 transition-colors duration-100">
      <div className="w-9 h-9 rounded-xl bg-accent-50 dark:bg-accent-500/10 flex items-center justify-center flex-shrink-0">
        <IconDollar className="w-4 h-4 text-accent-600 dark:text-accent-400" />
      </div>

      <div className="min-w-0 flex-1">
        {showDebtor && (
          <div className="flex items-center gap-1.5 mb-0.5">
            <IconUser className="w-3 h-3 text-slate-400 dark:text-slate-500 flex-shrink-0" />
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200 font-heading truncate">
              {payment.debtorName}
            </p>
          </div>
        )}
        <p className="text-sm font-heading font-semibold text-slate-800 dark:text-slate-100">
          {PHP.format(payment.amount)}
        </p>
        <div className="flex items-center gap-1 text-xs text-slate-400 dark:text-slate-500 mt-0.5">
          <IconClock className="w-3 h-3 flex-shrink-0" />
          <span>{relativeDate(payment.date || payment.payment_date)}</span>
          {!compact && formatTime(payment.time || payment.payment_time) && (
            <>
              <span className="mx-0.5">&middot;</span>
              <span>{formatTime(payment.time || payment.payment_time)}</span>
            </>
          )}
        </div>
        {payment.notes && (
          <p className="text-xs text-slate-400 dark:text-slate-500 truncate mt-0.5">{payment.notes}</p>
        )}
      </div>

      <div className="flex items-center gap-1 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
        {onEdit && (
          <button
            onClick={(e) => { e.stopPropagation(); setEditing(true); }}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-brand-600 hover:bg-brand-50 dark:hover:text-brand-400 dark:hover:bg-brand-500/10 transition-colors"
            aria-label="Edit payment"
          >
            <IconEdit className="w-3.5 h-3.5" />
          </button>
        )}
        {onDelete && (
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(payment); }}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-500/10 transition-colors"
            aria-label="Delete payment"
          >
            <IconTrash className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
