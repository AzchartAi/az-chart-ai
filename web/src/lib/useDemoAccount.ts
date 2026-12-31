'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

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
}

export interface DemoOrder {
  id: string;
  symbol: string;
  side: 'buy' | 'sell';
  lot: number;
  entry: number;
  sl: number;
  tp1: number;
  /** Sizing mode snapshot at open time: fixed lot (Exness) or multiplier xN (OKX). */
  sizeMode?: 'lot' | 'mult';
  sizeValue?: number;
  status: 'open' | 'pending' | 'closed';
  openedAt: number;
  closePrice?: number;
  pnl?: number;
  closedAt?: number;
  closeReason?: 'TP' | 'SL' | 'Manual';
  trailing?: boolean;
  trailDist?: number;
  /** Provenance set at placement (manual orders leave this undefined). */
  source?: string;
  strategyId?: string;
}

export interface DemoAccountState {
  balance: number;
  orders: DemoOrder[];
}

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

export function demoMultiplier(symbol: string): number {
  const s = symbol.toLowerCase();
  if (s.includes('gold') || s.includes('xau')) return 100;
  if (s.includes('btc')) return 1;
  if (s.includes('eth')) return 10;
  if (s.includes('sol')) return 100;
  return 1000;
}

/** Effective lots snapshot: mult mode => sizeValue x 0.01 lots; legacy = order.lot. */
export function demoEffectiveLots(order: Pick<DemoOrder, 'lot' | 'sizeMode' | 'sizeValue'>): number {
  if (order.sizeMode === 'mult') return Math.max(0, (Number(order.sizeValue) || 1) * 0.01);
  return Number(order.lot) || 0;
}

export function demoOrderPnl(order: DemoOrder, price: number): number {
  const move = order.side === 'buy' ? price - order.entry : order.entry - price;
  return move * demoEffectiveLots(order) * demoMultiplier(order.symbol);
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
    if (valid && sl > 0 && tp1 > 0) return { ...o, entry, sl, tp1, lot: Number(o.lot) || o.lot };
    // Corrupted/stale stored levels (wrong side of entry): rebuild sane 1.2% risk levels.
    const risk = entry * 0.012;
    return {
      ...o, entry,
      sl: o.side === 'buy' ? entry - risk : entry + risk,
      tp1: o.side === 'buy' ? entry + risk * 2 : entry - risk * 2,
    };
  });
}

function loadAccount(): DemoAccountState {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<DemoAccountState>;
      if (typeof parsed.balance === 'number' && Array.isArray(parsed.orders)) {
        return { balance: parsed.balance, orders: sanitizeOrders(parsed.orders as DemoOrder[]) };
      }
    }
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

function loadSizing(): DemoSizing {
  try {
    const raw = window.localStorage.getItem(SIZING_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<DemoSizing>;
      const lot = Number(parsed.lot);
      const mult = Number(parsed.mult);
      return {
        mode: parsed.mode === 'mult' ? 'mult' : 'lot',
        lot: Number.isFinite(lot) && lot > 0 ? Math.min(10, Math.max(0.01, lot)) : DEFAULT_SIZING.lot,
        mult: Number.isFinite(mult) && mult > 0 ? Math.min(100, Math.max(1, Math.round(mult))) : DEFAULT_SIZING.mult,
      };
    }
  } catch { /* defaults */ }
  return { ...DEFAULT_SIZING };
}

