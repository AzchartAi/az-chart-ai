'use client';

import { useEffect, useMemo, useState } from 'react';

export interface DemoSignal {
  entry: number;
  sl: number;
  tp1: number;
  direction: 'long' | 'short';
}

interface DemoOrder {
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
}

interface DemoAccount {
  balance: number;
  orders: DemoOrder[];
}

const KEY = 'az-demo-v1';

function multiplier(symbol: string): number {
  const s = symbol.toLowerCase();
  if (s.includes('gold') || s.includes('xau')) return 100;
  if (s.includes('btc')) return 1;
  if (s.includes('eth')) return 10;
  if (s.includes('sol')) return 100;
  return 1000;
}

function orderPnl(order: DemoOrder, price: number): number {
  const move = order.side === 'buy' ? price - order.entry : order.entry - price;
  return move * order.lot * multiplier(order.symbol);
}

function money(value: number): string {
  const sign = value > 0 ? '+' : '';
  return `${sign}$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function loadAccount(): DemoAccount {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<DemoAccount>;
      if (typeof parsed.balance === 'number' && Array.isArray(parsed.orders)) {
        return { balance: parsed.balance, orders: parsed.orders as DemoOrder[] };
      }
    }
  } catch { /* fresh demo account */ }
  return { balance: 10000, orders: [] };
}

interface Props {
  symbol: string;
  livePrice: number;
  signal?: DemoSignal | null;
  lang: 'ar' | 'en';
}

/** Exness-style demo account (educational paper trading, stored locally only). */
export default function DemoTrading({ symbol, livePrice, signal, lang }: Props) {
  const ar = lang === 'ar';
  const [account, setAccount] = useState<DemoAccount>(() => ({ balance: 10000, orders: [] }));
  const [tab, setTab] = useState<'open' | 'pending' | 'closed' | 'perf'>('open');
  const [amount, setAmount] = useState('10000');
  const [lot, setLot] = useState(0.02);
  const [notice, setNotice] = useState('');

  useEffect(() => { setAccount(loadAccount()); }, []);
  useEffect(() => {
    try { window.localStorage.setItem(KEY, JSON.stringify(account)); } catch { /* optional */ }
  }, [account]);

  // Activate pending orders at their limit price; auto-close open orders at TP/SL.
  useEffect(() => {
    if (!livePrice || livePrice <= 0) return;
    setAccount((prev) => {
      let changed = false;
      const orders = prev.orders.map((order) => {
        if (order.status === 'pending') {
          const fill = order.side === 'buy' ? livePrice <= order.entry : livePrice >= order.entry;
          if (fill) { changed = true; return { ...order, status: 'open' as const }; }
          return order;
        }
        if (order.status === 'open') {
          const hitTp = order.side === 'buy' ? livePrice >= order.tp1 : livePrice <= order.tp1;
          const hitSl = order.side === 'buy' ? livePrice <= order.sl : livePrice >= order.sl;
          if (hitTp || hitSl) {
            changed = true;
            const closePrice = hitTp ? order.tp1 : order.sl;
            return {
              ...order,
              status: 'closed' as const,
              closePrice,
              pnl: orderPnl(order, closePrice),
              closedAt: Date.now(),
              closeReason: hitTp ? 'TP' as const : 'SL' as const,
            };
          }
        }
        return order;
      });
      if (!changed) return prev;
      const realized = orders
        .filter((o) => o.closedAt && o.closedAt >= Date.now() - 2000)
        .reduce((sum, o) => sum + (o.pnl || 0), 0);
      return { balance: prev.balance + realized, orders };
    });
  }, [livePrice]);

  const openOrders = useMemo(() => account.orders.filter((o) => o.status === 'open'), [account.orders]);
  const pendingOrders = useMemo(() => account.orders.filter((o) => o.status === 'pending'), [account.orders]);
  const closedOrders = useMemo(() => account.orders.filter((o) => o.status === 'closed'), [account.orders]);
  const floating = useMemo(
    () => (livePrice > 0 ? openOrders.reduce((sum, o) => sum + orderPnl(o, livePrice), 0) : 0),
    [openOrders, livePrice],
  );
  const equity = account.balance + floating;
  const perf = useMemo(() => {
    const net = closedOrders.reduce((sum, o) => sum + (o.pnl || 0), 0);
    const wins = closedOrders.filter((o) => (o.pnl || 0) > 0).length;
    return { net, wins, total: closedOrders.length, winRate: closedOrders.length ? Math.round((wins / closedOrders.length) * 100) : 0 };
  }, [closedOrders]);

  const flash = (text: string) => {
    setNotice(text);
    window.setTimeout(() => setNotice(''), 2600);
  };

  const deposit = (sign: 1 | -1) => {
    const value = Math.max(0, Number(amount) || 0);
    if (!value) return;
    setAccount((prev) => ({ ...prev, balance: Math.max(0, prev.balance + sign * value) }));
    flash(sign > 0
      ? (ar ? 'تم قبول الإيداع التجريبي ✓' : 'Demo deposit accepted ✓')
      : (ar ? 'تم السحب التجريبي ✓' : 'Demo withdrawal done ✓'));
  };

  const placeMarket = (side: 'buy' | 'sell') => {
    if (!livePrice || livePrice <= 0) return;
    const risk = livePrice * 0.012;
    const order: DemoOrder = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      symbol,
      side,
      lot,
      entry: livePrice,
      sl: side === 'buy' ? livePrice - risk : livePrice + risk,
      tp1: side === 'buy' ? livePrice + risk * 2 : livePrice - risk * 2,
      status: 'open',
      openedAt: Date.now(),
    };
    setAccount((prev) => ({ ...prev, orders: [order, ...prev.orders] }));
    setTab('open');
    flash(ar ? 'تم فتح صفقة تجريبية ✓' : 'Demo order opened ✓');
  };

  const placePendingFromSignal = () => {
    if (!signal || !livePrice) return;
    const order: DemoOrder = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      symbol,
      side: signal.direction === 'long' ? 'buy' : 'sell',
      lot,
      entry: signal.entry,
      sl: signal.sl,
      tp1: signal.tp1,
      status: 'pending',
      openedAt: Date.now(),
    };
    setAccount((prev) => ({ ...prev, orders: [order, ...prev.orders] }));
    setTab('pending');
    flash(ar ? 'تم تعليق أمر تجريبي عند الدخول ✓' : 'Pending demo order placed ✓');
  };

  const closeOrder = (id: string) => {
    if (!livePrice) return;
    setAccount((prev) => {
      const orders = prev.orders.map((o) => {
        if (o.id !== id || o.status !== 'open') return o;
        return { ...o, status: 'closed' as const, closePrice: livePrice, pnl: orderPnl(o, livePrice), closedAt: Date.now(), closeReason: 'Manual' as const };
      });
      const closed = orders.find((o) => o.id === id);
      return { balance: prev.balance + (closed?.pnl || 0), orders };
    });
  };

  const cancelOrder = (id: string) => {
    setAccount((prev) => ({ ...prev, orders: prev.orders.filter((o) => o.id !== id) }));
  };

  const tabs = [
    ['open', ar ? 'مفتوحة' : 'Open', openOrders.length],
    ['pending', ar ? 'معلقة' : 'Pending', pendingOrders.length],
    ['closed', ar ? 'مغلقة' : 'Closed', closedOrders.length],
    ['perf', ar ? 'الأداء' : 'Performance', null],
  ] as const;

  return (
    <div className="rounded-xl border border-gold/30 bg-card/60 p-2.5" data-demo-trading="true">
      <div className="flex items-center justify-between gap-2">
        <div>
          <strong className="text-[11px] text-gold" translate="no">Demo • AZ-Standard</strong>
          <div className="text-[8px] text-slate-500" translate="no">AZ-DEMO-001 · {ar ? 'تجريبي تعليمي' : 'Educational demo'}</div>
        </div>
        <span className="rounded border border-line px-1.5 py-0.5 text-[9px] text-slate-400" translate="no">
          {ar ? 'رصيد' : 'Balance'} <b className="text-slate-100">{money(account.balance)}</b>
        </span>
      </div>

      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 text-[10px]">
        <span className="text-slate-400">{ar ? 'الرصيد المتاح' : 'Equity'} <b className="text-[13px] text-slate-100" translate="no">{money(equity)}</b></span>
        <span className={floating >= 0 ? 'text-emerald-300' : 'text-rose-300'} translate="no">
          {ar ? 'عائم' : 'Floating'} {money(floating)}
        </span>
      </div>

      <div className="mt-2 flex gap-1.5" data-demo-actions="true">
        <input
          aria-label={ar ? 'مبلغ الإيداع التجريبي' : 'Demo amount'}
          type="number"
          inputMode="decimal"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="min-h-9 w-24 min-w-0 flex-1 rounded-lg border border-line bg-ink/60 px-2 text-[11px] text-slate-100"
          translate="no"
        />
        <button type="button" data-demo-deposit="true" onClick={() => deposit(1)} className="min-h-9 rounded-lg border border-emerald-500/50 bg-emerald-500/15 px-2.5 text-[10px] font-bold text-emerald-300">
          {ar ? 'إيداع تجريبي' : 'Deposit'}
        </button>
        <button type="button" data-demo-withdraw="true" onClick={() => deposit(-1)} className="min-h-9 rounded-lg border border-line px-2.5 text-[10px] font-bold text-slate-300">
          {ar ? 'سحب' : 'Withdraw'}
        </button>
      </div>
      {notice && <p className="mt-1 rounded border border-emerald-500/40 bg-emerald-500/10 px-2 py-1 text-[9px] text-emerald-300" data-demo-notice="true">{notice}</p>}

      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <select
          aria-label={ar ? 'حجم اللوت' : 'Lot size'}
          value={lot}
          onChange={(e) => setLot(Number(e.target.value))}
          className="min-h-9 rounded-lg border border-line bg-ink/60 px-2 text-[11px] text-slate-100"
          translate="no"
        >
          {[0.01, 0.02, 0.05, 0.1, 0.5, 1].map((value) => (
            <option key={value} value={value} translate="no">{value.toFixed(2)} lot</option>
          ))}
        </select>
        <button type="button" data-demo-buy="true" onClick={() => placeMarket('buy')} className="min-h-9 flex-1 rounded-lg border border-emerald-500/50 bg-emerald-500/15 px-2 text-[10px] font-bold text-emerald-300">
          {ar ? 'شراء تجريبي' : 'Buy demo'}
        </button>
        <button type="button" data-demo-sell="true" onClick={() => placeMarket('sell')} className="min-h-9 flex-1 rounded-lg border border-rose-500/50 bg-rose-500/15 px-2 text-[10px] font-bold text-rose-300">
          {ar ? 'بيع تجريبي' : 'Sell demo'}
        </button>
        {signal && (
          <button type="button" data-demo-pending="true" onClick={placePendingFromSignal} className="min-h-9 flex-1 rounded-lg border border-gold/50 bg-gold/10 px-2 text-[10px] font-bold text-gold">
            {ar ? 'أمر معلق من الإشارة' : 'Pending from signal'}
          </button>
        )}
      </div>

      <div className="mt-2 flex gap-1" role="tablist" aria-label={ar ? 'صفقات تجريبية' : 'Demo orders'}>
        {tabs.map(([id, label, count]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            data-demo-tab={id}
            onClick={() => setTab(id)}
            className={`min-h-8 flex-1 rounded-lg border px-1 text-[9px] font-bold ${tab === id ? 'border-gold bg-gold/15 text-gold' : 'border-line text-slate-400'}`}
          >
            {label}{count != null ? ` (${count})` : ''}
          </button>
        ))}
      </div>

      <div className="mt-1.5 space-y-1.5" data-demo-list={tab}>
        {tab === 'open' && (openOrders.length === 0
          ? <p className="text-[10px] text-slate-500">{ar ? 'لا صفقات مفتوحة بعد. افتح صفقة تجريبية من الأعلى.' : 'No open orders yet.'}</p>
          : openOrders.map((order) => {
            const pnl = livePrice > 0 ? orderPnl(order, livePrice) : 0;
            return (
              <div key={order.id} className="flex items-center justify-between gap-2 rounded-lg border border-line bg-ink/50 px-2 py-1.5 text-[9px]">
                <span translate="no">
                  <b className={order.side === 'buy' ? 'text-emerald-300' : 'text-rose-300'}>{order.side.toUpperCase()}</b>{' '}
                  {order.symbol.toUpperCase()} · {order.lot} lot · @{order.entry.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                </span>
                <span className="flex items-center gap-1.5">
                  <b className={pnl >= 0 ? 'text-emerald-300' : 'text-rose-300'} translate="no">{money(pnl)}</b>
                  <button type="button" data-demo-close={order.id} onClick={() => closeOrder(order.id)} className="rounded border border-line px-1.5 py-0.5 font-bold text-slate-200">
                    {ar ? 'إغلاق' : 'Close'}
                  </button>
                </span>
              </div>
            );
          }))}
        {tab === 'pending' && (pendingOrders.length === 0
          ? <p className="text-[10px] text-slate-500">{ar ? 'لا أوامر معلقة. علّق أمرًا من زر الإشارة.' : 'No pending orders.'}</p>
          : pendingOrders.map((order) => (
            <div key={order.id} className="flex items-center justify-between gap-2 rounded-lg border border-line bg-ink/50 px-2 py-1.5 text-[9px]">
              <span translate="no">
                <b className={order.side === 'buy' ? 'text-emerald-300' : 'text-rose-300'}>{order.side.toUpperCase()}</b>{' '}
                {order.symbol.toUpperCase()} · {order.lot} lot · @{order.entry.toLocaleString('en-US', { maximumFractionDigits: 2 })}
              </span>
              <button type="button" data-demo-cancel={order.id} onClick={() => cancelOrder(order.id)} className="rounded border border-line px-1.5 py-0.5 font-bold text-slate-200">
                ✕
              </button>
            </div>
          )))}
        {tab === 'closed' && (closedOrders.length === 0
          ? <p className="text-[10px] text-slate-500">{ar ? 'لا صفقات مغلقة بعد.' : 'No closed trades yet.'}</p>
          : closedOrders.map((order) => (
            <div key={order.id} className="flex items-center justify-between gap-2 rounded-lg border border-line bg-ink/50 px-2 py-1.5 text-[9px]">
              <span translate="no">
                <b className={order.side === 'buy' ? 'text-emerald-300' : 'text-rose-300'}>{order.side.toUpperCase()}</b>{' '}
                {order.symbol.toUpperCase()} · {order.lot} lot · @{order.entry.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                {' '}→ {order.closePrice?.toLocaleString('en-US', { maximumFractionDigits: 2 })}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="rounded border border-line px-1 text-[8px] text-gold" translate="no">{order.closeReason || 'Manual'}</span>
                <b className={(order.pnl || 0) >= 0 ? 'text-emerald-300' : 'text-rose-300'} translate="no">{money(order.pnl || 0)}</b>
              </span>
            </div>
          )))}
        {tab === 'perf' && (
          <div className="grid grid-cols-3 gap-1.5 text-center">
            <div className="rounded-lg border border-line bg-ink/50 px-2 py-1.5">
              <div className="text-[8px] text-slate-500">{ar ? 'صافي الربح' : 'Net profit'}</div>
              <b className={perf.net >= 0 ? 'text-emerald-300' : 'text-rose-300'} translate="no">{money(perf.net)}</b>
            </div>
            <div className="rounded-lg border border-line bg-ink/50 px-2 py-1.5">
              <div className="text-[8px] text-slate-500">{ar ? 'نسبة النجاح' : 'Win rate'}</div>
              <b className="text-slate-100" translate="no">{perf.winRate}%</b>
            </div>
            <div className="rounded-lg border border-line bg-ink/50 px-2 py-1.5">
              <div className="text-[8px] text-slate-500">{ar ? 'صفقات مغلقة' : 'Closed'}</div>
              <b className="text-slate-100" translate="no">{perf.total}</b>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
