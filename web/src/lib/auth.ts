'use client';

import { useCallback, useEffect, useState } from 'react';

export type AuthMode = 'signin' | 'signup' | 'profile';
export type UserRole = 'GUEST' | 'PRO MEMBER' | 'VIP DEMO';

export interface AuthUser {
  id: string;
  name: string;
  username: string;
  email: string;
  role: UserRole;
  createdAt: string;
  settings: Record<string, string>;
}

export interface AuthResult { ok: boolean; error?: string; user?: AuthUser }

/** Internal record. The password lives here and is never returned to callers. */
interface StoredUser extends AuthUser {
  _password: string;
}

interface SessionRecord {
  userId: string;
  remember: boolean;
  issuedAt: string;
}

const USERS_KEY = 'ghannamo-auth-users-v1';
const SESSION_KEY = 'ghannamo-auth-session-v1';
const ACTIVE_KEY = 'ghannamo-auth-active-v1';

export const SETTINGS_KEYS = [
  'ghannamo-cfg-v1',
  'ghannamo-smc-v1',
  'ghannamo-gann-v2',
  'ghannamo-orderflow-v1',
  'ghannamo-toolbar-v1',
  'ghannamo-advanced-v1',
  'ghannamo-lang-v1',
  'ghannamo-view-v1',
] as const;

const AUTH_CHANGED = 'ghannamo-auth-changed';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_RE = /^[A-Za-z0-9_]{3,20}$/;

const DEMO_SETTINGS: Record<string, string> = {
  'ghannamo-watchlist': 'BTCUSDT,ETHUSDT,SOLUSDT,XAUUSDT',
  'ghannamo-demo-pivots': 'true',
};

function storage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage || null;
  } catch {
    return null;
  }
}

