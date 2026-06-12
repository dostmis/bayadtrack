import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import BottomNav from './BottomNav';
import { IconMenu } from '../utils/icons';

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Sidebar (desktop) */}
      <Sidebar onClose={() => setSidebarOpen(false)} />

      {/* Main content area */}
      <div className="md:pl-64">
        {/* Mobile header */}
        <header className="sticky top-0 z-20 md:hidden
                            bg-white/95 backdrop-blur-lg border-b border-slate-200
                            dark:bg-slate-900/95 dark:border-slate-800">
          <div className="flex items-center justify-between h-14 px-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center">
                <span className="text-white font-heading font-bold text-base">B</span>
              </div>
              <h1 className="text-base font-heading font-bold text-slate-800 dark:text-slate-100">
                BayadTrack
              </h1>
            </div>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="w-10 h-10 flex items-center justify-center rounded-xl
                         text-slate-500 hover:bg-slate-100
                         dark:text-slate-400 dark:hover:bg-slate-800
                         transition-colors cursor-pointer
                         focus:outline-none focus:ring-2 focus:ring-brand-500"
              aria-label="Menu"
            >
              <IconMenu className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Desktop header (subtle) */}
        <header className="hidden md:flex items-center h-16 px-8
                           bg-white/80 backdrop-blur-lg border-b border-slate-100
                           dark:bg-slate-900/80 dark:border-slate-800
                           sticky top-0 z-20">
          <h2 className="text-lg font-heading font-semibold text-slate-700 dark:text-slate-200">
            {/* Page title can be injected via context or passed differently */}
          </h2>
        </header>

        {/* Page content */}
        <main className="px-4 py-4 pb-24 md:px-8 md:py-6 md:pb-8 animate-fade-in">
          <Outlet />
        </main>
      </div>

      {/* Bottom navigation (mobile) */}
      <BottomNav />

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm dark:bg-slate-950/60" />
          <div
            className="absolute left-0 top-0 bottom-0 w-72 bg-white shadow-card-lg animate-slide-up
                        dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <Sidebar onClose={() => setSidebarOpen(false)} />
          </div>
        </div>
      )}
    </div>
  );
}
