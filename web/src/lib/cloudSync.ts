/**
 * Optional cloud sync bridge for Vercel KV + Cron (owner choice 2027-01-01).
 *
 * The UI and all pure logic remain local-first. This module mirrors the same
 * localStorage document to /api/sync and applies cron-settled changes back via
 * the existing storage/custom events. It never imports React.
 *
 * Conflict rule for v1: a stale push receives 409 + the server document; the
 * client applies that document and its next heartbeat/push converges. A random
 * device id makes the KV key unguessable; no account system is implied.
 */

const DEVICE_KEY = 'az-device-id-v1';
const META_KEY = 'az-cloud-meta-v1';
const SYNC_URL = '/api/sync';
const TICK_MS = 15_000;

const STORE_KEYS = {
  account: 'az-demo-v1',
  journal: 'az-decision-journal-v1',
  batchRounds: 'az-batch-rounds-v1',
  cooldown: 'az-batch-cooldown-v1',
  learningApply: 'az-learning-apply-v1',
  riskApply: 'az-risk-sizing-apply-v1',
  notify: 'az-notify-settings-v1',
  preset: 'az-factory-preset-v1',
  mode: 'az-factory-autopilot-v1',
} as const;

type CloudDoc = Record<string, unknown> & {
  updatedAt: number;
  heartbeat: number;
};

function deviceId(): string {
  try {
    let id = window.localStorage.getItem(DEVICE_KEY);
    if (!id || !/^[a-zA-Z0-9_-]{8,80}$/.test(id)) {
      id = (crypto?.randomUUID?.() || `dev-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`).replace(/[^a-zA-Z0-9_-]/g, '');
      window.localStorage.setItem(DEVICE_KEY, id);
    }
    return id;
  } catch {
    return `dev-${Date.now()}-fallback`;
  }
}

