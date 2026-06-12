import { IconCheck, IconPause, IconAlert } from '../utils/icons';

const STATUS_MAP = {
  active: {
    label: 'Active',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20',
    icon: IconCheck,
  },
  fully_paid: {
    label: 'Fully Paid',
    className: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20',
    icon: IconCheck,
  },
  paused: {
    label: 'Paused',
    className: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20',
    icon: IconPause,
  },
  overdue: {
    label: 'Overdue',
    className: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20',
    icon: IconAlert,
  },
};

export default function StatusBadge({ status }) {
  const config = STATUS_MAP[status] || STATUS_MAP.active;
  const IconComponent = config.icon;

  return (
    <span className={`badge border ${config.className}`}>
      <IconComponent className="w-3 h-3" />
      {config.label}
    </span>
  );
}
