import { useNavigate } from 'react-router-dom';
import { PHP, percent } from '../utils/format';
import StatusBadge from './StatusBadge';
import ProgressBar from './ProgressBar';
import { IconPhone, IconChevronRight, IconDollar } from '../utils/icons';

export default function DebtorCard({ debtor, paidAmount = 0, onRecordPayment }) {
  const navigate = useNavigate();
  const remaining = debtor.totalDebt - paidAmount;

  return (
    <div className="card overflow-hidden cursor-pointer group" onClick={() => navigate(`/debtors/${debtor.id}`)}>
      <div className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="min-w-0 flex-1">
            <h3 className="text-base font-heading font-semibold text-slate-800 truncate">
              {debtor.firstName} {debtor.lastName}
            </h3>
            {debtor.contactNumber && (
              <div className="flex items-center gap-1.5 mt-0.5">
                <IconPhone className="w-3 h-3 text-slate-400" />
                <span className="text-xs text-slate-500">{debtor.contactNumber}</span>
              </div>
            )}
          </div>
          <StatusBadge status={debtor.status} />
        </div>

        {/* Amounts */}
        <div className="grid grid-cols-3 gap-3 mb-3">
          <div>
            <p className="text-xs text-slate-400 mb-0.5">Total Debt</p>
            <p className="text-sm font-heading font-semibold text-slate-800">
              {PHP.format(debtor.totalDebt)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400 mb-0.5">Paid</p>
            <p className="text-sm font-heading font-semibold text-accent-600">
              {PHP.format(paidAmount)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400 mb-0.5">Balance</p>
            <p className="text-sm font-heading font-semibold text-slate-800">
              {PHP.format(remaining)}
            </p>
          </div>
        </div>

        {/* Progress */}
        <ProgressBar value={paidAmount} max={debtor.totalDebt} size="sm" />

        {/* Footer */}
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-50">
          <span className="text-xs text-slate-500">
            {PHP.format(debtor.dailyPayment)}/day
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRecordPayment?.(debtor);
              }}
              className="btn-accent text-xs px-3 py-1.5 rounded-lg min-h-[36px]"
            >
              <IconDollar className="w-3.5 h-3.5" />
              Record
            </button>
            <IconChevronRight className="w-5 h-5 text-slate-300 group-hover:text-slate-500 transition-colors" />
          </div>
        </div>
      </div>
    </div>
  );
}
