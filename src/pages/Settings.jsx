import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import api from '../api/client';
import { DATE_FULL } from '../utils/format';
import {
  IconDownload, IconUpload, IconLogout,
  IconChevronRight, IconCheck, IconInfo,
} from '../utils/icons';
import ThemeToggle from '../components/ThemeToggle';

export default function Settings() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { isDark } = useTheme();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = { name, email };
      if (password) {
        payload.password = password;
        payload.password_confirmation = passwordConfirm;
      }
      const data = await api.put('/user/profile', payload);
      // Update the user in the API client cache
      api.user = data.user;
      localStorage.setItem('bayadtrack-auth-user', JSON.stringify(data.user));
      setPassword('');
      setPasswordConfirm('');
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err.message || 'Failed to save. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="max-w-lg mx-auto space-y-5">
      <div>
        <h2 className="text-xl font-heading font-bold text-slate-800 dark:text-slate-100 md:text-2xl">Settings</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">Manage your account and preferences</p>
      </div>

      <div className="card p-5">
        <div className="flex items-center gap-4 mb-5">
          <div className="w-16 h-16 rounded-2xl bg-brand-100 dark:bg-brand-500/10 flex items-center justify-center">
            <span className="text-2xl font-heading font-bold text-brand-700 dark:text-brand-400">
              {user?.name?.split(' ').map(n => n[0]).join('') || 'U'}
            </span>
          </div>
          <div>
            <h3 className="text-lg font-heading font-semibold text-slate-800 dark:text-slate-100">{user?.name || 'User'}</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">{user?.role || 'Lender'}</p>
            <p className="text-xs text-slate-400 dark:text-slate-500">Joined {user?.created_at ? DATE_FULL.format(new Date(user.created_at)) : '—'}</p>
          </div>
        </div>
        <form onSubmit={handleSave} className="space-y-4">
          <div><label htmlFor="settingsName" className="label">Full Name</label><input id="settingsName" type="text" value={name} onChange={(e) => { setName(e.target.value); setSaved(false); }} className="input-field" /></div>
          <div><label htmlFor="settingsEmail" className="label">Email</label><input id="settingsEmail" type="email" value={email} onChange={(e) => { setEmail(e.target.value); setSaved(false); }} className="input-field" /></div>

          <div className="border-t border-slate-100 dark:border-slate-800 pt-4">
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">Change password (optional — leave blank to keep current)</p>
            <div className="space-y-3">
              <div><label htmlFor="settingsPass" className="label">New Password</label><input id="settingsPass" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="input-field" placeholder="Min. 6 characters" /></div>
              <div><label htmlFor="settingsPassConfirm" className="label">Confirm New Password</label><input id="settingsPassConfirm" type="password" value={passwordConfirm} onChange={(e) => setPasswordConfirm(e.target.value)} className="input-field" placeholder="Re-enter password" /></div>
            </div>
          </div>

          {error && <div className="p-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-sm text-red-700 dark:text-red-400">{error}</div>}

          <button type="submit" disabled={saving} className="btn-primary w-full">
            {saving ? (
              <><svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg> Saving...</>
            ) : saved ? (
              <><IconCheck className="w-4 h-4" /> Profile Updated</>
            ) : (
              'Save Changes'
            )}
          </button>
        </form>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-50 dark:border-slate-800"><h3 className="text-base font-heading font-semibold text-slate-800 dark:text-slate-100">Preferences</h3></div>
        <div className="divide-y divide-slate-50 dark:divide-slate-800">
          <div className="flex items-center justify-between px-5 py-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
            <div><p className="text-sm font-medium text-slate-800 dark:text-slate-200">Currency</p><p className="text-xs text-slate-500 dark:text-slate-400">Philippine Peso (PHP)</p></div>
            <span className="badge bg-brand-50 text-brand-700 border border-brand-200 dark:bg-brand-500/10 dark:text-brand-400 dark:border-brand-500/20">PHP</span>
          </div>
          <div className="flex items-center justify-between px-5 py-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
            <div><p className="text-sm font-medium text-slate-800 dark:text-slate-200">Appearance</p><p className="text-xs text-slate-500 dark:text-slate-400">{isDark ? 'Dark mode' : 'Light mode'}</p></div>
            <ThemeToggle />
          </div>
          <div className="flex items-center justify-between px-5 py-3">
            <div><p className="text-sm font-medium text-slate-800 dark:text-slate-200">Notifications</p><p className="text-xs text-slate-500 dark:text-slate-400">Overdue payment alerts</p></div>
            <div className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" defaultChecked className="sr-only peer" id="notifToggle" />
              <label htmlFor="notifToggle" className="w-11 h-6 bg-slate-200 dark:bg-slate-700 peer-checked:bg-brand-600 rounded-full after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full transition-colors cursor-pointer" />
            </div>
          </div>
        </div>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-50 dark:border-slate-800"><h3 className="text-base font-heading font-semibold text-slate-800 dark:text-slate-100">Data Management</h3></div>
        <div className="divide-y divide-slate-50 dark:divide-slate-800">
          <button className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-inset">
            <div className="flex items-center gap-3"><div className="w-9 h-9 rounded-xl bg-accent-50 dark:bg-accent-500/10 flex items-center justify-center"><IconDownload className="w-4 h-4 text-accent-600 dark:text-accent-400" /></div><div className="text-left"><p className="text-sm font-medium text-slate-800 dark:text-slate-200">Export Data</p><p className="text-xs text-slate-400 dark:text-slate-500">Download debtors and payments as CSV</p></div></div>
            <IconChevronRight className="w-5 h-5 text-slate-300 dark:text-slate-600" />
          </button>
          <button className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-inset">
            <div className="flex items-center gap-3"><div className="w-9 h-9 rounded-xl bg-brand-50 dark:bg-brand-500/10 flex items-center justify-center"><IconUpload className="w-4 h-4 text-brand-600 dark:text-brand-400" /></div><div className="text-left"><p className="text-sm font-medium text-slate-800 dark:text-slate-200">Import Data</p><p className="text-xs text-slate-400 dark:text-slate-500">Restore from a backup file</p></div></div>
            <IconChevronRight className="w-5 h-5 text-slate-300 dark:text-slate-600" />
          </button>
        </div>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-50 dark:border-slate-800"><h3 className="text-base font-heading font-semibold text-slate-800 dark:text-slate-100">About BayadTrack</h3></div>
        <div className="px-5 py-4 space-y-2">
          <div className="flex justify-between text-sm"><span className="text-slate-500 dark:text-slate-400">Version</span><span className="text-slate-800 dark:text-slate-200 font-medium">1.0.0</span></div>
          <div className="flex justify-between text-sm"><span className="text-slate-500 dark:text-slate-400">Backend</span><span className="text-slate-800 dark:text-slate-200 font-medium">Laravel 13 + PostgreSQL</span></div>
          <div className="flex justify-between text-sm"><span className="text-slate-500 dark:text-slate-400">Auth</span><span className="text-slate-800 dark:text-slate-200 font-medium">Sanctum API Tokens</span></div>
        </div>
      </div>

      <div className="card p-5 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-600 flex items-center justify-center flex-shrink-0"><IconInfo className="w-5 h-5 text-white" /></div>
          <div><h4 className="text-sm font-heading font-semibold text-slate-800 dark:text-slate-200 mb-1">Install on your phone</h4><p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">Open this app in your mobile browser and tap "Add to Home Screen" to install BayadTrack as a standalone app.</p></div>
        </div>
      </div>

      <button onClick={handleLogout}
        className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400 font-heading font-medium text-sm hover:bg-red-50 dark:hover:bg-red-500/10 active:bg-red-100 dark:active:bg-red-500/20 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-red-500">
        <IconLogout className="w-4 h-4" /> Sign Out
      </button>
    </div>
  );
}
