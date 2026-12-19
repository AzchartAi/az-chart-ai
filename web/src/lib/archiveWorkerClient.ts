'use client';

/**
 * Thin client for the archive storage worker (IndexedDB). Never blocks the UI:
 * callers get a promise that resolves to null when the worker is unavailable.
 */

interface WorkerReply { id?: number; type?: string; rows?: unknown[] }

let worker: Worker | null = null;
let seq = 0;
const pending = new Map<number, (msg: WorkerReply) => void>();

function getWorker(): Worker | null {
  if (typeof window === 'undefined') return null;
  if (!worker) {
    try {
      worker = new Worker(new URL('../workers/archive.worker.ts', import.meta.url));
      worker.onmessage = (event: MessageEvent<WorkerReply>) => {
        const id = event.data?.id;
        if (id == null) return;
        const resolve = pending.get(id);
        if (resolve) { pending.delete(id); resolve(event.data); }
      };
      worker.onerror = () => { worker = null; };
    } catch {
      worker = null;
    }
  }
  return worker;
}

function call(type: string, payload: Record<string, unknown> = {}, timeoutMs = 5000): Promise<WorkerReply | null> {
  const w = getWorker();
  if (!w) return Promise.resolve(null);
  const id = ++seq;
  return new Promise((resolve) => {
    pending.set(id, resolve);
    try { w.postMessage({ type, id, ...payload }); } catch { pending.delete(id); resolve(null); return; }
    window.setTimeout(() => {
      if (pending.has(id)) { pending.delete(id); resolve(null); }
    }, timeoutMs);
  });
}

export const loadArchiveRows = () => call('load');
export const saveArchiveRows = (rows: unknown[]) => call('save', { rows });
