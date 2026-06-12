export default function ProgressBar({ value = 0, max = 100, size = 'md', showLabel = true, className = '' }) {
  const pct = Math.min(100, Math.max(0, max > 0 ? (value / max) * 100 : 0));

  const heights = { sm: 'h-1.5', md: 'h-2.5', lg: 'h-4' };
  const color = pct >= 100
    ? 'bg-accent-500'
    : pct >= 50
      ? 'bg-brand-500'
      : pct > 0
        ? 'bg-amber-400'
        : 'bg-slate-200 dark:bg-slate-700';

  return (
    <div className={`w-full ${className}`}>
      {showLabel && (
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            {pct.toFixed(0)}% paid
          </span>
          {pct >= 100 && (
            <span className="text-xs text-accent-600 dark:text-accent-400 font-medium">
              Complete
            </span>
          )}
        </div>
      )}
      <div className={`w-full ${heights[size]} bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden`}>
        <div
          className={`${heights[size]} ${color} rounded-full transition-all duration-500 ease-out`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
