/**
 * Archive storage worker: keeps the harmonic archive in IndexedDB so it can
 * grow past the localStorage ceiling without touching the UI thread.
 */
const DB_NAME = 'az-harmonic-v1';
const STORE = 'rows';
const KEY = 'archive';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function read(): Promise<unknown[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly');
    const req = tx.objectStore(STORE).get(KEY);
    req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
    req.onerror = () => reject(req.error);
  });
}

async function write(rows: unknown[]): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(rows, KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

const ctx = self as unknown as { onmessage: ((event: MessageEvent) => void) | null; postMessage: (msg: unknown) => void };
ctx.onmessage = async (event: MessageEvent) => {
  const msg = event.data || {};
  try {
    if (msg.type === 'load') {
      ctx.postMessage({ type: 'loaded', id: msg.id, rows: await read() });
    } else if (msg.type === 'save') {
      await write(Array.isArray(msg.rows) ? msg.rows : []);
      ctx.postMessage({ type: 'saved', id: msg.id });
    }
  } catch (error) {
    ctx.postMessage({ type: 'error', id: msg.id, message: String(error) });
  }
};
