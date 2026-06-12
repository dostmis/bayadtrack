import { useTheme } from '../contexts/ThemeContext';

export default function ThemeToggle({ className = '' }) {
  const { isDark, toggle } = useTheme();

  return (
    <div
      onClick={toggle}
      role="switch"
      aria-checked={isDark}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggle();
        }
      }}
      className={`relative w-[52px] h-[28px] rounded-full transition-colors duration-200
                  cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-500
                  focus:ring-offset-2 dark:focus:ring-offset-slate-900
                  ${isDark ? 'bg-brand-600' : 'bg-slate-300'}
                  ${className}`}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {/* Circle knob — pointer-events-none so clicks always hit the parent div */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-[3px] left-[3px] w-[22px] h-[22px] rounded-full
                   bg-white shadow-sm flex items-center justify-center
                   transition-transform duration-200 ease-out"
        style={{ transform: isDark ? 'translateX(24px)' : 'translateX(0)' }}
      >
        {isDark ? (
          <svg className="w-3 h-3 text-brand-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
          </svg>
        ) : (
          <svg className="w-3 h-3 text-amber-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="5" />
            <line x1="12" y1="1" x2="12" y2="3" />
            <line x1="12" y1="21" x2="12" y2="23" />
            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
            <line x1="1" y1="12" x2="3" y2="12" />
            <line x1="21" y1="12" x2="23" y2="12" />
            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
          </svg>
        )}
      </span>
    </div>
  );
}
