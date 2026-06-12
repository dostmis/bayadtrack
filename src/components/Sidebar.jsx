import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  IconDashboard, IconUsers, IconReceipt, IconHistory,
  IconChart, IconSettings, IconLogout, IconDollar,
} from '../utils/icons';
import ThemeToggle from './ThemeToggle';

const SIDEBAR_ITEMS = [
  { path: '/dashboard', label: 'Dashboard', icon: IconDashboard },
  { path: '/debtors', label: 'Debtors', icon: IconUsers },
  { path: '/history', label: 'Payments', icon: IconReceipt },
  { path: '/reports', label: 'Reports', icon: IconChart },
  { path: '/settings', label: 'Settings', icon: IconSettings },
];

export default function Sidebar({ onClose }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const initials = user?.name?.split(' ').map(n => n[0]).join('') || 'U';
  const userName = user?.name || 'User';

  const isActive = (path) => {
    if (path === '/dashboard') return location.pathname === '/dashboard';
    return location.pathname.startsWith(path);
  };

  const handleNav = (path) => {
    navigate(path);
    onClose?.();
  };

  return (
    <aside className="hidden md:flex md:flex-col md:w-64 md:fixed md:inset-y-0 md:left-0
                        bg-white border-r border-slate-200 z-30
                        dark:bg-slate-900 dark:border-slate-800">
      {/* Logo */}
      <div className="h-16 flex items-center gap-3 px-6 border-b border-slate-100 flex-shrink-0
                      dark:border-slate-800">
        <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center flex-shrink-0">
          <span className="text-white font-heading font-bold text-lg">B</span>
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-lg font-heading font-bold text-slate-800 leading-tight dark:text-slate-100">
            BayadTrack
          </h1>
          <p className="text-[10px] text-slate-400 font-medium leading-tight dark:text-slate-500">
            Debt Payment Tracker
          </p>
        </div>
        <ThemeToggle />
      </div>

      {/* Nav Items */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {SIDEBAR_ITEMS.map((item) => {
          const active = isActive(item.path);
          const Icon = item.icon;

          return (
            <button
              key={item.path}
              onClick={() => handleNav(item.path)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl
                         font-heading text-sm font-medium transition-colors duration-150
                         cursor-pointer min-h-[44px]
                         focus:outline-none focus:ring-2 focus:ring-brand-500
                         ${active
                           ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-400'
                           : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200'
                         }`}
            >
              <Icon className={`w-5 h-5 ${active ? 'text-brand-600 dark:text-brand-400' : 'text-slate-400 dark:text-slate-500'}`} />
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Quick Record Button */}
      <div className="px-4 py-3 border-t border-slate-100 dark:border-slate-800">
        <button
          onClick={() => handleNav('/record')}
          className="btn-accent w-full gap-2"
        >
          <IconDollar className="w-5 h-5" />
          Record Payment
        </button>
      </div>

      {/* User */}
      <div className="px-4 py-3 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-brand-100 flex items-center justify-center flex-shrink-0
                          dark:bg-brand-500/10">
            <span className="text-sm font-heading font-semibold text-brand-700 dark:text-brand-400">{initials}</span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-slate-800 truncate dark:text-slate-200">
              {userName}
            </p>
            <p className="text-xs text-slate-400 truncate dark:text-slate-500">Lender</p>
          </div>
          <button
            onClick={async () => { await logout(); navigate('/login'); }}
            className="w-8 h-8 flex items-center justify-center rounded-lg
                       text-slate-400 hover:text-red-500 hover:bg-red-50
                       dark:text-slate-500 dark:hover:text-red-400 dark:hover:bg-red-500/10
                       transition-colors duration-150 cursor-pointer
                       focus:outline-none focus:ring-2 focus:ring-red-400"
            aria-label="Sign out"
          >
            <IconLogout className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
