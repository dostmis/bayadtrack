// In both dev and production, use same-origin /api
// Dev: Vite proxies /api → Laravel backend
// Production: nginx proxies /api → PHP-FPM
const API_BASE = '/api';

// Client-side idle timeout: 12 hours of no user activity = auto logout.
// (Sanctum personal access tokens don't expire on the server, so without this
// the app would show "logged in" forever even if the server-side token died.)
const SESSION_IDLE_MS = 12 * 60 * 60 * 1000;
const TOKEN_KEY = 'bayadtrack-auth-token';
const USER_KEY = 'bayadtrack-auth-user';
const ACTIVITY_KEY = 'bayadtrack-auth-last-activity';

class ApiClient {
  constructor() {
    this.token = localStorage.getItem(TOKEN_KEY) || null;
    this.user = null;
    this.lastActivityAt = null;
    try {
      const stored = localStorage.getItem(USER_KEY);
      if (stored) this.user = JSON.parse(stored);
      const activity = localStorage.getItem(ACTIVITY_KEY);
      if (activity) this.lastActivityAt = parseInt(activity, 10);
      // Backfill: token from an older version may have no activity record.
      // Stamp it to now so the user isn't immediately kicked out after upgrade.
      if (this.token && !this.lastActivityAt) {
        this.lastActivityAt = Date.now();
        localStorage.setItem(ACTIVITY_KEY, String(this.lastActivityAt));
      }
    } catch (e) {
      this.user = null;
    }
  }

  async fetch(path, options = {}) {
    const url = `${API_BASE}${path}`;
    const headers = {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const res = await fetch(url, {
      ...options,
      headers,
    });

    if (res.status === 401) {
      this.clearAuth();
      throw new ApiError('Unauthorized', 401);
    }

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new ApiError(body.message || res.statusText, res.status, body);
    }

    // Successful authenticated call - bump the idle timer
    if (this.token) {
      this.recordActivity();
    }

    return res.json();
  }

  get(path) { return this.fetch(path); }
  post(path, data) { return this.fetch(path, { method: 'POST', body: JSON.stringify(data) }); }
  put(path, data) { return this.fetch(path, { method: 'PUT', body: JSON.stringify(data) }); }
  patch(path, data) { return this.fetch(path, { method: 'PATCH', body: JSON.stringify(data) }); }
  delete(path) { return this.fetch(path, { method: 'DELETE' }); }

  // --- Auth ---
  setAuth(token, user) {
    this.token = token;
    this.user = user;
    this.lastActivityAt = Date.now();
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    localStorage.setItem(ACTIVITY_KEY, String(this.lastActivityAt));
  }

  clearAuth() {
    this.token = null;
    this.user = null;
    this.lastActivityAt = null;
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(ACTIVITY_KEY);
  }

  recordActivity() {
    if (!this.token) return;
    this.lastActivityAt = Date.now();
    localStorage.setItem(ACTIVITY_KEY, String(this.lastActivityAt));
  }

  isAuthenticated() {
    if (!this.token) return false;
    if (!this.lastActivityAt) return false;
    return Date.now() - this.lastActivityAt < SESSION_IDLE_MS;
  }
}

export class ApiError extends Error {
  constructor(message, status, body = {}) {
    super(message);
    this.status = status;
    this.body = body;
  }
}

const api = new ApiClient();
export default api;
