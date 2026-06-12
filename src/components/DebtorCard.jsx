import { useNavigate } from 'react-router-dom';
import { PHP } from '../utils/format';
import StatusBadge from './StatusBadge';
import ProgressBar from './ProgressBar';
import { IconPhone, IconChevronRight, IconDollar, IconArchive, IconUnarchive } from '../utils/icons';

export default function DebtorCard({ debtor, paidAmount = 0, onRecordPayment, onToggleArchive, isArchivedView }) {
  const navigate = useNavigate();
  const remaining = debtor.totalDebt - paidAmount;

  return (
    <div className="card overflow-hidden cursor-pointer group" onClick={() => navigate(`/debtors/${debtor.id}`)}>
      <div className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="min-w-0 flex-1">
            <h3 className="text-base font-heading font-semibold text-slate-800 dark:text-slate-100 truncate">
              {debtor.firstName} {debtor.lastName}
            </h3>
            {debtor.contactNumber && (
              <div className="flex items-center gap-1.5 mt-0.5">
                <IconPhone className="w-3 h-3 text-slate-400 dark:text-slate-500" />
                <span className="text-xs text-slate-500 dark:text-slate-400">{debtor.contactNumber}</span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            {/* Archive toggle button */}
            {onToggleArchive && (
              <button
                onClick={(e) => onToggleArchive(debtor, e)}
                className="w-8 h-8 flex items-center justify-center rounded-lg
                           text-slate-400 hover:text-slate-600 hover:bg-slate-100
                           dark:text-slate-500 dark:hover:text-slate-300 dark:hover:bg-slate-800
                           transition-colors cursor-pointer
                           focus:outline-none focus:ring-2 focus:ring-brand-500"
                aria-label={debtor.isArchived ? 'Unarchive' : 'Archive'}
                title={debtor.isArchived ? 'Restore from archive' : 'Archive this debtor'}
              >
                {debtor.isArchived ? (
                  <IconUnarchive className="w-4 h-4" />
                ) : (
                  <IconArchive className="w-4 h-4" />
                )}
              </button>
            )}
            <StatusBadge status={debtor.status} />
          </div>
        </div>

        {/* Archived indicator */}
        {debtor.isArchived && (
          <div className="mb-3">
            <span className="badge bg-slate-100 text-slate-500 border border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700">
              <IconArchive className="w-3 h-3" />
              Archived {debtor.archived_at ? new Date(debtor.archived_at).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' }) : ''}
            </span>
          </div>
        )}

        {/* Amounts */}
        <div className="grid grid-cols-3 gap-3 mb-3">
          <div>
            <p className="text-xs text-slate-400 dark:text-slate-500 mb-0.5">Total Debt</p>
            <p className="text-sm font-heading font-semibold text-slate-800 dark:text-slate-100">
              {PHP.format(debtor.totalDebt)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400 dark:text-slate-500 mb-0.5">Paid</p>
            <p className="text-sm font-heading font-semibold text-accent-600 dark:text-accent-400">
              {PHP.format(paidAmount)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400 dark:text-slate-500 mb-0.5">Balance</p>
            <p className="text-sm font-heading font-semibold text-slate-800 dark:text-slate-100">
              {PHP.format(remaining)}
            </p>
          </div>
        </div>

        {/* Progress */}
        <ProgressBar value={paidAmount} max={debtor.totalDebt} size="sm" />

        {/* Footer */}
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-50 dark:border-slate-800">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {PHP.format(debtor.dailyPayment)}/day
          </span>
          <div className="flex items-center gap-1">
            {!debtor.isArchived && (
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
            )}
            <IconChevronRight className="w-5 h-5 text-slate-300 dark:text-slate-600 group-hover:text-slate-500 dark:group-hover:text-slate-400 transition-colors" />
          </div>
        </div>
      </div>
    </div>
  );
}
