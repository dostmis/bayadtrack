import { useLocation, useNavigate } from 'react-router-dom';
import {
  IconHome, IconUsers, IconPlus, IconHistory, IconSettings
} from '../utils/icons';
import ThemeToggle from './ThemeToggle';

const NAV_ITEMS = [
  { path: '/dashboard', label: 'Home', icon: IconHome },
  { path: '/debtors', label: 'Debtors', icon: IconUsers },
  { path: '/record', label: 'Record', icon: IconPlus, highlight: true },
  { path: '/history', label: 'History', icon: IconHistory },
  { path: '/settings', label: 'Settings', icon: IconSettings },
];

export default function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path) => {
    if (path === '/record') return location.pathname === '/record';
    return location.pathname.startsWith(path);
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40
                    bg-white/95 backdrop-blur-lg
                    dark:bg-slate-900/95
                    border-t border-slate-200 dark:border-slate-800
                    safe-bottom md:hidden">
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto">
        {NAV_ITEMS.map((item) => {
          const active = isActive(item.path);
          const Icon = item.icon;

          if (item.highlight) {
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className="relative -mt-6 w-14 h-14 rounded-2xl bg-brand-600 text-white
                           shadow-lg shadow-brand-600/30 flex items-center justify-center
                           hover:bg-brand-700 active:scale-95
                           transition-all duration-150 cursor-pointer
                           focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2
                           dark:focus:ring-offset-slate-900"
                aria-label={item.label}
              >
                <Icon className="w-6 h-6" />
              </button>
            );
          }

          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 min-w-[48px]
                         transition-colors duration-150 cursor-pointer
                         focus:outline-none focus:ring-2 focus:ring-brand-500 rounded-xl
                         ${active
                           ? 'text-brand-600 dark:text-brand-400'
                           : 'text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300'
                         }`}
              aria-label={item.label}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-heading font-medium leading-none">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