function readJson(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function readString(key: string): string | null {
  try { return window.localStorage.getItem(key); } catch { return null; }
}

function buildDoc(): CloudDoc {
  return {
    version: 1,
    updatedAt: Date.now(),
    heartbeat: Date.now(),
    account: readJson(STORE_KEYS.account) ?? { balance: 10000, orders: [] },
    journal: readJson(STORE_KEYS.journal) ?? [],
    batchRounds: readJson(STORE_KEYS.batchRounds) ?? [],
    cooldown: readString(STORE_KEYS.cooldown) === '1',
    learningApply: readString(STORE_KEYS.learningApply) === '1',
    riskApply: readString(STORE_KEYS.riskApply) === '1',
    notify: readJson(STORE_KEYS.notify),
    preset: readString(STORE_KEYS.preset),
    mode: readString(STORE_KEYS.mode) || 'off',
  };
}

/** Content signature excluding heartbeat/updatedAt so heartbeats don't loop. */
function docSignature(doc: Partial<CloudDoc>): string {
  const { heartbeat: _h, updatedAt: _u, serverUpdatedAt: _s, version: _v, ...rest } = doc as Record<string, unknown>;
  return JSON.stringify(rest);
}

function writeStore(key: string, value: unknown): void {
  if (value == null) return;
  const raw = typeof value === 'string' ? value : JSON.stringify(value);
  if (window.localStorage.getItem(key) === raw) return;
  window.localStorage.setItem(key, raw);
}

function emitStoreEvents(): void {
  // Same-tab StorageEvent is not delivered by the browser; dispatch it so the
  // existing useDemoAccount storage listener picks up cron settlements.
  try { window.dispatchEvent(new StorageEvent('storage', { key: STORE_KEYS.account })); } catch { /* noop */ }
  try { window.dispatchEvent(new CustomEvent('az:decision-journal')); } catch { /* noop */ }
  try { window.dispatchEvent(new CustomEvent('az:batch-rounds')); } catch { /* noop */ }
  try { window.dispatchEvent(new StorageEvent('storage', { key: STORE_KEYS.batchRounds })); } catch { /* noop */ }
  try { window.dispatchEvent(new CustomEvent('az:notify-settings')); } catch { /* noop */ }
  try { window.dispatchEvent(new CustomEvent('az:factory-preset')); } catch { /* noop */ }
  try { window.dispatchEvent(new CustomEvent('az:learning-settings')); } catch { /* noop */ }
  try { window.dispatchEvent(new CustomEvent('az:risk-settings')); } catch { /* noop */ }
  try { window.dispatchEvent(new CustomEvent('az:factory-mode')); } catch { /* noop */ }
}

function applyRemoteDoc(doc: CloudDoc): void {
  writeStore(STORE_KEYS.account, doc.account);
  writeStore(STORE_KEYS.journal, doc.journal);
  writeStore(STORE_KEYS.batchRounds, doc.batchRounds);
  if (typeof doc.cooldown === 'boolean') writeStore(STORE_KEYS.cooldown, doc.cooldown ? '1' : '0');
  if (typeof doc.learningApply === 'boolean') writeStore(STORE_KEYS.learningApply, doc.learningApply ? '1' : '0');
  if (typeof doc.riskApply === 'boolean') writeStore(STORE_KEYS.riskApply, doc.riskApply ? '1' : '0');
  if (doc.notify) writeStore(STORE_KEYS.notify, doc.notify);
  if (typeof doc.preset === 'string' && doc.preset) writeStore(STORE_KEYS.preset, doc.preset);
  if (typeof doc.mode === 'string' && doc.mode) writeStore(STORE_KEYS.mode, doc.mode);
  emitStoreEvents();
  try {
    window.localStorage.setItem(META_KEY, JSON.stringify({ lastRemoteUpdatedAt: doc.updatedAt || Date.now() }));
  } catch { /* optional */ }
}

interface SyncState {
  deviceId: string;
  baseUpdatedAt: number;
  lastSignature: string;
  started: boolean;
  online: boolean;
  configured: boolean;
}

const state: SyncState = {
  deviceId: '',
  baseUpdatedAt: 0,
  lastSignature: '',
  started: false,
  online: false,
  configured: false,
};

function emitStatus(): void {
  try {
    window.dispatchEvent(new CustomEvent('az:cloud-status', {
      detail: { online: state.online, configured: state.configured, deviceId: state.deviceId },
    }));
  } catch { /* noop */ }
}

async function post(body: unknown): Promise<Response | null> {
  try {
    return await fetch(SYNC_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    return null;
  }
}

async function pullOnce(): Promise<void> {
  const res = await post({ action: 'pull', deviceId: state.deviceId });
  if (!res || !res.ok) return;
  const data = await res.json().catch(() => null);
  if (data && data.kvConfigured === false) {
    state.configured = false;
    state.online = false;
    emitStatus();
    return;
  }
  if (!data?.ok) return;
  state.configured = true;
  state.online = true;
  emitStatus();
  const remote = data.doc as CloudDoc | null;
  if (!remote) return;
  state.baseUpdatedAt = Number(remote.updatedAt || 0);
  const remoteSig = docSignature(remote);
  const localSig = docSignature(buildDoc());
  if (remoteSig !== localSig) applyRemoteDoc(remote);
}

async function pushOnce(): Promise<void> {
  const doc = buildDoc();
  const signature = docSignature(doc);
  // Heartbeat must reach the server even when the document is unchanged, but
  // updatedAt only advances for real state changes so conflict detection works.
  if (signature === state.lastSignature) {
    doc.updatedAt = state.baseUpdatedAt || doc.updatedAt;
  } else {
    doc.updatedAt = Date.now();
  }
  doc.heartbeat = Date.now();

  const res = await post({
    action: 'push',
    deviceId: state.deviceId,
    doc,
    baseUpdatedAt: state.baseUpdatedAt,
  });
  if (!res) return;
  if (res.status === 409) {
    const conflict = await res.json().catch(() => null);
    if (conflict?.doc) applyRemoteDoc(conflict.doc);
    return;
  }
  const data = await res.json().catch(() => null);
  if (data && data.kvConfigured === false) {
    state.configured = false;
    state.online = false;
    emitStatus();
    return;
  }
  if (!data?.ok) return;
  state.configured = true;
  state.online = true;
  emitStatus();
  state.lastSignature = signature;
  state.baseUpdatedAt = Number(data.doc?.updatedAt || doc.updatedAt || 0);
}

/** Start the singleton cloud bridge (safe to call from the terminal page). */
export function startCloudSync(): () => void {
  if (state.started || typeof window === 'undefined') return () => {};
  state.started = true;
  state.deviceId = deviceId();
  emitStatus();
  try {
    const meta = JSON.parse(window.localStorage.getItem(META_KEY) || '{}') as { lastRemoteUpdatedAt?: number };
    state.baseUpdatedAt = Number(meta.lastRemoteUpdatedAt || 0);
  } catch { /* defaults */ }

  let stopped = false;
  const tick = async () => {
    if (stopped) return;
    try {
      await pullOnce();
      await pushOnce();
    } catch {
      /* cloud sync is optional; local app keeps working */
    }
  };
  void tick();
  const timer = window.setInterval(() => { void tick(); }, TICK_MS);
  return () => { stopped = true; window.clearInterval(timer); state.started = false; };
}

export function cloudSyncStatus(): { online: boolean; configured: boolean; deviceId: string } {
  return { online: state.online, configured: state.configured, deviceId: state.deviceId };
}
