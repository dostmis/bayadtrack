import { useLocation, useNavigate } from 'react-router-dom';
import {
  IconDashboard, IconUsers, IconReceipt, IconHistory,
  IconChart, IconSettings, IconLogout, IconDollar,
} from '../utils/icons';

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
                        bg-white border-r border-slate-200 z-30">
      {/* Logo */}
      <div className="h-16 flex items-center gap-3 px-6 border-b border-slate-100 flex-shrink-0">
        <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center flex-shrink-0">
          <span className="text-white font-heading font-bold text-lg">B</span>
        </div>
        <div className="min-w-0">
          <h1 className="text-lg font-heading font-bold text-slate-800 leading-tight">
            BayadTrack
          </h1>
          <p className="text-[10px] text-slate-400 font-medium leading-tight">
            Debt Payment Tracker
          </p>
        </div>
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
                           ? 'bg-brand-50 text-brand-700'
                           : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                         }`}
            >
              <Icon className={`w-5 h-5 ${active ? 'text-brand-600' : 'text-slate-400'}`} />
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Quick Record Button */}
      <div className="px-4 py-3 border-t border-slate-100">
        <button
          onClick={() => handleNav('/record')}
          className="btn-accent w-full gap-2"
        >
          <IconDollar className="w-5 h-5" />
          Record Payment
        </button>
      </div>

      {/* User */}
      <div className="px-4 py-3 border-t border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-brand-100 flex items-center justify-center flex-shrink-0">
            <span className="text-sm font-heading font-semibold text-brand-700">BC</span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-slate-800 truncate">
              Ben Castillo
            </p>
            <p className="text-xs text-slate-400 truncate">Lender</p>
          </div>
          <button
            onClick={() => handleNav('/login')}
            className="w-8 h-8 flex items-center justify-center rounded-lg
                       text-slate-400 hover:text-red-500 hover:bg-red-50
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
