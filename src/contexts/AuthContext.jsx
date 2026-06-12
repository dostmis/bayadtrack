import { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import api from '../api/client';

const AuthContext = createContext();
const ACTIVITY_THROTTLE_MS = 1000; // throttle activity writes to localStorage
const IDLE_CHECK_INTERVAL_MS = 60 * 1000; // poll for session expiry every minute
const ACTIVITY_EVENTS = ['mousedown', 'keydown', 'touchstart', 'scroll', 'click'];

export function AuthProvider({ children }) {
  const [user, setUser] = useState(api.user);
  const [isAuthenticated, setIsAuthenticated] = useState(api.isAuthenticated());
  const [loading, setLoading] = useState(false);
  const lastRecordedRef = useRef(0);

  const login = useCallback(async (email, password) => {
    setLoading(true);
    try {
      const data = await api.post('/login', { email, password });
      api.setAuth(data.token, data.user);
      setUser(data.user);
      setIsAuthenticated(true);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/logout');
    } catch (e) { /* ignore */ }
    api.clearAuth();
    setUser(null);
    setIsAuthenticated(false);
  }, []);

  // Keep `user` in sync with `isAuthenticated` so stale user data doesn't
  // linger in memory after a session expires.
  useEffect(() => {
    if (!isAuthenticated && user) {
      setUser(null);
    }
  }, [isAuthenticated, user]);

  // Periodic re-check: even if the tab is sitting idle, this catches the
  // moment the 12-hour window expires and flushes auth state.
  useEffect(() => {
    const id = setInterval(() => {
      setIsAuthenticated(api.isAuthenticated());
    }, IDLE_CHECK_INTERVAL_MS);
    return () => clearInterval(id);
  }, []);

  // Activity listeners: while the user is interacting, refresh the idle
  // timer. The handler also catches the edge case where the user returns
  // just after the timer would have expired (tab was throttled, interval
  // hadn't ticked yet) and forces a state re-evaluation.
  useEffect(() => {
    if (!isAuthenticated) return;
    const handleActivity = () => {
      const now = Date.now();
      if (now - lastRecordedRef.current < ACTIVITY_THROTTLE_MS) return;
      lastRecordedRef.current = now;

      if (!api.isAuthenticated()) {
        // Idle window already crossed on the next call - force re-login.
        setIsAuthenticated(false);
        return;
      }
      api.recordActivity();
    };
    ACTIVITY_EVENTS.forEach((e) => window.addEventListener(e, handleActivity, { passive: true }));
    return () => {
      ACTIVITY_EVENTS.forEach((e) => window.removeEventListener(e, handleActivity));
    };
  }, [isAuthenticated]);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
