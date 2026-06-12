export default function StatCard({
  label,
  value,
  subtext,
  icon: Icon,
  trend,
  color = 'blue',
  onClick,
}) {
  const colorClasses = {
    blue: 'bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400',
    green: 'bg-accent-50 text-accent-600 dark:bg-accent-500/10 dark:text-accent-400',
    amber: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400',
    red: 'bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400',
    purple: 'bg-purple-50 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400',
    slate: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
  };

  const iconColor = colorClasses[color] || colorClasses.blue;

  const Wrapper = onClick ? 'button' : 'div';

  return (
    <Wrapper
      onClick={onClick}
      className={`card p-4 flex flex-col gap-2 w-full text-left
        ${onClick ? 'cursor-pointer hover:shadow-card-lg active:scale-[0.98] transition-all duration-150' : ''}`}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-heading font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
          {label}
        </span>
        {Icon && (
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${iconColor}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      <div className="flex items-baseline gap-2">
        <span className="text-2xl font-heading font-bold text-slate-800 dark:text-slate-100 tracking-tight">
          {value}
        </span>
        {trend !== undefined && (
          <span className={`inline-flex items-center gap-0.5 text-xs font-heading font-medium
            ${trend > 0 ? 'text-accent-600 dark:text-accent-400' : trend < 0 ? 'text-red-500' : 'text-slate-400'}`}
          >
            {trend > 0 ? (
              <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="12" y1="19" x2="12" y2="5" /><polyline points="5,12 12,5 19,12" /></svg>
            ) : trend < 0 ? (
              <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19" /><polyline points="19,12 12,19 5,12" /></svg>
            ) : null}
            {Math.abs(trend)}%
          </span>
        )}
      </div>

      {subtext && (
        <span className="text-xs text-slate-500 dark:text-slate-400 font-body">{subtext}</span>
      )}
    </Wrapper>
  );
}
