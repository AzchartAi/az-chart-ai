'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_PAPER_LEVERAGE,
  PAPER_PENDING_TTL_MS,
  applyMarketImpact,
  canReserveMargin,
  closePaperOrder,
  demoEffectiveLots,
  demoMultiplier,
  demoOrderPnl,
  orderMargin,
  stepPaperOrder,
  usedMargin,
  type PaperMarket,
  type PaperOrder,
} from './paperEngine';

export { demoEffectiveLots, demoMultiplier, demoOrderPnl };
export type DemoOrder = PaperOrder;

export interface DemoSignalInput {
  entry: number;
  sl: number;
  tp1: number;
  direction: 'long' | 'short';
  /** Optional provenance tag (manual | factory:<strategy> | batch:<verdict>). */
  source?: string;
  strategyId?: string;
  /** Optional explicit lot size (the All-At-Once batch sizes each 5%-margin
   *  position itself; other callers fall back to the account sizing). */
  lots?: number;
  /** Batch exact margin slot (5% of balance) + derived leverage. */
  margin?: number;
  leverage?: number;
  expiresAt?: number;
  /** Enable the breakeven + trailing exit state machine after fill. */
  trailing?: boolean;
}

export interface DemoAccountState {
  balance: number;
  orders: DemoOrder[];
}

export type PaperMarketMap = Record<string, PaperMarket>;

const KEY = 'az-demo-v1';

/**
 * Synchronous same-tick duplicate coalescer. The factory panel mounts twice and
 * both auto effects can fire before React flushes the account state, so the
 * account-level check alone is not atomic across that race. A short-lived
 * module key blocks the second identical request in the same JS turn/window.
 */
const inflightOrderKeys = new Map<string, number>();
function claimOrderKey(key: string, ttlMs = 4000): boolean {
  const now = Date.now();
  for (const [k, exp] of inflightOrderKeys) if (exp < now) inflightOrderKeys.delete(k);
  const exp = inflightOrderKeys.get(key);
  if (exp && exp > now) return false;
  inflightOrderKeys.set(key, now + ttlMs);
  return true;
}

/** Trustworthy live price for an order, or 0 when its symbol price is unknown. */
export function demoPriceForOrder(
  order: Pick<DemoOrder, 'symbol'>,
  chartSymbol: string,
  livePrice: number,
  pricesBySymbol?: Record<string, number>,
): number {
  const p = order.symbol === chartSymbol ? livePrice : Number(pricesBySymbol?.[order.symbol]);
  return Number.isFinite(p) && p > 0 ? p : 0;
}

export const DEMO_HALF_SPREAD_FRAC = 0.0001;

