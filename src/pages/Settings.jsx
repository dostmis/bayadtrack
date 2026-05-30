import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { currentUser } from '../data/sampleData';
import { DATE_FULL } from '../utils/format';
import {
  IconUser, IconDownload, IconUpload, IconLogout,
  IconBell, IconChevronRight, IconCheck, IconInfo,
} from '../utils/icons';

export default function Settings() {
  const navigate = useNavigate();
  const [name, setName] = useState(currentUser.name);
  const [email, setEmail] = useState(currentUser.email);
  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="max-w-lg mx-auto space-y-5">
      <div>
        <h2 className="text-xl font-heading font-bold text-slate-800 md:text-2xl">
          Settings
        </h2>
        <p className="text-sm text-slate-500">Manage your account and preferences</p>
      </div>

      {/* Profile */}
      <div className="card p-5">
        <div className="flex items-center gap-4 mb-5">
          <div className="w-16 h-16 rounded-2xl bg-brand-100 flex items-center justify-center">
            <span className="text-2xl font-heading font-bold text-brand-700">
              {currentUser.name.split(' ').map((n) => n[0]).join('')}
            </span>
          </div>
          <div>
            <h3 className="text-lg font-heading font-semibold text-slate-800">
              {currentUser.name}
            </h3>
            <p className="text-sm text-slate-500">{currentUser.role}</p>
            <p className="text-xs text-slate-400">Joined {DATE_FULL.format(new Date(currentUser.joinDate))}</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label htmlFor="settingsName" className="label">Full Name</label>
            <input
              id="settingsName"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label htmlFor="settingsEmail" className="label">Email</label>
            <input
              id="settingsEmail"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field"
            />
          </div>
          <button type="submit" className="btn-primary w-full">
            {saved ? (
              <>
                <IconCheck className="w-4 h-4" />
                Saved
              </>
            ) : (
              'Save Changes'
            )}
          </button>
        </form>
      </div>

      {/* Currency & Region */}
      <div className="card p-0 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-50">
          <h3 className="text-base font-heading font-semibold text-slate-800">
            Preferences
          </h3>
        </div>

        <div className="divide-y divide-slate-50">
          <div className="flex items-center justify-between px-5 py-3 cursor-pointer hover:bg-slate-50 transition-colors">
            <div>
              <p className="text-sm font-medium text-slate-800">Currency</p>
              <p className="text-xs text-slate-500">Philippine Peso (PHP)</p>
            </div>
            <span className="badge bg-brand-50 text-brand-700 border border-brand-200">
              PHP
            </span>
          </div>

          <div className="flex items-center justify-between px-5 py-3">
            <div>
              <p className="text-sm font-medium text-slate-800">Notifications</p>
              <p className="text-xs text-slate-500">Overdue payment alerts</p>
            </div>
            <div className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                defaultChecked
                className="sr-only peer"
                id="notifToggle"
              />
              <label
                htmlFor="notifToggle"
                className="w-11 h-6 bg-slate-200 peer-checked:bg-brand-600 rounded-full
                           after:content-[''] after:absolute after:top-[2px] after:start-[2px]
                           after:bg-white after:rounded-full after:h-5 after:w-5
                           after:transition-all peer-checked:after:translate-x-full
                           transition-colors cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Data Management */}
      <div className="card p-0 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-50">
          <h3 className="text-base font-heading font-semibold text-slate-800">
            Data Management
          </h3>
        </div>

        <div className="divide-y divide-slate-50">
          <button
            className="w-full flex items-center justify-between px-5 py-3.5
                       hover:bg-slate-50 transition-colors cursor-pointer
                       focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-inset"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-accent-50 flex items-center justify-center">
                <IconDownload className="w-4 h-4 text-accent-600" />
              </div>
              <div className="text-left">
                <p className="text-sm font-medium text-slate-800">Export Data</p>
                <p className="text-xs text-slate-400">Download debtors and payments as CSV</p>
              </div>
            </div>
            <IconChevronRight className="w-5 h-5 text-slate-300" />
          </button>

          <button
            className="w-full flex items-center justify-between px-5 py-3.5
                       hover:bg-slate-50 transition-colors cursor-pointer
                       focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-inset"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-brand-50 flex items-center justify-center">
                <IconUpload className="w-4 h-4 text-brand-600" />
              </div>
              <div className="text-left">
                <p className="text-sm font-medium text-slate-800">Import Data</p>
                <p className="text-xs text-slate-400">Restore from a backup file</p>
              </div>
            </div>
            <IconChevronRight className="w-5 h-5 text-slate-300" />
          </button>
        </div>
      </div>

      {/* PWA / App Info */}
      <div className="card p-0 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-50">
          <h3 className="text-base font-heading font-semibold text-slate-800">
            About BayadTrack
          </h3>
        </div>
        <div className="px-5 py-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-slate-500">Version</span>
            <span className="text-slate-800 font-medium">1.0.0</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-500">App Type</span>
            <span className="text-slate-800 font-medium">PWA (Installable)</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-500">Data Storage</span>
            <span className="text-slate-800 font-medium">Local First</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-500">API Ready</span>
            <span className="badge bg-accent-50 text-accent-700 border border-accent-200">
              Laravel + PostgreSQL
            </span>
          </div>
        </div>
      </div>

      {/* Install PWA */}
      <div className="card p-5 bg-slate-50 border-slate-200">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-600 flex items-center justify-center flex-shrink-0">
            <IconInfo className="w-5 h-5 text-white" />
          </div>
          <div>
            <h4 className="text-sm font-heading font-semibold text-slate-800 mb-1">
              Install on your phone
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Open this app in your mobile browser and tap "Add to Home Screen"
              to install BayadTrack as a standalone app. Works offline!
            </p>
          </div>
        </div>
      </div>

      {/* Sign Out */}
      <button
        onClick={() => navigate('/login')}
        className="w-full flex items-center justify-center gap-2 px-4 py-3
                   rounded-2xl border border-red-200 text-red-600 font-heading font-medium text-sm
                   hover:bg-red-50 active:bg-red-100 transition-colors cursor-pointer
                   focus:outline-none focus:ring-2 focus:ring-red-500"
      >
        <IconLogout className="w-4 h-4" />
        Sign Out
      </button>
    </div>
  );
}