export function useDemoAccount(
  livePrice: number,
  priceReady = true,
  symbol = '',
  /** Live prices keyed by demo symbol key (e.g. "btc") for non-chart symbols. */
  pricesBySymbol?: Record<string, number>,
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

  useEffect(() => { setAccount(loadAccount()); setLoaded(true); }, []);
  useEffect(() => { setSizing(loadSizing()); setSizingLoaded(true); }, []);
  useEffect(() => {
    if (!sizingLoaded) return;
    try { window.localStorage.setItem(SIZING_KEY, JSON.stringify(sizing)); } catch { /* optional */ }
  }, [sizing, sizingLoaded]);
  useEffect(() => {
    if (!loaded) return;
    try { window.localStorage.setItem(KEY, JSON.stringify(account)); } catch { /* optional */ }
  }, [account, loaded]);

  const flash = useCallback((text: string) => {
    setNotice(text);
    window.setTimeout(() => setNotice(''), 2600);
  }, []);

  // Activate pending orders at their limit; auto-close open orders at TP/SL.
  // Guarded by priceReady: on first load `livePrice` may still be the static
  // fixture/stale meta price (e.g. BTC 61093) while real chart price is ~47k —
  // evaluating SL/TP against that bogus price closed fresh trades on refresh.
  useEffect(() => {
    if (!priceReady || !livePrice || livePrice <= 0) return;
    setAccount((prev) => {
      let changed = false;
      let realized = 0;
      const orders = prev.orders.map((order) => {
        // Each order is evaluated ONLY at its own symbol's live price: the
        // chart price for the displayed symbol, or pricesBySymbol for others.
        // An order with no trustworthy price is left untouched.
        const orderPrice = order.symbol === symbol
          ? livePrice
          : Number(pricesBySymbol?.[order.symbol]);
        if (!(orderPrice > 0) || !Number.isFinite(orderPrice)) return order;
        if (order.status === 'pending') {
          const fill = order.side === 'buy' ? orderPrice <= order.entry : orderPrice >= order.entry;
          if (fill) { changed = true; return { ...order, status: 'open' as const }; }
          return order;
        }
        if (order.status === 'open') {
          if (order.trailing && order.trailDist) {
            if (order.side === 'buy' && orderPrice - order.entry > order.trailDist) {
              const trailed = orderPrice - order.trailDist;
              if (trailed > order.sl) { changed = true; order = { ...order, sl: trailed }; }
            } else if (order.side === 'sell' && order.entry - orderPrice > order.trailDist) {
              const trailed = orderPrice + order.trailDist;
              if (trailed < order.sl) { changed = true; order = { ...order, sl: trailed }; }
            }
          }
          const hitTp = order.side === 'buy' ? orderPrice >= order.tp1 : orderPrice <= order.tp1;
          const hitSl = order.side === 'buy' ? orderPrice <= order.sl : orderPrice >= order.sl;
          if (hitTp || hitSl) {
            changed = true;
            const closePrice = hitTp ? order.tp1 : order.sl;
            const pnl = demoOrderPnl(order, closePrice);
            if (!appliedCloseIds.current.has(order.id)) {
              appliedCloseIds.current.add(order.id);
              realized += pnl;
            }
            return {
              ...order, status: 'closed' as const, closePrice, pnl,
              closedAt: Date.now(), closeReason: hitTp ? 'TP' as const : 'SL' as const,
            };
          }
        }
        return order;
      });
      if (!changed) return prev;
      return { balance: prev.balance + realized, orders };
    });
  }, [livePrice, priceReady, symbol, pricesBySymbol, account.orders.length]);

  const placeMarket = useCallback((side: 'buy' | 'sell', symbol: string) => {
    if (!priceReady) { flash('بانتظار تحميل السعر الحي أولاً…'); return; }
    if (!livePrice || livePrice <= 0) return;
    const halfSpread = livePrice * 0.0001;
    const fillPrice = side === 'buy' ? livePrice + halfSpread : Math.max(0, livePrice - halfSpread);
    const risk = fillPrice * 0.012;
    const effLots = sizing.mode === 'mult' ? sizing.mult * 0.01 : sizing.lot;
    const order: DemoOrder = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      symbol, side, lot: effLots, sizeMode: sizing.mode, sizeValue: sizing.mode === 'mult' ? sizing.mult : sizing.lot, entry: fillPrice,
      sl: side === 'buy' ? fillPrice - risk : fillPrice + risk,
      tp1: side === 'buy' ? fillPrice + risk * 2 : fillPrice - risk * 2,
      status: 'open', openedAt: Date.now(),
    };
    setAccount((prev) => ({ ...prev, orders: [order, ...prev.orders] }));
    flash(side === 'buy' ? 'تم فتح شراء تجريبي ✓' : 'تم فتح بيع تجريبي ✓');
  }, [livePrice, sizing, flash, priceReady]);

  /** Returns the new order id, or '' when the risk gate refused the signal. */
  const placePending = useCallback((symbol: string, signal: DemoSignalInput): string => {
    // Hard risk gate (owner rule): sane sides + TP1 at least 1.5R + stop
    // distance never more than 25% of the notional margin (lev=1 demo sizing).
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
      (o) => o.strategyId === signal.strategyId && o.symbol === symbol && o.status !== 'closed',
    );
    if (dup && signal.strategyId) {
      flash('مرفوض: يوجد أمر نشط بالفعل لنفس الاستراتيجية على هذا الرمز');
      return '';
    }
    // Atomic same-tick guard across the two panel mounts / double effects.
    const dedupeKey = signal.strategyId
      ? `s:${signal.strategyId}|${symbol}|${signal.direction}`
      : `l:${symbol}|${signal.direction}|${Math.round(signal.entry * 100)}|${Math.round(signal.sl * 100)}`;
    if (!claimOrderKey(dedupeKey)) {
      return '';
    }
    const customLots = Number(signal.lots);
    const overrideLots = Number.isFinite(customLots) && customLots > 0 ? Math.min(1000, customLots) : null;
    const lot = overrideLots != null ? overrideLots : (sizing.mode === 'mult' ? sizing.mult * 0.01 : sizing.lot);
    const halfSpread = signal.entry * 0.0001;
    const fillEntry = signal.direction === 'long' ? signal.entry + halfSpread : Math.max(0, signal.entry - halfSpread);
    const order: DemoOrder = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      symbol, side: signal.direction === 'long' ? 'buy' : 'sell',
      lot,
      sizeMode: overrideLots != null ? 'lot' : sizing.mode,
      sizeValue: overrideLots != null ? overrideLots : (sizing.mode === 'mult' ? sizing.mult : sizing.lot),
      entry: fillEntry, sl: signal.sl, tp1: signal.tp1,
      status: 'pending', openedAt: Date.now(),
      ...(signal.source ? { source: signal.source } : {}),
      ...(signal.strategyId ? { strategyId: signal.strategyId } : {}),
    };
    setAccount((prev) => ({ ...prev, orders: [order, ...prev.orders] }));
    flash('تم تعليق أمر تجريبي عند الدخول ✓');
    return order.id;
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
    setAccount((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === id
        ? { ...o, sl, tp1, trailing: patch.trailing ?? o.trailing, trailDist: patch.trailing ? Math.abs(o.entry - sl) : o.trailDist }
        : o)),
    }));
    flash('تم تعديل الصفقة ✓');
    return true;
  }, [flash]);

  const closeOrder = useCallback((id: string) => {
    if (!priceReady || !livePrice) return;
    const current = accountRef.current.orders.find((o) => o.id === id);
    if (!current) return;
    const closePrice = current.symbol === symbol
      ? livePrice
      : Number(pricesBySymbol?.[current.symbol]);
    if (!(closePrice > 0) || !Number.isFinite(closePrice)) {
      flash('بدّل الشارت إلى رمز الصفقة أولًا لإغلاقها بسعرها الصحيح');
      return;
    }
    setAccount((prev) => {
      const target = prev.orders.find((o) => o.id === id);
      if (!target || target.status !== 'open') return prev;
      const pnl = demoOrderPnl(target, closePrice);
      if (!appliedCloseIds.current.has(id)) appliedCloseIds.current.add(id);
      const orders = prev.orders.map((o) => (o.id === id
        ? { ...o, status: 'closed' as const, closePrice, pnl, closedAt: Date.now(), closeReason: 'Manual' as const }
        : o));
      flash(`تم إغلاق الصفقة · ${demoMoney(pnl)}`);
      return { balance: prev.balance + pnl, orders };
    });
  }, [livePrice, flash, priceReady, symbol, pricesBySymbol]);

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
    () => (priceReady && livePrice > 0 ? openOrders.reduce((sum, o) => {
      const p = o.symbol === symbol ? livePrice : Number(pricesBySymbol?.[o.symbol]);
      return Number.isFinite(p) && p > 0 ? sum + demoOrderPnl(o, p) : sum;
    }, 0) : 0),
    [openOrders, livePrice, priceReady, symbol, pricesBySymbol],
  );
  const equity = account.balance + floating;
  const perf = useMemo(() => {
    const net = closedOrders.reduce((sum, o) => sum + (o.pnl || 0), 0);
    const wins = closedOrders.filter((o) => (o.pnl || 0) > 0).length;
    return { net, wins, total: closedOrders.length, winRate: closedOrders.length ? Math.round((wins / closedOrders.length) * 100) : 0 };
  }, [closedOrders]);

  return {
    account, openOrders, pendingOrders, closedOrders, floating, equity, perf, priceReady,
    lot, setLot, mult, setMult, sizeMode, setSizeMode, sizing, notice, flash,
    placeMarket, placePending, closeOrder, cancelOrder, cancelOrders, restoreOrders, deposit, modifyOrder,
  };
}

export type DemoAccountApi = ReturnType<typeof useDemoAccount>;
