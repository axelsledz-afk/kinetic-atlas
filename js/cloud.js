/**
 * Kinetic Atlas: zero-dependency native ESM Supabase Auth (PKCE S256) + PostgREST client.
 * Completely optional — the entire site works offline and signed out with zero network calls.
 */

export const SUPABASE_URL = 'https://yivknohsrybsowxivcab.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_5VpqQB-cljcBg3hUTGSHEg_6ijPCCUX';

const AUTH_KEY = 'ka_auth_v1';
const PKCE_KEY = 'ka_pkce_v1';

let _session = null;
let _inbox = [];
let _saved = [];
let _tokens = [];
let _busy = false;
let _ready = false;
const _subs = new Set();

function notify() {
  for (const fn of _subs) {
    try { fn(); } catch { /* isolate subscriber errors */ }
  }
}

function readJson(storage, key) {
  try {
    const raw = storage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeJson(storage, key, val) {
  try {
    if (val == null) storage.removeItem(key);
    else storage.setItem(key, JSON.stringify(val));
  } catch { /* private browsing */ }
}

function saveVerifier(v) {
  try { sessionStorage.setItem(PKCE_KEY, v); } catch { /* ignore */ }
  try { localStorage.setItem(PKCE_KEY, v); } catch { /* ignore */ }
}

function loadVerifier() {
  let v = null;
  try { v = sessionStorage.getItem(PKCE_KEY); } catch { /* ignore */ }
  if (!v) {
    try { v = localStorage.getItem(PKCE_KEY); } catch { /* ignore */ }
  }
  return v || '';
}

function clearVerifier() {
  try { sessionStorage.removeItem(PKCE_KEY); } catch { /* ignore */ }
  try { localStorage.removeItem(PKCE_KEY); } catch { /* ignore */ }
}

function base64Url(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function bytesToHex(bytes) {
  let out = '';
  for (let i = 0; i < bytes.length; i++) out += bytes[i].toString(16).padStart(2, '0');
  return out;
}

async function sha256Bytes(text) {
  if (!globalThis.crypto?.subtle) throw new Error('Web Crypto unavailable');
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return new Uint8Array(buf);
}

async function sha256Hex(text) {
  return bytesToHex(await sha256Bytes(text));
}

async function createPkce() {
  const bytes = new Uint8Array(48);
  crypto.getRandomValues(bytes);
  const verifier = base64Url(bytes);
  const challenge = base64Url(await sha256Bytes(verifier));
  saveVerifier(verifier);
  return { verifier, challenge };
}

function redirectUrl() {
  return `${location.origin}${location.pathname}`;
}

function normalizeSession(data, fallbackUser = null) {
  if (!data?.access_token) return null;
  const rawExp = Number(data.expires_at);
  const expIn = Number(data.expires_in);
  const expires_at = Number.isFinite(rawExp) && rawExp > 0
    ? (rawExp < 1e12 ? rawExp * 1000 : rawExp)
    : Date.now() + (Number.isFinite(expIn) && expIn > 0 ? expIn : 3600) * 1000;
  const user = data.user || fallbackUser || null;
  if (!user?.id) return null;
  return {
    access_token: data.access_token,
    refresh_token: data.refresh_token || '',
    expires_at,
    user: { id: user.id, email: user.email || '' },
  };
}

function setSession(next) {
  _session = next;
  writeJson(localStorage, AUTH_KEY, next);
  if (!next) {
    _inbox = [];
    _saved = [];
    _tokens = [];
  }
  notify();
}

function errMessage(data, fallback) {
  if (!data || typeof data !== 'object') return fallback;
  return String(data.error_description || data.msg || data.message || data.error || fallback);
}

async function apiFetch(path, { method = 'GET', body, token, headers = {} } = {}) {
  const hdrs = { apikey: SUPABASE_KEY, ...headers };
  if (token) hdrs.Authorization = `Bearer ${token}`;
  if (body !== undefined && !hdrs['Content-Type']) hdrs['Content-Type'] = 'application/json';
  try {
    const res = await fetch(`${SUPABASE_URL}${path}`, {
      method,
      headers: hdrs,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    let data = null;
    if (text) {
      try { data = JSON.parse(text); } catch { data = text; }
    }
    return { ok: res.ok, status: res.status, data };
  } catch {
    return { ok: false, status: 0, data: null, offline: true };
  }
}

async function refreshSession() {
  if (!_session?.refresh_token) return false;
  const res = await apiFetch('/auth/v1/token?grant_type=refresh_token', {
    method: 'POST',
    body: { refresh_token: _session.refresh_token },
  });
  if (res.ok) {
    const next = normalizeSession(res.data, _session.user);
    if (next) {
      setSession(next);
      return true;
    }
  }
  if (res.status === 400 || res.status === 401 || res.status === 403) {
    setSession(null);
  }
  return false;
}

async function ensureToken() {
  if (!_session?.access_token) return null;
  if (Date.now() >= _session.expires_at - 60_000) {
    const ok = await refreshSession();
    if (!ok && Date.now() >= _session.expires_at) return null;
  }
  return _session?.access_token || null;
}

async function authedRest(path, opts = {}) {
  let token = await ensureToken();
  if (!token) return { ok: false, status: 401, data: null };
  let res = await apiFetch(path, { ...opts, token });
  if (res.status === 401 && _session?.refresh_token) {
    const refreshed = await refreshSession();
    if (refreshed && _session?.access_token) {
      res = await apiFetch(path, { ...opts, token: _session.access_token });
    }
  }
  return res;
}

function sanitizeItems(items) {
  if (!Array.isArray(items)) return [];
  return items
    .filter((x) => x && typeof x.id === 'string' && x.id)
    .slice(0, 40)
    .map((x) => ({
      id: x.id,
      sets: Math.min(12, Math.max(1, Number(x.sets) | 0 || 3)),
      ...(Number(x.rest) >= 30 && Number(x.rest) <= 600 ? { rest: Math.round(Number(x.rest)) } : {}),
      ...(typeof x.part === 'string' && x.part.trim() ? { part: x.part.trim().slice(0, 80) } : {}),
    }));
}

function readCallbackParams() {
  const search = new URLSearchParams(location.search);
  const hashRaw = location.hash.startsWith('#') ? location.hash.slice(1) : '';
  const hashIsAuth = /(?:^|&)(?:access_token|error|error_description)=/.test(hashRaw);
  const hash = hashIsAuth ? new URLSearchParams(hashRaw) : null;
  return {
    code: search.get('code') || '',
    searchError: search.get('error_description') || search.get('error') || '',
    accessToken: hash?.get('access_token') || '',
    refreshToken: hash?.get('refresh_token') || '',
    expiresIn: hash?.get('expires_in') || '',
    hashError: hash?.get('error_description') || hash?.get('error') || '',
  };
}

export const Cloud = {
  get user() { return _session?.user || null; },
  get signedIn() { return Boolean(_session?.access_token && _session?.user?.id); },
  get inbox() { return _inbox; },
  get saved() { return _saved; },
  get tokens() { return _tokens; },
  get busy() { return _busy; },
  get ready() { return _ready; },

  onChange(fn) {
    _subs.add(fn);
    return () => _subs.delete(fn);
  },

  hasAuthCallback() {
    const cb = readCallbackParams();
    return Boolean(cb.code || cb.searchError || cb.accessToken || cb.hashError);
  },

  async init() {
    try {
      const cb = readCallbackParams();

      if (cb.searchError || cb.hashError) {
        history.replaceState(null, '', `${location.pathname}#/workout`);
        clearVerifier();
        _ready = true;
        notify();
        const rawErr = cb.searchError || cb.hashError;
        const calm = /cancel|denied/i.test(rawErr) ? 'Sign-in cancelled' : rawErr.slice(0, 120);
        return { callback: true, signedIn: this.signedIn, notice: calm };
      }

      if (cb.code) {
        const verifier = loadVerifier();
        history.replaceState(null, '', `${location.pathname}#/workout`);
        clearVerifier();
        if (!verifier) {
          _ready = true;
          notify();
          return { callback: true, signedIn: this.signedIn, notice: 'Sign-in link expired — please try again' };
        }
        _busy = true;
        notify();
        const res = await apiFetch('/auth/v1/token?grant_type=pkce', {
          method: 'POST',
          body: { auth_code: cb.code, code_verifier: verifier },
        });
        _busy = false;
        const next = res.ok ? normalizeSession(res.data) : null;
        if (next) {
          setSession(next);
          _ready = true;
          await Promise.all([this.refreshWorkouts(), this.refreshTokens()]);
          return { callback: true, signedIn: true, notice: 'Signed in' };
        }
        _ready = true;
        notify();
        return { callback: true, signedIn: false, notice: errMessage(res.data, 'Could not complete sign-in') };
      }

      if (cb.accessToken) {
        history.replaceState(null, '', `${location.pathname}#/workout`);
        clearVerifier();
        _busy = true;
        notify();
        const uRes = await apiFetch('/auth/v1/user', { token: cb.accessToken });
        _busy = false;
        const next = uRes.ok
          ? normalizeSession({
            access_token: cb.accessToken,
            refresh_token: cb.refreshToken,
            expires_in: cb.expiresIn,
            user: uRes.data,
          })
          : null;
        if (next) {
          setSession(next);
          _ready = true;
          await Promise.all([this.refreshWorkouts(), this.refreshTokens()]);
          return { callback: true, signedIn: true, notice: 'Signed in' };
        }
        _ready = true;
        notify();
        return { callback: true, signedIn: false, notice: 'Could not verify sign-in session' };
      }

      // Normal startup: restore local session; ZERO network calls when signed out.
      const stored = readJson(localStorage, AUTH_KEY);
      if (!stored?.access_token || !stored?.user?.id) {
        _ready = true;
        return { callback: false, signedIn: false };
      }
      _session = stored;
      _ready = true;
      notify();

      const validToken = await ensureToken();
      if (validToken) await this.refreshWorkouts();
      return { callback: false, signedIn: this.signedIn };
    } catch {
      _busy = false;
      _ready = true;
      notify();
      return { callback: false, signedIn: this.signedIn };
    }
  },

  async googleAuthUrl() {
    const { challenge } = await createPkce();
    const qs = new URLSearchParams({
      provider: 'google',
      redirect_to: redirectUrl(),
      code_challenge: challenge,
      code_challenge_method: 's256',
    });
    return `${SUPABASE_URL}/auth/v1/authorize?${qs.toString()}`;
  },

  async signInWithGoogle() {
    try {
      const url = await this.googleAuthUrl();
      location.assign(url);
      return { ok: true, url };
    } catch (e) {
      return { ok: false, error: e?.message || 'Could not start Google sign-in.' };
    }
  },

  async signInWithMagicLink(email) {
    const clean = String(email || '').trim();
    if (!clean || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      return { ok: false, error: 'Enter a valid email address.' };
    }
    try {
      const { challenge } = await createPkce();
      const qs = new URLSearchParams({ redirect_to: redirectUrl() });
      const res = await apiFetch(`/auth/v1/otp?${qs.toString()}`, {
        method: 'POST',
        body: {
          email: clean,
          create_user: true,
          code_challenge: challenge,
          code_challenge_method: 's256',
        },
      });
      if (res.ok) return { ok: true };
      if (res.offline) return { ok: false, error: 'Offline — check your connection and try again.' };
      return { ok: false, error: errMessage(res.data, 'Could not send magic link.') };
    } catch {
      return { ok: false, error: 'Could not send magic link.' };
    }
  },

  async signOut() {
    const token = _session?.access_token;
    setSession(null);
    if (token) {
      await apiFetch('/auth/v1/logout', { method: 'POST', token });
    }
    return { ok: true };
  },

  async refreshWorkouts() {
    if (!this.signedIn) return { ok: false };
    const res = await authedRest(
      '/rest/v1/saved_workouts?select=id,title,source,note,items,created_at,updated_at&order=created_at.desc&limit=50',
    );
    if (!res.ok || !Array.isArray(res.data)) return { ok: false, offline: !!res.offline };
    _inbox = res.data.filter((w) => w.source === 'ai');
    _saved = res.data.filter((w) => w.source !== 'ai');
    notify();
    return { ok: true };
  },

  async saveWorkout(title, items, { source = 'user', note = null } = {}) {
    if (!this.signedIn) return { ok: false, error: 'Sign in first.' };
    const cleanItems = sanitizeItems(items);
    if (!cleanItems.length) return { ok: false, error: 'Add at least one exercise first.' };
    const cleanTitle = String(title || '').trim().slice(0, 80) || 'Saved workout';
    const res = await authedRest('/rest/v1/saved_workouts', {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: {
        user_id: _session.user.id,
        title: cleanTitle,
        source,
        note: note ? String(note).slice(0, 400) : null,
        items: cleanItems,
      },
    });
    if (!res.ok) {
      return { ok: false, error: res.offline ? 'Offline — could not save right now.' : errMessage(res.data, 'Could not save workout.') };
    }
    const rec = Array.isArray(res.data) ? res.data[0] : res.data;
    if (rec?.id) {
      if (rec.source === 'ai') _inbox = [rec, ..._inbox.filter((x) => x.id !== rec.id)];
      else _saved = [rec, ..._saved.filter((x) => x.id !== rec.id)];
      notify();
    } else {
      await this.refreshWorkouts();
    }
    return { ok: true, workout: rec || null };
  },

  async promoteInbox(id) {
    if (!this.signedIn || !id) return { ok: false, error: 'Sign in first.' };
    const res = await authedRest(`/rest/v1/saved_workouts?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { Prefer: 'return=representation' },
      body: { source: 'user' },
    });
    if (!res.ok) {
      return { ok: false, error: res.offline ? 'Offline — try again later.' : errMessage(res.data, 'Could not save workout.') };
    }
    const existing = _inbox.find((x) => x.id === id);
    const updated = (Array.isArray(res.data) ? res.data[0] : res.data) || (existing ? { ...existing, source: 'user' } : null);
    _inbox = _inbox.filter((x) => x.id !== id);
    if (updated) _saved = [updated, ..._saved.filter((x) => x.id !== id)];
    notify();
    return { ok: true };
  },

  async deleteWorkout(id) {
    if (!this.signedIn || !id) return { ok: false, error: 'Sign in first.' };
    const res = await authedRest(`/rest/v1/saved_workouts?id=eq.${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      return { ok: false, error: res.offline ? 'Offline — try again later.' : errMessage(res.data, 'Could not remove workout.') };
    }
    _inbox = _inbox.filter((x) => x.id !== id);
    _saved = _saved.filter((x) => x.id !== id);
    notify();
    return { ok: true };
  },

  async refreshTokens() {
    if (!this.signedIn) return { ok: false };
    const res = await authedRest(
      '/rest/v1/sync_tokens?select=id,label,last_used_at,created_at&order=created_at.desc&limit=20',
    );
    if (!res.ok || !Array.isArray(res.data)) return { ok: false };
    _tokens = res.data;
    notify();
    return { ok: true, tokens: _tokens };
  },

  async createSyncToken(label = 'Antigravity MCP') {
    if (!this.signedIn) return { ok: false, error: 'Sign in first.' };
    try {
      const rand = new Uint8Array(32);
      crypto.getRandomValues(rand);
      const raw = `ka_live_${bytesToHex(rand)}`;
      const token_hash = await sha256Hex(raw);
      const cleanLabel = String(label || 'Antigravity MCP').trim().slice(0, 60) || 'Antigravity MCP';
      const res = await authedRest('/rest/v1/sync_tokens', {
        method: 'POST',
        headers: { Prefer: 'return=representation' },
        body: {
          user_id: _session.user.id,
          token_hash,
          label: cleanLabel,
        },
      });
      if (!res.ok) {
        return { ok: false, error: res.offline ? 'Offline — could not create key.' : errMessage(res.data, 'Could not create sync key.') };
      }
      const rec = Array.isArray(res.data) ? res.data[0] : res.data;
      if (rec?.id) {
        const clean = { id: rec.id, label: rec.label, last_used_at: rec.last_used_at || null, created_at: rec.created_at };
        _tokens = [clean, ..._tokens.filter((x) => x.id !== rec.id)];
        notify();
      } else {
        await this.refreshTokens();
      }
      return { ok: true, token: raw, record: rec || null };
    } catch {
      return { ok: false, error: 'Could not generate sync key in this browser.' };
    }
  },

  async revokeSyncToken(id) {
    if (!this.signedIn || !id) return { ok: false, error: 'Sign in first.' };
    const res = await authedRest(`/rest/v1/sync_tokens?id=eq.${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      return { ok: false, error: res.offline ? 'Offline — try again later.' : errMessage(res.data, 'Could not revoke key.') };
    }
    _tokens = _tokens.filter((x) => x.id !== id);
    notify();
    return { ok: true };
  },
};