export function demoMoney(value: number): string {
  const sign = value > 0 ? '+' : value < 0 ? '-' : '';
  return `${sign}$${Math.abs(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** Account balance / equity formatting without a misleading leading '+'. */
export function demoBalance(value: number): string {
  const sign = value < 0 ? '-' : '';
  return `${sign}$${Math.abs(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function sanitizeOrders(orders: DemoOrder[]): DemoOrder[] {
  return orders.map((o) => {
    const entry = Number(o.entry);
    const sl = Number(o.sl);
    const tp1 = Number(o.tp1);
    if (!(entry > 0) || !Number.isFinite(entry)) return o;
    const valid = o.side === 'buy' ? (sl < entry && tp1 > entry) : (sl > entry && tp1 < entry);
    // Legacy pending rows had no expiry; start their 48h clock on load.
    const expiry = o.status === 'pending'
      ? { expiresAt: Number(o.expiresAt) > 0 ? Number(o.expiresAt) : Date.now() + PAPER_PENDING_TTL_MS }
      : {};
    if (valid && sl > 0 && tp1 > 0) return { ...o, ...expiry, entry, sl, tp1, lot: Number(o.lot) || o.lot };
    // Corrupted/stale stored levels (wrong side of entry): rebuild sane 1.2% risk levels.
    const risk = entry * 0.012;
    return {
      ...o, ...expiry, entry,
      sl: o.side === 'buy' ? entry - risk : entry + risk,
      tp1: o.side === 'buy' ? entry + risk * 2 : entry - risk * 2,
    };
  });
}

function parseAccountRaw(raw: string | null): DemoAccountState | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<DemoAccountState>;
    if (typeof parsed.balance !== 'number' || !Array.isArray(parsed.orders)) return null;
    return { balance: parsed.balance, orders: sanitizeOrders(parsed.orders as DemoOrder[]) };
  } catch {
    return null;
  }
}

function loadAccount(): DemoAccountState {
  try {
    const parsed = parseAccountRaw(window.localStorage.getItem(KEY));
    if (parsed) return parsed;
  } catch { /* fresh demo account */ }
  return { balance: 10000, orders: [] };
}

/**
 * Shared demo-account state (terminal top pill, deck Buy/Sell, chart tags,
 * management sheet). Persisted locally only; educational paper trading.
 */
export interface DemoSizing { mode: 'lot' | 'mult'; lot: number; mult: number }
const SIZING_KEY = 'az-demo-sizing-v1';
const DEFAULT_SIZING: DemoSizing = { mode: 'lot', lot: 0.02, mult: 5 };

function sanitizeSizing(parsed: Partial<DemoSizing>): DemoSizing {
  const lot = Number(parsed.lot);
  const mult = Number(parsed.mult);
  return {
    mode: parsed.mode === 'mult' ? 'mult' : 'lot',
    lot: Number.isFinite(lot) && lot > 0 ? Math.min(10, Math.max(0.01, lot)) : DEFAULT_SIZING.lot,
    mult: Number.isFinite(mult) && mult > 0 ? Math.min(100, Math.max(1, Math.round(mult))) : DEFAULT_SIZING.mult,
  };
}

function loadSizing(): DemoSizing {
  try {
    const raw = window.localStorage.getItem(SIZING_KEY);
    if (raw) return sanitizeSizing(JSON.parse(raw) as Partial<DemoSizing>);
  } catch { /* defaults */ }
  return { ...DEFAULT_SIZING };
}

export function useDemoAccount(
  livePrice: number,
  priceReady = true,
  symbol = '',
  /** Live prices keyed by demo symbol key (e.g. "btc") for non-chart symbols. */
  pricesBySymbol?: Record<string, number>,
  /** Optional candle context (high/low/open) keyed by demo symbol key. */
  marketBySymbol?: PaperMarketMap,
) {
  const [account, setAccount] = useState<DemoAccountState>({ balance: 10000, orders: [] });
  const [loaded, setLoaded] = useState(false);
  const [sizing, setSizing] = useState<DemoSizing>({ ...DEFAULT_SIZING });
  const [sizingLoaded, setSizingLoaded] = useState(false);
  const lot = sizing.lot;
  const setLot = useCallback((value: number) => {
    setSizing((prev) => ({ ...prev, lot: Number.isFinite(value) && value > 0 ? Math.min(10, Math.max(0.01, value)) : prev.lot }));
  }, []);
  const mult = sizing.mult;
  const setMult = useCallback((value: number) => {
    setSizing((prev) => ({ ...prev, mult: Number.isFinite(value) && value > 0 ? Math.min(100, Math.max(1, Math.round(value))) : prev.mult }));
  }, []);
  const sizeMode = sizing.mode;
  const setSizeMode = useCallback((mode: 'lot' | 'mult') => {
    setSizing((prev) => ({ ...prev, mode }));
  }, []);
  const [notice, setNotice] = useState('');
  const appliedCloseIds = useRef<Set<string>>(new Set());
  const accountRef = useRef(account);
  accountRef.current = account;
  const acctSigRef = useRef('');
  const sizingSigRef = useRef('');

  // Load once, then keep this tab live with other tabs via `storage`.
  useEffect(() => {
    const initial = loadAccount();
    acctSigRef.current = JSON.stringify(initial);
    setAccount(initial);
    setLoaded(true);
    const initialSizing = loadSizing();
    sizingSigRef.current = JSON.stringify(initialSizing);
    setSizing(initialSizing);
    setSizingLoaded(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === null || e.key === KEY) {
        const raw = e.key === null ? window.localStorage.getItem(KEY) : e.newValue;
        const next = parseAccountRaw(raw);
        if (next) {
          const sig = JSON.stringify(next);
          if (sig !== acctSigRef.current) {
            acctSigRef.current = sig;
            setAccount(next);
          }
        }
      }
      if (e.key === null || e.key === SIZING_KEY) {
        const next = loadSizing();
        const sig = JSON.stringify(next);
        if (sig !== sizingSigRef.current) {
          sizingSigRef.current = sig;
          setSizing(next);
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    if (!sizingLoaded) return;
    try {
      const raw = JSON.stringify(sizing);
      if (raw !== sizingSigRef.current) {
        sizingSigRef.current = raw;
        window.localStorage.setItem(SIZING_KEY, raw);
      }
    } catch { /* optional */ }
  }, [sizing, sizingLoaded]);

  useEffect(() => {
    if (!loaded) return;
    try {
      const raw = JSON.stringify(account);
      if (raw !== acctSigRef.current) {
        acctSigRef.current = raw;
        window.localStorage.setItem(KEY, raw);
      }
    } catch { /* optional */ }
  }, [account, loaded]);

  const flash = useCallback((text: string) => {
    setNotice(text);
    window.setTimeout(() => setNotice(''), 2600);
  }, []);

  // Evaluate pending fills / trailing / TP / SL with realistic costs, expiry
  // and candle high/low when available. Guarded by priceReady: on first load
  // `livePrice` may still be a stale fixture price.
  useEffect(() => {
    if (!priceReady) return;
    setAccount((prev) => {
      let changed = false;
      let realized = 0;
      const orders = prev.orders.map((order) => {
        let market: PaperMarket | null = null;
        const ctx = marketBySymbol?.[order.symbol];
        if (ctx && Number(ctx.mark) > 0) {
          market = ctx;
        } else if (order.symbol === symbol && livePrice > 0) {
          market = { mark: livePrice };
        } else {
          const p = Number(pricesBySymbol?.[order.symbol]);
          if (Number.isFinite(p) && p > 0) market = { mark: p };
        }
        if (!market) return order;
        const step = stepPaperOrder(order, { ...market, now: Date.now() });
        if (!step.changed) return order;
        changed = true;
        if (step.event === 'TP' || step.event === 'SL') {
          if (!appliedCloseIds.current.has(order.id)) {
            appliedCloseIds.current.add(order.id);
            realized += step.realized;
          }
        }
        return step.order;
      });
      if (!changed) return prev;
      return { balance: prev.balance + realized, orders };
    });
  }, [livePrice, priceReady, symbol, pricesBySymbol, marketBySymbol, account.orders.length]);

  const placeMarket = useCallback((side: 'buy' | 'sell', targetSymbol: string) => {
    if (!priceReady) { flash('بانتظار تحميل السعر الحي أولاً…'); return; }
    if (!livePrice || livePrice <= 0) return;
    const fillPrice = applyMarketImpact(livePrice, side, 'entry');
    const risk = fillPrice * 0.012;
    const effLots = sizing.mode === 'mult' ? sizing.mult * 0.01 : sizing.lot;
    const draft: DemoOrder = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      symbol: targetSymbol, side, lot: effLots, sizeMode: sizing.mode, sizeValue: sizing.mode === 'mult' ? sizing.mult : sizing.lot, entry: fillPrice,
      sl: side === 'buy' ? fillPrice - risk : fillPrice + risk,
      tp1: side === 'buy' ? fillPrice + risk * 2 : fillPrice - risk * 2,
      status: 'open', openedAt: Date.now(), leverage: DEFAULT_PAPER_LEVERAGE,
    };
    const margin = orderMargin(draft);
    if (!canReserveMargin(accountRef.current.balance, accountRef.current.orders, margin)) {
      flash('مرفوض: الهامش الحر غير كافٍ لفتح الصفقة');
      return;
    }
    const order: DemoOrder = { ...draft, margin };
    setAccount((prev) => ({ ...prev, orders: [order, ...prev.orders] }));
    flash(side === 'buy' ? 'تم فتح شراء تجريبي ✓' : 'تم فتح بيع تجريبي ✓');
  }, [livePrice, sizing, flash, priceReady]);

  /** Returns the new order id, or '' when the risk gate refused the signal. */
  const placePending = useCallback((targetSymbol: string, signal: DemoSignalInput): string => {
    // Hard risk gate (owner rule): sane sides + TP1 at least 1.5R + stop
    // distance never more than 25% of notional. Learning never weakens it.
    const risk = Math.abs(signal.entry - signal.sl);
    const reward = Math.abs(signal.tp1 - signal.entry);
    const validSides = signal.direction === 'long'
      ? (signal.sl < signal.entry && signal.tp1 > signal.entry)
      : (signal.sl > signal.entry && signal.tp1 < signal.entry);
    const stopDistFrac = risk / signal.entry;
    if (
      !(signal.entry > 0) || !validSides || !(risk > 0) || !(reward > 0)
      || reward / risk < 1.5
      || !(stopDistFrac <= 0.25)
    ) {
      flash('مرفوض: العائد/المخاطرة أقل من 1:1.5 أو الوقف يتجاوز 25% من الهامش أو مستويات غير منطقية — عدّل الوقف أو الهدف أولاً');
      return '';
    }
    // Duplicate guard: the same strategy must never stack a second active
    // order on the same symbol (mounts twice: mobile dock + AI drawer).
    const dup = accountRef.current.orders.some(
      (o) => o.strategyId === signal.strategyId && o.symbol === targetSymbol && o.status !== 'closed',
    );
    if (dup && signal.strategyId) {
      flash('مرفوض: يوجد أمر نشط بالفعل لنفس الاستراتيجية على هذا الرمز');
      return '';
    }
    const customLots = Number(signal.lots);
    const overrideLots = Number.isFinite(customLots) && customLots > 0 ? Math.min(1000, customLots) : null;
    const lot = overrideLots != null ? overrideLots : (sizing.mode === 'mult' ? sizing.mult * 0.01 : sizing.lot);
    const leverage = Number(signal.leverage) > 0 ? Number(signal.leverage) : DEFAULT_PAPER_LEVERAGE;
    const draft: DemoOrder = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      symbol: targetSymbol, side: signal.direction === 'long' ? 'buy' : 'sell',
      lot,
      sizeMode: overrideLots != null ? 'lot' : sizing.mode,
      sizeValue: overrideLots != null ? overrideLots : (sizing.mode === 'mult' ? sizing.mult : sizing.lot),
      entry: signal.entry, sl: signal.sl, tp1: signal.tp1,
      status: 'pending', openedAt: Date.now(),
      expiresAt: Number(signal.expiresAt) > Date.now() ? Number(signal.expiresAt) : Date.now() + PAPER_PENDING_TTL_MS,
      leverage,
      ...(signal.trailing ? { trailing: true, trailDist: risk } : {}),
      ...(Number(signal.margin) > 0 ? { margin: Number(signal.margin) } : {}),
      ...(signal.source ? { source: signal.source } : {}),
      ...(signal.strategyId ? { strategyId: signal.strategyId } : {}),
    };
    const margin = orderMargin(draft);
    if (!canReserveMargin(accountRef.current.balance, accountRef.current.orders, margin)) {
      flash('مرفوض: الهامش الحر غير كافٍ لتعليق الأمر');
      return '';
    }
    if (!draft.margin) draft.margin = margin;
    // Atomic same-tick guard across the two panel mounts / double effects.
    const dedupeKey = signal.strategyId
      ? `s:${signal.strategyId}|${targetSymbol}|${signal.direction}`
      : `l:${targetSymbol}|${signal.direction}|${Math.round(signal.entry * 100)}|${Math.round(signal.sl * 100)}`;
    if (!claimOrderKey(dedupeKey)) return '';
    setAccount((prev) => ({ ...prev, orders: [draft, ...prev.orders] }));
    flash('تم تعليق أمر تجريبي عند الدخول ✓');
    return draft.id;
  }, [sizing, flash]);

  const modifyOrder = useCallback((id: string, patch: { sl?: number; tp1?: number; trailing?: boolean }): boolean => {
    const current = accountRef.current.orders.find((o) => o.id === id);
    if (!current || current.status !== 'open') return false;
    const sl = patch.sl ?? current.sl;
    const tp1 = patch.tp1 ?? current.tp1;
    const valid = current.side === 'buy' ? (sl < current.entry && tp1 > current.entry) : (sl > current.entry && tp1 < current.entry);
    if (!valid || !(sl > 0) || !(tp1 > 0)) {
      flash('قيم غير منطقية: يجب أن يحيط الوقف والهدف بسعر الدخول');
      return false;
    }
    // Risk gate: TP1 must pay at least 1.5× the risk to the stop.
    const riskDist = Math.abs(current.entry - sl);
    const rewardDist = Math.abs(tp1 - current.entry);
    if (!(riskDist > 0) || rewardDist / riskDist < 1.5) {
      flash('مرفوض: العائد/المخاطرة أقل من 1:1.5 — قرّب الوقف أو بعّد الهدف');
      return false;
    }
    const nextTrailing = patch.trailing ?? current.trailing;
    const wasTrailing = Boolean(current.trailing);
    setAccount((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === id
        ? {
          ...o, sl, tp1, trailing: nextTrailing,
          trailDist: nextTrailing ? Math.abs(o.entry - sl) : o.trailDist,
          // Re-arm when trailing is switched on or an already-armed stop moves.
          trailArmed: nextTrailing && wasTrailing && o.trailArmed && patch.sl == null ? o.trailArmed : false,
        }
        : o)),
    }));
    flash('تم تعديل الصفقة ✓');
    return true;
  }, [flash]);

  const closeOrder = useCallback((id: string) => {
    if (!priceReady) return;
    const current = accountRef.current.orders.find((o) => o.id === id);
    if (!current) return;
    if (current.status !== 'open') {
      flash('لا يمكن إغلاق أمر غير منفّذ');
      return;
    }
    const ownPrice = current.symbol === symbol
      ? livePrice
      : (Number(marketBySymbol?.[current.symbol]?.mark) || Number(pricesBySymbol?.[current.symbol]));
    if (!(ownPrice > 0) || !Number.isFinite(ownPrice)) {
      flash('بدّل الشارت إلى رمز الصفقة أولًا لإغلاقها بسعرها الصحيح');
      return;
    }
    setAccount((prev) => {
      const target = prev.orders.find((o) => o.id === id);
      if (!target || target.status !== 'open') return prev;
      const closed = closePaperOrder(target, ownPrice);
      if (!appliedCloseIds.current.has(id)) appliedCloseIds.current.add(id);
      const orders = prev.orders.map((o) => (o.id === id ? closed : o));
      flash(`تم إغلاق الصفقة · ${demoMoney(closed.pnl || 0)} (شامل الرسوم)`);
      return { balance: prev.balance + (closed.pnl || 0), orders };
    });
  }, [livePrice, symbol, flash, priceReady, pricesBySymbol, marketBySymbol]);

  const cancelOrder = useCallback((id: string) => {
    setAccount((prev) => ({ ...prev, orders: prev.orders.filter((o) => o.id !== id) }));
  }, []);

  /** Cancel a batch of pending orders atomically; returns the removed orders so the UI can offer Undo. */
  const cancelOrders = useCallback((ids: string[]): DemoOrder[] => {
    const wanted = new Set(ids);
    const removed: DemoOrder[] = [];
    for (const o of accountRef.current.orders) {
      if (wanted.has(o.id) && o.status === 'pending') removed.push(o);
    }
    if (!removed.length) return [];
    setAccount((prev) => ({ ...prev, orders: prev.orders.filter((o) => !wanted.has(o.id) || o.status !== 'pending') }));
    return removed;
  }, []);

  /** Restore previously cancelled pending orders (Undo); skips ids that already exist. */
  const restoreOrders = useCallback((orders: DemoOrder[]): number => {
    if (!orders.length) return 0;
    const existing = new Set(accountRef.current.orders.map((o) => o.id));
    const add = orders.filter((o) => o.status === 'pending' && !existing.has(o.id));
    if (!add.length) return 0;
    setAccount((prev) => ({ ...prev, orders: [...add, ...prev.orders] }));
    return add.length;
  }, []);

  const deposit = useCallback((sign: 1 | -1, amount: number, lang = 'ar') => {
    const value = Math.max(0, amount || 0);
    if (!value) return;
    if (sign < 0 && value > accountRef.current.balance) {
      flash(lang === 'ar' ? 'مرفوض: المبلغ المطلوب سحبه أكبر من الرصيد المتاح' : 'Refused: withdrawal exceeds available balance');
      return;
    }
    setAccount((prev) => ({ ...prev, balance: Math.max(0, prev.balance + sign * value) }));
    flash(sign > 0 ? 'تم قبول الإيداع التجريبي ✓' : 'تم السحب التجريبي ✓');
  }, [flash]);

  const openOrders = useMemo(() => account.orders.filter((o) => o.status === 'open'), [account.orders]);
  const pendingOrders = useMemo(() => account.orders.filter((o) => o.status === 'pending'), [account.orders]);
  const closedOrders = useMemo(() => account.orders.filter((o) => o.status === 'closed'), [account.orders]);
  const floating = useMemo(
    () => (priceReady ? openOrders.reduce((sum, o) => {
      const fromMap = Number(marketBySymbol?.[o.symbol]?.mark);
      const p = o.symbol === symbol && livePrice > 0
        ? livePrice
        : (Number.isFinite(fromMap) && fromMap > 0 ? fromMap : Number(pricesBySymbol?.[o.symbol]));
      return Number.isFinite(p) && p > 0 ? sum + demoOrderPnl(o, p) : sum;
    }, 0) : 0),
    [openOrders, livePrice, priceReady, symbol, pricesBySymbol, marketBySymbol],
  );
  const equity = account.balance + floating;
  const reservedMargin = useMemo(() => usedMargin(account.orders), [account.orders]);
  const freeMargin = Math.max(0, account.balance - reservedMargin);
  const perf = useMemo(() => {
    const traded = closedOrders.filter((o) => o.closeReason !== 'Expired');
    const net = traded.reduce((sum, o) => sum + (o.pnl || 0), 0);
    const wins = traded.filter((o) => (o.pnl || 0) > 0).length;
    return { net, wins, total: traded.length, winRate: traded.length ? Math.round((wins / traded.length) * 100) : 0 };
  }, [closedOrders]);

  return {
    account, openOrders, pendingOrders, closedOrders, floating, equity, perf, priceReady,
    usedMargin: reservedMargin, freeMargin,
    lot, setLot, mult, setMult, sizeMode, setSizeMode, sizing, notice, flash,
    placeMarket, placePending, closeOrder, cancelOrder, cancelOrders, restoreOrders, deposit, modifyOrder,
  };
}

export type DemoAccountApi = ReturnType<typeof useDemoAccount>;
