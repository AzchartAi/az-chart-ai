'use client';

import { Fragment, useState, type ReactNode } from 'react';
import { demoBalance, demoMoney, demoOrderPnl, demoPriceForOrder, type DemoAccountApi, type DemoSignalInput } from '@/lib/useDemoAccount';

interface Props {
  demo: DemoAccountApi;
  symbol: string;
  livePrice: number;
  lang: 'ar' | 'en';
  signal?: DemoSignalInput | null;
  /** Live prices for non-chart symbols (paper autopilot multi-symbol orders). */
  pricesBySymbol?: Record<string, number>;
}

/** Demo account management sheet content (top pill → floating window). */
export default function DemoManagePanel({ demo, symbol, livePrice, lang, signal, pricesBySymbol }: Props) {
  const ar = lang === 'ar';
  const [tab, setTab] = useState<'open' | 'pending' | 'closed' | 'perf'>('open');
  const [amount, setAmount] = useState('10000');
  const [pendingPrice, setPendingPrice] = useState('');
  const [pendingSide, setPendingSide] = useState<'buy' | 'sell'>('buy');
  const { account, openOrders, pendingOrders, closedOrders, floating, equity, perf, usedMargin, freeMargin, lot, setLot, mult, setMult, sizeMode, setSizeMode, notice } = demo;
  // Tap any order row to expand its full record (times, prices, result) like a
  // desktop trading terminal (owner).
  const [detailId, setDetailId] = useState<string | null>(null);
  // Compact by default on phones: the sheet was covering half the chart
  // (owner). The choice is remembered across sessions.
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const raw = window.localStorage.getItem('az-demo-manage-collapsed');
    if (raw != null) return raw === '1';
    return window.innerWidth < 768;
  });
  const toggleCollapsed = () => setCollapsed((v) => {
    const next = !v;
    try { window.localStorage.setItem('az-demo-manage-collapsed', next ? '1' : '0'); } catch { /* optional */ }
    return next;
  });
  const toggleDetail = (id: string) => setDetailId((cur) => (cur === id ? null : id));
  const fmtWhen = (ms?: number) => (ms ? new Date(ms).toISOString().slice(0, 16).replace('T', ' ') : '—');
  const holdTime = (from?: number, to?: number) => {
    if (!from) return '—';
    const mins = Math.max(0, Math.round(((to || Date.now()) - from) / 60000));
    const h = Math.floor(mins / 60); const m = mins % 60;
    return h > 0 ? `${h}س ${m}د` : `${m}د`;
  };
  const orderDetail = (order: DemoAccountApi['account']['orders'][number], live?: number) => {
    const money = (v: number) => <b className={v >= 0 ? 'text-emerald-300' : 'text-rose-300'}>{demoMoney(v)}</b>;
    const cell = (label: string, value: ReactNode) => (
      <span key={label} className="flex items-center justify-between gap-2 border-b border-line/40 pb-0.5 last:border-0">
        <span className="text-slate-500">{label}</span>
        <span className="text-slate-200" translate="no">{value}</span>
      </span>
    );
    const px = (v?: number) => (Number.isFinite(v) ? Number(v).toLocaleString('en-US', { maximumFractionDigits: 2 }) : '—');
    return (
      <div data-demo-detail={order.id} className="mt-1 space-y-0.5 rounded-lg border border-gold/25 bg-black/30 px-2 py-1.5 text-[8px]">
        {cell(ar ? 'الرمز' : 'Symbol', `${order.symbol.toUpperCase()} · ${order.side.toUpperCase()}`)}
        {order.source && cell(ar ? 'المصدر' : 'Source', <span translate="no">{order.source}{order.strategyId ? ` · ${order.strategyId}` : ''}</span>)}
        {cell(ar ? 'الحجم' : 'Size', order.sizeMode === 'mult' ? `×${order.sizeValue}` : `${order.lot} lot`)}
        {order.margin ? cell(ar ? 'الهامش المحجوز' : 'Margin', `$${order.margin.toFixed(2)}${order.leverage ? ` · ${order.leverage.toFixed(1)}x` : ''}`) : null}
        {cell(ar ? 'الدخول' : 'Entry', px(order.entry))}
        {cell(ar ? 'وقف الخسارة' : 'SL', px(order.sl))}
        {cell(ar ? 'الهدف' : 'TP', px(order.tp1))}
        {order.trailing && cell(
          ar ? 'الوقف المتحرك' : 'Trailing',
          order.trailArmed ? (ar ? 'مفعّل + حماية رأس المال' : 'armed + breakeven') : (ar ? 'بانتظار +1R' : 'waiting for +1R'),
        )}
        {cell(ar ? 'دخلت' : 'Opened', fmtWhen(order.openedAt))}
        {order.status === 'pending' && order.expiresAt && cell(ar ? 'تنتهي' : 'Expires', fmtWhen(order.expiresAt))}
        {order.status === 'closed' && cell(ar ? 'خرجت' : 'Closed', fmtWhen(order.closedAt))}
        {order.status === 'closed' && cell(ar ? 'سعر الخروج' : 'Exit', px(order.closePrice))}
        {order.status === 'closed' && order.fees ? cell(ar ? 'رسوم/انزلاق' : 'Fees/slippage', `−$${order.fees.toFixed(2)}`) : null}
        {cell(ar ? 'المدة' : 'Duration', holdTime(order.openedAt, order.closedAt))}
        {order.status === 'closed'
          ? cell(ar ? 'النتيجة' : 'Result', <span className="flex items-center gap-1"><span className="text-gold">{order.closeReason || 'Manual'}</span>{money(order.pnl || 0)}</span>)
          : cell(ar ? 'ربح عائم' : 'Floating', money(live || 0))}
      </div>
    );
  };

  const tabs = [
    ['open', ar ? 'مفتوحة' : 'Open', openOrders.length],
    ['pending', ar ? 'معلقة' : 'Pending', pendingOrders.length],
    ['closed', ar ? 'مغلقة' : 'Closed', closedOrders.length],
    ['perf', ar ? 'الأداء' : 'Performance', null],
  ] as const;

  return (
    <div className="rounded-xl border border-gold/30 bg-card/60 p-2.5" data-demo-manage="true">
      <div className="flex items-center justify-between gap-2">
        <div>
          <strong className="text-[11px] text-gold" translate="no">Demo • AZ-Standard</strong>
          <div className="text-[8px] text-slate-500" translate="no">AZ-DEMO-001 · {ar ? 'تجريبي تعليمي' : 'Educational demo'}</div>
        </div>
        <span className="flex items-center gap-1">
          <span className="rounded border border-line px-1.5 py-0.5 text-[9px] text-slate-400" translate="no">
            {ar ? 'الرصيد' : 'Balance'} <b className="text-slate-100">{demoBalance(account.balance)}</b>
          </span>
          <button
            type="button"
            data-demo-collapse="true"
            aria-expanded={!collapsed}
            aria-label={collapsed ? (ar ? 'فتح لوحة الديمو' : 'Expand demo panel') : (ar ? 'طي لوحة الديمو' : 'Collapse demo panel')}
            onClick={toggleCollapsed}
            className="grid h-8 w-8 place-items-center rounded-lg border border-gold/40 text-[12px] text-gold"
          >
            <span aria-hidden="true">{collapsed ? '▾' : '▴'}</span>
          </button>
        </span>
      </div>

      {!collapsed && (<>

      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px]">
        <span className="text-slate-400">{ar ? 'الرصيد المتاح' : 'Equity'} <b className="text-[13px] text-slate-100" translate="no">{demoMoney(equity)}</b></span>
        <span className={floating >= 0 ? 'text-emerald-300' : 'text-rose-300'} translate="no">
          {ar ? 'عائم' : 'Floating'} {demoMoney(floating)}
        </span>
        <span className="text-slate-500" translate="no" data-demo-margin="true">
          {ar ? 'هامش محجوز' : 'Margin'} ${usedMargin.toFixed(2)} · {ar ? 'متاح' : 'free'} ${freeMargin.toFixed(2)}
        </span>
      </div>
      <p className="mt-1 text-[8px] leading-4 text-slate-500">
        {ar
          ? 'تنفيذ ورقي واقعي: رسوم 5bps/جانب + انزلاق/سبريد على الخروج السوقي، احترام أعلى/أدنى شمعة، انزلاق الفجوات، انتهاء الأوامر المعلقة بعد 48 ساعة، وحجز هامش لكل صفقة.'
          : 'Realistic paper fills: 5bps/side fees + spread/slippage on market exits, candle high/low, gap fills, 48h pending expiry, and margin reserved per trade.'}
      </p>

      <div className="mt-2 flex gap-1.5" data-demo-actions="true">
        <input
          aria-label={ar ? 'مبلغ الإيداع التجريبي' : 'Demo amount'}
          type="number" inputMode="decimal" value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="min-h-9 w-24 min-w-0 flex-1 rounded-lg border border-line bg-ink/60 px-2 text-[11px] text-slate-100"
          translate="no"
        />
        <button type="button" data-demo-deposit="true" onClick={() => demo.deposit(1, Number(amount))} className="min-h-9 rounded-lg border border-emerald-500/50 bg-emerald-500/15 px-2.5 text-[10px] font-bold text-emerald-300">
          {ar ? 'إيداع تجريبي' : 'Deposit'}
        </button>
        <button type="button" data-demo-withdraw="true" onClick={() => demo.deposit(-1, Number(amount))} className="min-h-9 rounded-lg border border-line px-2.5 text-[10px] font-bold text-slate-300">
          {ar ? 'سحب' : 'Withdraw'}
        </button>
      </div>
      {notice && <p className="mt-1 rounded border border-emerald-500/40 bg-emerald-500/10 px-2 py-1 text-[9px] text-emerald-300" data-demo-notice="true">{notice}</p>}

      <div className="mt-2" data-demo-sizing="true">
        <div className="flex gap-1" role="group" aria-label={ar ? 'طريقة التحجيم' : 'Sizing mode'}>
          <button type="button" data-demo-size-mode="lot" aria-pressed={sizeMode === 'lot'} onClick={() => setSizeMode('lot')} className={`min-h-9 flex-1 rounded-lg border px-2 text-[10px] font-bold ${sizeMode === 'lot' ? 'border-gold bg-gold/15 text-gold' : 'border-line text-slate-400'}`}>
            {ar ? 'حجم ثابت (لوت)' : 'Fixed lot'}
          </button>
          <button type="button" data-demo-size-mode="mult" aria-pressed={sizeMode === 'mult'} onClick={() => setSizeMode('mult')} className={`min-h-9 flex-1 rounded-lg border px-2 text-[10px] font-bold ${sizeMode === 'mult' ? 'border-gold bg-gold/15 text-gold' : 'border-line text-slate-400'}`}>
            {ar ? 'مضاعف ×N' : 'Multiplier ×N'}
          </button>
        </div>
        {sizeMode === 'lot' ? (
          <div className="mt-1.5 flex items-center gap-1.5">
            <select
              aria-label={ar ? 'حجم اللوت' : 'Lot size'}
              value={lot}
              onChange={(e) => setLot(Number(e.target.value))}
              className="min-h-9 rounded-lg border border-line bg-ink/60 px-2 text-[11px] text-slate-100"
              translate="no"
              data-demo-lot-select="true"
            >
              {[0.01, 0.02, 0.05, 0.1, 0.5, 1].map((value) => (
                <option key={value} value={value} translate="no">{value.toFixed(2)} lot</option>
              ))}
            </select>
            <input
              aria-label={ar ? 'لوت مخصص' : 'Custom lot'}
              type="number" step="0.01" min="0.01" max="10" value={lot}
              onChange={(e) => setLot(Number(e.target.value))}
              className="min-h-9 min-w-0 flex-1 rounded-lg border border-line bg-ink/60 px-2 text-[11px] text-slate-100"
              translate="no" data-demo-lot-input="true"
            />
          </div>
        ) : (
          <div className="mt-1.5 flex items-center gap-1.5">
            <span className="text-[12px] font-black text-gold" translate="no">×</span>
            <input
              aria-label={ar ? 'المضاعف' : 'Multiplier'}
              type="number" step="1" min="1" max="100" value={mult}
              onChange={(e) => setMult(Number(e.target.value))}
              className="min-h-9 min-w-0 flex-1 rounded-lg border border-line bg-ink/60 px-2 text-[11px] text-slate-100"
              translate="no" data-demo-mult-input="true"
            />
            <span className="text-[9px] text-slate-400" translate="no">≈ {(mult * 0.01).toFixed(2)} lot</span>
          </div>
        )}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          data-demo-pending="true"
          disabled={!signal}
          onClick={() => { if (signal) demo.placePending(symbol, signal); }}
          className={`min-h-9 flex-1 rounded-lg border px-2 text-[10px] font-bold ${signal ? 'border-gold/50 bg-gold/10 text-gold' : 'border-line text-slate-600 opacity-60'}`}
        >
          {ar ? 'أمر معلق من الإشارة' : 'Pending from signal'}
        </button>
        {!signal && <span className="w-full text-[9px] text-slate-500">{ar ? 'لا إشارة حية حاليًا — استخدم السعر اليدوي بالأسفل' : 'No live signal right now — use the manual price below'}</span>}
        <div className="flex w-full items-center gap-1.5" data-pending-custom-row="true">
          <input
            type="number"
            step="any"
            value={pendingPrice}
            onChange={(e) => setPendingPrice(e.target.value)}
            placeholder={ar ? 'السعر المطلوب' : 'Desired price'}
            data-pending-price="true"
            className="min-h-9 min-w-0 flex-1 rounded-lg border border-line bg-ink/60 px-2 text-[11px] text-slate-100"
            translate="no"
          />
          <button
            type="button"
            data-pending-side="buy"
            aria-pressed={pendingSide === 'buy'}
            onClick={() => setPendingSide('buy')}
            className={`min-h-9 shrink-0 rounded-lg border px-2 text-[10px] font-bold ${pendingSide === 'buy' ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-300' : 'border-line text-slate-400'}`}
          >
            {ar ? 'شراء' : 'Buy'}
          </button>
          <button
            type="button"
            data-pending-side="sell"
            aria-pressed={pendingSide === 'sell'}
            onClick={() => setPendingSide('sell')}
            className={`min-h-9 shrink-0 rounded-lg border px-2 text-[10px] font-bold ${pendingSide === 'sell' ? 'border-rose-400/60 bg-rose-500/15 text-rose-300' : 'border-line text-slate-400'}`}
          >
            {ar ? 'بيع' : 'Sell'}
          </button>
          <button
            type="button"
            data-pending-custom="true"
            onClick={() => {
              const entry = Number(pendingPrice);
              if (!(entry > 0)) return;
              const risk = entry * 0.012;
              const buy = pendingSide === 'buy';
              demo.placePending(symbol, {
                entry,
                sl: buy ? entry - risk : entry + risk,
                tp1: buy ? entry + risk * 2 : entry - risk * 2,
                direction: buy ? 'long' : 'short',
              });
            }}
            className="min-h-9 shrink-0 rounded-lg border border-gold/60 bg-gold/15 px-2.5 text-[10px] font-bold text-gold"
          >
            {ar ? 'علّق' : 'Place'}
          </button>
        </div>
      </div>
      <p className="mt-1 text-[9px] text-slate-500">{ar ? 'الشراء والبيع بنقرة واحدة من زري المربع السفلي.' : 'One-click Buy/Sell live in the bottom deck.'}</p>

      <div className="mt-2 flex gap-1" role="tablist" aria-label={ar ? 'صفقات تجريبية' : 'Demo orders'}>
        {tabs.map(([id, label, count]) => (
          <button
            key={id} type="button" role="tab" aria-selected={tab === id} data-demo-tab={id}
            onClick={() => setTab(id)}
            className={`min-h-8 flex-1 rounded-lg border px-1 text-[9px] font-bold ${tab === id ? 'border-gold bg-gold/15 text-gold' : 'border-line text-slate-400'}`}
          >
            {label}{count != null ? ` (${count})` : ''}
          </button>
        ))}
      </div>

      <div className="mt-1.5 space-y-1.5" data-demo-list={tab}>
        {tab === 'open' && (openOrders.length === 0
          ? <p className="text-[10px] text-slate-500">{ar ? 'لا صفقات مفتوحة بعد. استخدم زري الشراء والبيع أسفل الشارت.' : 'No open orders yet.'}</p>
          : openOrders.map((order) => {
            const ownPrice = demoPriceForOrder(order, symbol, livePrice, pricesBySymbol);
            const pnl = ownPrice > 0 ? demoOrderPnl(order, ownPrice) : 0;
            return (
              <Fragment key={order.id}>
                <div data-demo-row={order.id} onClick={(e) => { if ((e.target as HTMLElement).closest('button')) return; toggleDetail(order.id); }} className="flex cursor-pointer items-center justify-between gap-2 rounded-lg border border-line bg-ink/50 px-2 py-1.5 text-[9px]">
                  <span translate="no">
                    <b className={order.side === 'buy' ? 'text-emerald-300' : 'text-rose-300'}>{order.side.toUpperCase()}</b>{' '}
                    {order.symbol.toUpperCase()} · {order.sizeMode === 'mult' ? `×${order.sizeValue}` : `${order.lot} lot`} · @{order.entry.toLocaleString('en-US', { maximumFractionDigits: 2 })}{order.source && <span className="ms-1 rounded border border-gold/50 bg-gold/10 px-1 text-[8px] text-gold" translate="no">{order.source}</span>}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <b className={pnl >= 0 ? 'text-emerald-300' : 'text-rose-300'} translate="no">{demoMoney(pnl)}</b>
                    <button type="button" data-demo-close={order.id} onClick={() => demo.closeOrder(order.id)} className="rounded border border-line px-1.5 py-0.5 font-bold text-slate-200">
                      {ar ? 'إغلاق' : 'Close'}
                    </button>
                  </span>
                </div>
                {detailId === order.id && orderDetail(order, pnl)}
              </Fragment>
            );
          }))}
        {tab === 'pending' && (pendingOrders.length === 0
          ? <p className="text-[10px] text-slate-500">{ar ? 'لا أوامر معلقة. علّق أمرًا من زر الإشارة.' : 'No pending orders.'}</p>
          : pendingOrders.map((order) => (
            <Fragment key={order.id}>
              <div data-demo-row={order.id} onClick={(e) => { if ((e.target as HTMLElement).closest('button')) return; toggleDetail(order.id); }} className="flex cursor-pointer items-center justify-between gap-2 rounded-lg border border-line bg-ink/50 px-2 py-1.5 text-[9px]">
                <span translate="no">
                  <b className={order.side === 'buy' ? 'text-emerald-300' : 'text-rose-300'}>{order.side.toUpperCase()}</b>{' '}
                  {order.symbol.toUpperCase()} · {order.sizeMode === 'mult' ? `×${order.sizeValue}` : `${order.lot} lot`} · @{order.entry.toLocaleString('en-US', { maximumFractionDigits: 2 })}{order.source && <span className="ms-1 rounded border border-gold/50 bg-gold/10 px-1 text-[8px] text-gold" translate="no">{order.source}</span>}
                </span>
                <button type="button" data-demo-cancel={order.id} onClick={() => demo.cancelOrder(order.id)} className="rounded border border-line px-1.5 py-0.5 font-bold text-slate-200">✕</button>
              </div>
              {detailId === order.id && orderDetail(order)}
            </Fragment>
          )))}
        {tab === 'closed' && (closedOrders.length === 0
          ? <p className="text-[10px] text-slate-500">{ar ? 'لا صفقات مغلقة بعد.' : 'No closed trades yet.'}</p>
          : closedOrders.map((order) => (
            <Fragment key={order.id}>
              <div data-demo-row={order.id} onClick={() => toggleDetail(order.id)} className="flex cursor-pointer items-center justify-between gap-2 rounded-lg border border-line bg-ink/50 px-2 py-1.5 text-[9px]">
                <span translate="no">
                  <b className={order.side === 'buy' ? 'text-emerald-300' : 'text-rose-300'}>{order.side.toUpperCase()}</b>{' '}
                  {order.symbol.toUpperCase()} · {order.sizeMode === 'mult' ? `×${order.sizeValue}` : `${order.lot} lot`} · @{order.entry.toLocaleString('en-US', { maximumFractionDigits: 2 })}{order.source && <span className="ms-1 rounded border border-gold/50 bg-gold/10 px-1 text-[8px] text-gold" translate="no">{order.source}</span>}
                  {' '}→ {order.closePrice?.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="rounded border border-line px-1 text-[8px] text-gold" translate="no">{order.closeReason || 'Manual'}</span>
                  <b className={(order.pnl || 0) >= 0 ? 'text-emerald-300' : 'text-rose-300'} translate="no">{demoMoney(order.pnl || 0)}</b>
                </span>
              </div>
              {detailId === order.id && orderDetail(order)}
            </Fragment>
          )))}
        {tab === 'perf' && (
          <div className="grid grid-cols-3 gap-1.5 text-center">
            <div className="rounded-lg border border-line bg-ink/50 px-2 py-1.5">
              <div className="text-[8px] text-slate-500">{ar ? 'صافي الربح' : 'Net profit'}</div>
              <b className={perf.net >= 0 ? 'text-emerald-300' : 'text-rose-300'} translate="no">{demoMoney(perf.net)}</b>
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
      </>)}
    </div>
  );
}
