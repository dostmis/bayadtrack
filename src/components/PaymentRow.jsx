import { PHP, relativeDate, TIME } from '../utils/format';
import { IconDollar, IconClock, IconUser } from '../utils/icons';

export default function PaymentRow({ payment, showDebtor = true, compact = false }) {
  return (
    <div className="kv-row hover:bg-slate-50 rounded-lg px-3 -mx-3 transition-colors duration-100">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-9 h-9 rounded-xl bg-accent-50 flex items-center justify-center flex-shrink-0">
          <IconDollar className="w-4 h-4 text-accent-600" />
        </div>
        <div className="min-w-0">
          {showDebtor && (
            <div className="flex items-center gap-1.5">
              <IconUser className="w-3 h-3 text-slate-400 flex-shrink-0" />
              <p className="text-sm font-medium text-slate-800 font-heading truncate">
                {payment.debtorName}
              </p>
            </div>
          )}
          {!showDebtor && (
            <p className="text-sm font-medium text-slate-800 font-heading">
              {PHP.format(payment.amount)}
            </p>
          )}
          {payment.notes && (
            <p className="text-xs text-slate-400 truncate mt-0.5">{payment.notes}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3 flex-shrink-0 text-right">
        <div>
          <p className="text-sm font-heading font-semibold text-slate-800">
            {PHP.format(payment.amount)}
          </p>
          <div className="flex items-center gap-1 justify-end text-xs text-slate-400">
            <IconClock className="w-3 h-3" />
            <span>{relativeDate(payment.date)}</span>
            {!compact && <span className="mx-0.5">·</span>}
            {!compact && <span>{payment.time}</span>}
          </div>
        </div>
      </div>
    </div>
  );
}
