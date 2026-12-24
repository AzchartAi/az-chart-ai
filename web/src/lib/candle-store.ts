export interface Candle {
  ts: number; // unix timestamp in ms
  o: number;
  h: number;
  l: number;
  c: number;
  v: number;
}

/**
 * CandleStore manages a sliding window of candles persisted in IndexedDB.
 * Keeps a limited number of recent candles in memory for fast UI access.
 * The DB stores the full history; the in-memory window is the sliding window.
 */
export class CandleStore {
  private db: IDBDatabase | null = null;
  private ready: Promise<void>;
  private maxWindowSize: number;

  constructor(maxWindowSize: number = 200_000) {
    this.maxWindowSize = maxWindowSize;
    this.ready = this.init();
  }

  private init(): Promise<void> {
    return new Promise((resolve) => {
      const request = indexedDB.open('gann-strategy', 1);
      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains('candles')) {
          db.createObjectStore('candles', { keyPath: 'ts' });
        }
      };
      request.onsuccess = (event) => {
        this.db = (event.target as IDBOpenDBRequest).result;
        resolve();
      };
      request.onerror = () => resolve();
    });
  }

  private ensureDb(): IDBDatabase {
    if (!this.db) throw new Error('CandleStore not initialised');
    return this.db;
  }

  private transactionComplete(tx: IDBTransaction): Promise<void> {
    return new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  /** Add a candle: persists to IndexedDB and slides the in-memory window. */
  async add(candle: Candle) {
    await this.ready;
    const db = this.ensureDb();
    const tx = db.transaction('candles', 'readwrite');
    const store = tx.objectStore('candles');
    store.put(candle);
    await this.transactionComplete(tx);

    // Update sliding window (keep only the most recent maxWindowSize items)
    (globalThis as any).__candleWindow.push(candle);
    if ((globalThis as any).__candleWindow.length > this.maxWindowSize) {
      (globalThis as any).__candleWindow.shift();
    }
  }

  /** Batch add candles in a single IndexedDB transaction (for initial loads). */
  async addBatch(candles: Candle[]) {
    if (!candles.length) return;
    await this.ready;
    const db = this.ensureDb();
    const tx = db.transaction('candles', 'readwrite');
    const store = tx.objectStore('candles');
    for (const c of candles) store.put(c);
    await this.transactionComplete(tx);

    const window = (globalThis as any).__candleWindow as Candle[];
    window.push(...candles);
    if (window.length > this.maxWindowSize) {
      window.splice(0, window.length - this.maxWindowSize);
    }
  }

  /** Return a copy of the current sliding-window candles (most recent last). */
  getSlidingWindow(): Candle[] {
    return [...(globalThis as any).__candleWindow];
  }

  /** Query candles that fall inside [startTs, endTs] (inclusive). */
  async getCandlesInRange(startTs: number, endTs: number): Promise<Candle[]> {
    await this.ready;
    const db = this.db;
    if (!db) return Promise.resolve([]);
    return new Promise((resolve, reject) => {
      const tx = db.transaction('candles', 'readonly');
      const store = tx.objectStore('candles');
      const range = IDBKeyRange.bound(startTs, endTs, true, true);
      const req = store.getAll(range);
      req.onsuccess = () => {
        const candles = (req.result as Candle[]).sort((a, b) => a.ts - b.ts);
        resolve(candles);
      };
      req.onerror = () => reject(req.error);
    });
  }
}

// Export a module-level singleton so every import shares the same DB handle.
export const candleStore = new CandleStore(200_000);
