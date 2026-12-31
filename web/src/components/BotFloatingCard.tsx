'use client';

import { useEffect, useState } from 'react';
import { demoMoney, demoOrderPnl, demoPriceForOrder, type DemoAccountApi } from '@/lib/useDemoAccount';
import type { SchoolPlan } from '@/lib/schoolEngine';
import { batchQualification, loadBatchRounds, summarizeBatchRounds } from '@/lib/allAtOnce';

interface Props {
  demo: DemoAccountApi;
  lang: 'ar' | 'en';
  schoolPlan: SchoolPlan | null;
  currentSymbol: string;
  livePrice: number;
  pricesBySymbol?: Record<string, number>;
  onOpenFactory: () => void;
}

type BotMode = 'off' | 'manual' | 'auto';
const MODE_KEY = 'az-factory-autopilot-v1';

function readMode(): BotMode {
  try {
    const raw = window.localStorage.getItem(MODE_KEY);
    return raw === 'manual' || raw === 'auto' ? raw : 'off';
  } catch { return 'off'; }
}

export default function BotFloatingCard({
  demo, lang, schoolPlan, currentSymbol, livePrice, pricesBySymbol, onOpenFactory,
}: Props) {
  const ar = lang === 'ar';
  // Start from server-safe defaults, then sync from storage/viewport after
  // mount — reading either during render caused a hydration mismatch (#418).
  const [mode, setMode] = useState<BotMode>('off');
  const [expanded, setExpanded] = useState<boolean>(false);

  useEffect(() => {
    setMode(readMode());
    if (window.innerWidth >= 640) setExpanded(true);
  }, []);

  useEffect(() => {
    const onMode = (e: Event) => {
      const d = (e as CustomEvent).detail;
      if (d === 'off' || d === 'manual' || d === 'auto') setMode(d);
    };
    window.addEventListener('az:factory-mode', onMode);
    return () => window.removeEventListener('az:factory-mode', onMode);
  }, []);

  const setBotMode = (next: BotMode) => {
    setMode(next);
    try { window.localStorage.setItem(MODE_KEY, next); } catch { /* optional */ }
    window.dispatchEvent(new CustomEvent('az:factory-mode', { detail: next }));
  };

  const factoryOrders = demo.account.orders.filter(
    (o) => o.source?.startsWith('factory:') || o.source?.startsWith('batch:'),
  );
  const liveOrder = factoryOrders.find((o) => o.status === 'open') ?? factoryOrders.find((o) => o.status === 'pending');

  // All-At-Once batch round state, mirrored from the factory panel storage.
  const [batchInfo, setBatchInfo] = useState<{ done: number; meanR: number; verdict: string } | null>(null);
  useEffect(() => {
    const read = () => {
      const summary = summarizeBatchRounds(loadBatchRounds(), demo.account.orders);
      if (!summary.doneCount) { setBatchInfo(null); return; }
      const mean = summary.meanRPerRound.reduce((a, b) => a + b, 0) / summary.doneCount;
      setBatchInfo({ done: summary.doneCount, meanR: mean, verdict: batchQualification(summary.meanRPerRound).verdict });
    };
    read();
    window.addEventListener('az:batch-rounds', read);
    return () => window.removeEventListener('az:batch-rounds', read);
  }, [demo.account.orders]);
  const price = liveOrder ? demoPriceForOrder(liveOrder, currentSymbol, livePrice, pricesBySymbol) : 0;

  let progress: number | null = null;
  if (liveOrder && price > 0) {
    const denom = liveOrder.tp1 - liveOrder.sl;
    const raw = denom !== 0 ? ((liveOrder.side === 'buy' ? price - liveOrder.sl : liveOrder.sl - price) / Math.abs(denom)) : 0;
    progress = Math.max(0, Math.min(1, raw));
  }

  const future = schoolPlan?.futureSetup ?? null;
  const pattern = future ? schoolPlan?.patterns.find((p) => p.label === future.label || p.label === future.pattern) : undefined;
  const suggestionTp = future?.targets.find((t) => t.rr >= 1.5)?.price ?? future?.tp1 ?? 0;

  const modeLabel = mode === 'off' ? (ar ? 'مغلق' : 'Off') : mode === 'manual' ? (ar ? 'ورق بموافقة' : 'Paper · manual') : (ar ? 'تلقائي ورق PASS' : 'Auto paper PASS');
  const dotClass = mode === 'auto' ? 'bg-emerald-400' : mode === 'manual' ? 'bg-amber-400' : 'bg-slate-500';
  const px = (v: number) => v.toLocaleString('en-US', { maximumFractionDigits: 2 });

  return (
    <section
      data-bot-card="true"
      data-bot-mode={mode}
      className="absolute left-2 top-2 z-30 w-[228px] max-w-[64vw] rounded-xl border border-emerald-400/40 bg-[rgba(8,12,20,.85)] p-2.5 text-[10px] text-slate-200 shadow-2xl backdrop-blur-md"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 font-black text-emerald-200">
          <span aria-hidden="true" className="text-[12px]">🏭</span>
          {ar ? 'بوت AI' : 'AI Bot'}
          <span className={`h-2 w-2 rounded-full ${dotClass}`} aria-hidden="true" />
          <span className="text-[8px] font-bold text-slate-400">{modeLabel}</span>
        </span>
        <button
          type="button"
          data-botcard-toggle="true"
          aria-expanded={expanded}
          aria-label={expanded ? (ar ? 'طي بطاقة البوت' : 'Collapse bot card') : (ar ? 'توسيع بطاقة البوت' : 'Expand bot card')}
          onClick={() => setExpanded((v) => !v)}
          className="grid h-6 w-6 place-items-center rounded-md border border-line text-slate-300"
        >
          {expanded ? '▾' : '▴'}
        </button>
      </div>

      {expanded && (
        <>
          {liveOrder ? (
            <div className="mt-2" data-bot-live-order={liveOrder.id}>
              <div className="flex items-center justify-between" translate="no">
                <b className={liveOrder.side === 'buy' ? 'text-emerald-300' : 'text-rose-300'}>
                  {liveOrder.side.toUpperCase()} {liveOrder.symbol.toUpperCase()}
                </b>
                <span className="text-slate-400">{liveOrder.strategyId || liveOrder.source}</span>
              </div>
              <div className="mt-1 flex flex-wrap gap-x-2 text-slate-400" translate="no">
                <span>@ {px(liveOrder.entry)}</span>
                <span>SL {px(liveOrder.sl)}</span>
                <span>TP1 {px(liveOrder.tp1)}</span>
                {price > 0 && <span className="text-slate-200">{px(price)}</span>}
              </div>
              {liveOrder.status === 'open' && progress != null && (
                <div className="mt-1.5" data-bot-progress="true">
                  <div className="h-1.5 overflow-hidden rounded-full bg-rose-500/30">
                    <div
                      className="h-full rounded-full bg-emerald-400 transition-all"
                      style={{ width: `${Math.round(progress * 100)}%` }}
                    />
                  </div>
                  <div className="mt-0.5 flex justify-between text-[8px] text-slate-500" translate="no">
                    <span>SL</span>
                    <span>{Math.round(progress * 100)}% → TP1</span>
                  </div>
                </div>
              )}
              {liveOrder.status === 'open' && price > 0 && (
                <p className={`mt-1 font-bold ${demoOrderPnl(liveOrder, price) >= 0 ? 'text-emerald-300' : 'text-rose-300'}`} translate="no">
                  {demoMoney(demoOrderPnl(liveOrder, price))}
                </p>
              )}
              <p className="mt-0.5 text-[8px] text-slate-500" data-bot-order-status={liveOrder.status}>
                {liveOrder.status === 'open'
                  ? (ar ? 'منفّذة ورقية · مفتوحة الآن' : 'Executed paper · now open')
                  : (ar ? 'معلّقة ورقية · لم تُنفَّذ بعد (تنتظر السعر)' : 'Pending paper · not executed yet (waiting for price)')}
              </p>
            </div>
          ) : future ? (
            <div className="mt-2" data-bot-suggestion="true">
              <div className="flex items-center justify-between" translate="no">
                <b className={future.direction === 'long' ? 'text-emerald-300' : 'text-rose-300'}>
                  {(future.direction === 'long' ? 'LONG' : 'SHORT')} {currentSymbol.toUpperCase()}
                </b>
                <span className="text-slate-400">{future.pattern}</span>
              </div>
              <div className="mt-1 flex flex-wrap gap-x-2 text-slate-400" translate="no">
                <span>@ {px(future.entry)}</span>
                <span>SL {px(future.sl)}</span>
                <span>TP1 {px(suggestionTp)}</span>
                {pattern && <span>Net {pattern.netExpectancy}R</span>}
              </div>
              <p className="mt-0.5 text-[8px] text-slate-500">
                {pattern?.verdict === 'PASS'
                  ? (ar ? 'PASS — جاهزة للتلقائي الورقي' : 'PASS — ready for auto paper')
                  : pattern?.verdict === 'PAPER'
                    ? (ar ? 'PAPER — بموافقتك فقط' : 'PAPER — manual approval only')
                    : (ar ? 'آخر اقتراح على الشارت' : 'Latest chart suggestion')}
              </p>
            </div>
          ) : (
            <p className="mt-2 text-[9px] leading-4 text-slate-400">
              {ar ? 'مفيش إشارة حية الآن. شغّل البوت واعمل مسح.' : 'No live signal right now. Turn the bot on and scan.'}
            </p>
          )}

          <div className="mt-2 flex gap-1.5">
            {mode === 'off' ? (
              <button
                type="button"
                data-botcard-enable="true"
                onClick={() => setBotMode('manual')}
                className="min-h-8 flex-1 rounded-lg border border-emerald-400/60 bg-emerald-500/15 px-2 text-[10px] font-bold text-emerald-200"
              >
                {ar ? 'تشغيل يدوي' : 'Enable manual'}
              </button>
            ) : (
              <button
                type="button"
                data-botcard-disable="true"
                onClick={() => setBotMode('off')}
                className="min-h-8 flex-1 rounded-lg border border-rose-400/50 bg-rose-500/10 px-2 text-[10px] font-bold text-rose-300"
              >
                {ar ? 'إيقاف' : 'Stop'}
              </button>
            )}
            <button
              type="button"
              data-botcard-open="true"
              onClick={onOpenFactory}
              className="min-h-8 flex-1 rounded-lg border border-gold/50 bg-gold/10 px-2 text-[10px] font-bold text-gold"
            >
              {ar ? 'فتح اللوحة' : 'Open panel'}
            </button>
          </div>

          {batchInfo && (
            <p className="mt-1.5 text-[8px] text-slate-400" data-bot-batch="true" translate="no">
              ⚡ {ar ? 'دفعات' : 'batches'}: {batchInfo.done} · {batchInfo.meanR.toFixed(2)}R · {batchInfo.verdict}
            </p>
          )}
        </>
      )}
    </section>
  );
}
