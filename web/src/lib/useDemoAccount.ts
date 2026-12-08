'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export interface DemoSignalInput {
  entry: number;
  sl: number;
  tp1: number;
  direction: 'long' | 'short';
}

export interface DemoOrder {
  id: string;
  symbol: string;
  side: 'buy' | 'sell';
  lot: number;
  entry: number;
  sl: number;
  tp1: number;
  status: 'open' | 'pending' | 'closed';
  openedAt: number;
  closePrice?: number;
  pnl?: number;
  closedAt?: number;
  closeReason?: 'TP' | 'SL' | 'Manual';
  trailing?: boolean;
  trailDist?: number;
}

export interface DemoAccountState {
  balance: number;
  orders: DemoOrder[];
}

const KEY = 'az-demo-v1';

export function demoMultiplier(symbol: string): number {
  const s = symbol.toLowerCase();
  if (s.includes('gold') || s.includes('xau')) return 100;
  if (s.includes('btc')) return 1;
  if (s.includes('eth')) return 10;
  if (s.includes('sol')) return 100;
  return 1000;
}

export function demoOrderPnl(order: DemoOrder, price: number): number {
  const move = order.side === 'buy' ? price - order.entry : order.entry - price;
  return move * order.lot * demoMultiplier(order.symbol);
}

export function demoMoney(value: number): string {
  const sign = value > 0 ? '+' : '';
  return `${sign}$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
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
export function useDemoAccount(livePrice: number, priceReady = true) {
  const [account, setAccount] = useState<DemoAccountState>({ balance: 10000, orders: [] });
  const [loaded, setLoaded] = useState(false);
  const [lot, setLot] = useState(0.02);
  const [notice, setNotice] = useState('');
  const appliedCloseIds = useRef<Set<string>>(new Set());
  const accountRef = useRef(account);
  accountRef.current = account;

  useEffect(() => { setAccount(loadAccount()); setLoaded(true); }, []);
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
        if (order.status === 'pending') {
          const fill = order.side === 'buy' ? livePrice <= order.entry : livePrice >= order.entry;
          if (fill) { changed = true; return { ...order, status: 'open' as const }; }
          return order;
        }
        if (order.status === 'open') {
          if (order.trailing && order.trailDist) {
            if (order.side === 'buy' && livePrice - order.entry > order.trailDist) {
              const trailed = livePrice - order.trailDist;
              if (trailed > order.sl) { changed = true; order = { ...order, sl: trailed }; }
            } else if (order.side === 'sell' && order.entry - livePrice > order.trailDist) {
              const trailed = livePrice + order.trailDist;
              if (trailed < order.sl) { changed = true; order = { ...order, sl: trailed }; }
            }
          }
          const hitTp = order.side === 'buy' ? livePrice >= order.tp1 : livePrice <= order.tp1;
          const hitSl = order.side === 'buy' ? livePrice <= order.sl : livePrice >= order.sl;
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
  }, [livePrice, priceReady]);

  const placeMarket = useCallback((side: 'buy' | 'sell', symbol: string) => {
    if (!priceReady) { flash('بانتظار تحميل السعر الحي أولاً…'); return; }
    if (!livePrice || livePrice <= 0) return;
    const risk = livePrice * 0.012;
    const order: DemoOrder = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      symbol, side, lot, entry: livePrice,
      sl: side === 'buy' ? livePrice - risk : livePrice + risk,
      tp1: side === 'buy' ? livePrice + risk * 2 : livePrice - risk * 2,
      status: 'open', openedAt: Date.now(),
    };
    setAccount((prev) => ({ ...prev, orders: [order, ...prev.orders] }));
    flash(side === 'buy' ? 'تم فتح شراء تجريبي ✓' : 'تم فتح بيع تجريبي ✓');
  }, [livePrice, lot, flash, priceReady]);

  const placePending = useCallback((symbol: string, signal: DemoSignalInput) => {
    const order: DemoOrder = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      symbol, side: signal.direction === 'long' ? 'buy' : 'sell', lot,
      entry: signal.entry, sl: signal.sl, tp1: signal.tp1,
      status: 'pending', openedAt: Date.now(),
    };
    setAccount((prev) => ({ ...prev, orders: [order, ...prev.orders] }));
    flash('تم تعليق أمر تجريبي عند الدخول ✓');
  }, [lot, flash]);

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
    setAccount((prev) => {
      const target = prev.orders.find((o) => o.id === id);
      if (!target || target.status !== 'open') return prev;
      const pnl = demoOrderPnl(target, livePrice);
      if (!appliedCloseIds.current.has(id)) appliedCloseIds.current.add(id);
      const orders = prev.orders.map((o) => (o.id === id
        ? { ...o, status: 'closed' as const, closePrice: livePrice, pnl, closedAt: Date.now(), closeReason: 'Manual' as const }
        : o));
      flash(`تم إغلاق الصفقة · ${demoMoney(pnl)}`);
      return { balance: prev.balance + pnl, orders };
    });
  }, [livePrice, flash, priceReady]);

  const cancelOrder = useCallback((id: string) => {
    setAccount((prev) => ({ ...prev, orders: prev.orders.filter((o) => o.id !== id) }));
  }, []);

  const deposit = useCallback((sign: 1 | -1, amount: number) => {
    const value = Math.max(0, amount || 0);
    if (!value) return;
    setAccount((prev) => ({ ...prev, balance: Math.max(0, prev.balance + sign * value) }));
    flash(sign > 0 ? 'تم قبول الإيداع التجريبي ✓' : 'تم السحب التجريبي ✓');
  }, [flash]);

  const openOrders = useMemo(() => account.orders.filter((o) => o.status === 'open'), [account.orders]);
  const pendingOrders = useMemo(() => account.orders.filter((o) => o.status === 'pending'), [account.orders]);
  const closedOrders = useMemo(() => account.orders.filter((o) => o.status === 'closed'), [account.orders]);
  const floating = useMemo(
    () => (priceReady && livePrice > 0 ? openOrders.reduce((sum, o) => sum + demoOrderPnl(o, livePrice), 0) : 0),
    [openOrders, livePrice, priceReady],
  );
  const equity = account.balance + floating;
  const perf = useMemo(() => {
    const net = closedOrders.reduce((sum, o) => sum + (o.pnl || 0), 0);
    const wins = closedOrders.filter((o) => (o.pnl || 0) > 0).length;
    return { net, wins, total: closedOrders.length, winRate: closedOrders.length ? Math.round((wins / closedOrders.length) * 100) : 0 };
  }, [closedOrders]);

  return {
    account, openOrders, pendingOrders, closedOrders, floating, equity, perf, priceReady,
    lot, setLot, notice, flash,
    placeMarket, placePending, closeOrder, cancelOrder, deposit, modifyOrder,
  };
}

export type DemoAccountApi = ReturnType<typeof useDemoAccount>;