function readJson<T>(store: Storage, key: string): T | null {
  try {
    const raw = store.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeJson(store: Storage, key: string, value: unknown): void {
  try {
    store.setItem(key, JSON.stringify(value));
  } catch {
    /* storage may be full or blocked; auth still works for this tab */
  }
}

function emitAuthChanged(): void {
  if (typeof window === 'undefined') return;
  try {
    window.dispatchEvent(new Event(AUTH_CHANGED));
  } catch {
    /* non-browser environments */
  }
}

function toPublic(stored: StoredUser): AuthUser {
  const { _password: _ignored, ...publicFields } = stored;
  void _ignored;
  return publicFields;
}

function demoUser(): StoredUser {
  return {
    id: 'vip-demo',
    name: 'VIP DEMO',
    username: 'vip_demo',
    email: 'demo@platform.ai',
    role: 'VIP DEMO',
    createdAt: '2026-01-01T00:00:00.000Z',
    settings: { ...DEMO_SETTINGS },
    _password: 'demo123',
  };
}

function readUsers(store: Storage): StoredUser[] {
  const parsed = readJson<StoredUser[]>(store, USERS_KEY);
  const users: StoredUser[] = Array.isArray(parsed) ? parsed.filter((u) => u && typeof u.id === 'string') : [];
  if (!users.some((u) => u.id === 'vip-demo')) users.push(demoUser());
  return users;
}

function writeUsers(store: Storage, users: StoredUser[]): void {
  writeJson(store, USERS_KEY, users);
}

function readSession(store: Storage): SessionRecord | null {
  try {
    const raw = store.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed === 'string') return { userId: parsed, remember: true, issuedAt: '' };
    if (parsed && typeof parsed === 'object' && typeof (parsed as SessionRecord).userId === 'string') {
      const value = parsed as SessionRecord;
      return { userId: value.userId, remember: Boolean(value.remember), issuedAt: String(value.issuedAt || '') };
    }
  } catch {
    /* ignore malformed session */
  }
  return null;
}

function setSession(store: Storage, user: StoredUser, remember: boolean): void {
  writeJson(store, SESSION_KEY, { userId: user.id, remember: Boolean(remember), issuedAt: new Date().toISOString() } satisfies SessionRecord);
  writeJson(store, ACTIVE_KEY, toPublic(user));
  emitAuthChanged();
}

function fail(error: string): AuthResult {
  return { ok: false, error };
}

/** Current signed-in user, or null. Safe to call during SSR. */
export function getActiveUser(): AuthUser | null {
  const store = storage();
  if (!store) return null;
  const session = readSession(store);
  if (!session) return null;
  const found = readUsers(store).find((u) => u.id === session.userId);
  if (!found) return null;
  const user = toPublic(found);
  writeJson(store, ACTIVE_KEY, user);
  return user;
}

export function signIn(identifier: string, password: string, remember: boolean): AuthResult {
  const store = storage();
  if (!store) return fail('auth.invalid');

  const rawId = String(identifier || '').trim();
  const key = rawId.replace(/^@/, '').toLowerCase();
  const pw = String(password || '');
  if (pw.length < 6 || key.length < 3) return fail('auth.invalid');

  const found = readUsers(store).find((u) => u.email.toLowerCase() === key || u.username.toLowerCase() === key);
  if (!found || found._password !== pw) return fail('auth.invalid');

  setSession(store, found, remember);
  return { ok: true, user: toPublic(found) };
}

export function signUp(input: { name: string; username: string; email: string; password: string; confirm: string }): AuthResult {
  const store = storage();
  if (!store) return fail('auth.invalid');

  const name = String(input?.name || '').trim();
  const username = String(input?.username || '').trim().replace(/^@/, '');
  const email = String(input?.email || '').trim().toLowerCase();
  const password = String(input?.password || '');
  const confirm = String(input?.confirm || '');

  if (name.length < 2) return fail('auth.nameInvalid');
  if (!USERNAME_RE.test(username)) return fail('auth.usernameInvalid');
  if (!EMAIL_RE.test(email)) return fail('auth.emailInvalid');
  if (password.length < 8) return fail('auth.passwordShort');
  if (password !== confirm) return fail('auth.confirmMismatch');

  const users = readUsers(store);
  if (users.some((u) => u.username.toLowerCase() === username.toLowerCase() || u.email.toLowerCase() === email)) {
    return fail('auth.duplicate');
  }

  const created: StoredUser = {
    id: `user-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    name,
    username,
    email,
    role: 'PRO MEMBER',
    createdAt: new Date().toISOString(),
    settings: {},
    _password: password,
  };
  users.push(created);
  writeUsers(store, users);

  const captured = captureUserSettings(toPublic(created));
  setSession(store, { ...created, settings: captured.settings }, false);
  return { ok: true, user: captured };
}

export function signInDemo(): AuthResult {
  const store = storage();
  if (!store) return fail('auth.invalid');

  const users = readUsers(store);
  const index = users.findIndex((u) => u.id === 'vip-demo');
  let demo: StoredUser;
  if (index < 0) {
    demo = demoUser();
    users.push(demo);
  } else {
    demo = { ...users[index], role: 'VIP DEMO', settings: { ...DEMO_SETTINGS, ...(users[index].settings || {}) } };
    users[index] = demo;
  }
  writeUsers(store, users);
  setSession(store, demo, false);
  return { ok: true, user: toPublic(demo) };
}

export function signOut(): void {
  const store = storage();
  if (!store) return;
  try {
    store.removeItem(SESSION_KEY);
    store.removeItem(ACTIVE_KEY);
  } catch {
    /* ignore blocked storage */
  }
  emitAuthChanged();
}

export function updateProfile(patch: Partial<Pick<AuthUser, 'name' | 'username' | 'email'>> & { password?: string }): AuthResult {
  const store = storage();
  if (!store) return fail('auth.invalid');
  const session = readSession(store);
  if (!session) return fail('auth.notSignedIn');

  const users = readUsers(store);
  const index = users.findIndex((u) => u.id === session.userId);
  if (index < 0) return fail('auth.notSignedIn');

  const next: StoredUser = { ...users[index], settings: { ...users[index].settings } };

  if (patch.name !== undefined) {
    const name = String(patch.name).trim();
    if (name.length < 2) return fail('auth.nameInvalid');
    next.name = name;
  }
  if (patch.username !== undefined) {
    const username = String(patch.username).trim().replace(/^@/, '');
    if (!USERNAME_RE.test(username)) return fail('auth.usernameInvalid');
    if (users.some((u, i) => i !== index && u.username.toLowerCase() === username.toLowerCase())) return fail('auth.duplicate');
    next.username = username;
  }
  if (patch.email !== undefined) {
    const email = String(patch.email).trim().toLowerCase();
    if (!EMAIL_RE.test(email)) return fail('auth.emailInvalid');
    if (users.some((u, i) => i !== index && u.email.toLowerCase() === email)) return fail('auth.duplicate');
    next.email = email;
  }
  if (patch.password !== undefined && patch.password !== '') {
    if (String(patch.password).length < 8) return fail('auth.passwordShort');
    next._password = String(patch.password);
  }

  users[index] = next;
  writeUsers(store, users);
  writeJson(store, ACTIVE_KEY, toPublic(next));
  emitAuthChanged();
  return { ok: true, user: toPublic(next) };
}

/** Restore a user's saved layout/settings into the current localStorage. */
export function applyUserSettings(user: AuthUser): void {
  const store = storage();
  if (!store) return;
  // Apply the standard layout keys plus any extra keys the user already has
  // saved (for example the demo watchlist and pivot flags).
  const keys = new Set<string>([...SETTINGS_KEYS, ...Object.keys(user.settings || {})]);
  keys.forEach((key) => {
    const value = user.settings?.[key];
    if (value === undefined || value === null) return;
    try {
      store.setItem(key, String(value));
    } catch {
      /* ignore blocked storage */
    }
  });
  emitAuthChanged();
}

/** Snapshot the current layout/settings into the user record and persist it. */
export function captureUserSettings(user: AuthUser): AuthUser {
  const store = storage();
  if (!store) return { ...user, settings: { ...(user.settings || {}) } };

  const settings: Record<string, string> = { ...(user.settings || {}) };
  const keys = new Set<string>([...SETTINGS_KEYS, ...Object.keys(user.settings || {})]);
  keys.forEach((key) => {
    try {
      const value = store.getItem(key);
      if (value !== null) settings[key] = value;
    } catch {
      /* ignore blocked storage */
    }
  });

  const captured: AuthUser = { ...user, settings };
  const users = readUsers(store);
  const index = users.findIndex((u) => u.id === user.id);
  if (index >= 0) {
    users[index] = { ...users[index], settings };
    writeUsers(store, users);
  }
  if (getActiveUser()?.id === user.id) writeJson(store, ACTIVE_KEY, captured);
  emitAuthChanged();
  return captured;
}

/** React hook: re-reads the active user on auth changes and cross-tab storage events. */
export function useAuth(): { user: AuthUser | null; refresh: () => void } {
  // Start null on both server and client, then hydrate from storage in the effect
  // so prerendered HTML never disagrees with the first client render.
  const [user, setUser] = useState<AuthUser | null>(null);

  const refresh = useCallback(() => {
    setUser(getActiveUser());
  }, []);

  useEffect(() => {
    refresh();
    const onAuthChanged = () => refresh();
    const onStorage = (event: StorageEvent) => {
      if (!event.key || event.key === USERS_KEY || event.key === SESSION_KEY || event.key === ACTIVE_KEY) refresh();
    };
    window.addEventListener(AUTH_CHANGED, onAuthChanged);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(AUTH_CHANGED, onAuthChanged);
      window.removeEventListener('storage', onStorage);
    };
  }, [refresh]);

  return { user, refresh };
}
