'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { MarketMeta } from '@/lib/data';

type Tab = 'chart' | 'strategies' | 'watchlists' | 'analysis';
type Translator = (key: string) => string;
type WatchPosition = { x: number; y: number };

interface Props {
  active: Tab;
  onNavigate: (tab: Tab) => void;
  symbol: string;
  meta: Record<string, MarketMeta>;
  watchlistOpen: boolean;
  onToggleWatchlist: () => void;
  onSelectSymbol: (symbol: string) => void;
  islamicMode?: boolean;
  t: Translator;
}

const TABS: { id: Tab; icon: string; key: string }[] = [
  { id: 'chart', icon: '▥', key: 'nav.chart' },
  { id: 'strategies', icon: '⚙', key: 'nav.strategies' },
  { id: 'watchlists', icon: '★', key: 'nav.watchlists' },
  { id: 'analysis', icon: '✦', key: 'nav.analysis' },
];

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export default function BottomNav({
  active, onNavigate, symbol, meta, watchlistOpen, onToggleWatchlist, onSelectSymbol, islamicMode = false, t,
}: Props) {
  const cardRef = useRef<HTMLDivElement>(null);
  const positionRef = useRef<WatchPosition | null>(null);
  const dragRef = useRef<{ pointer: number; dx: number; dy: number; startX: number; startY: number } | null>(null);
  const [position, setPosition] = useState<WatchPosition | null>(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem('az-watchlist-pos-v1');
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<WatchPosition>;
      if (!Number.isFinite(parsed.x) || !Number.isFinite(parsed.y)) return;
      const next = { x: Number(parsed.x), y: Number(parsed.y) };
      positionRef.current = next;
      setPosition(next);
    } catch { /* keep the default docked position */ }
  }, []);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    if ((event.target as HTMLElement).closest('button, a, [data-no-drag]')) return;
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    dragRef.current = {
      pointer: event.pointerId,
      dx: event.clientX - rect.left,
      dy: event.clientY - rect.top,
      startX: event.clientX,
      startY: event.clientY,
    };
    setDragging(true);
    try { card.setPointerCapture(event.pointerId); } catch { /* no capture support */ }
    event.preventDefault();
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const card = cardRef.current;
    if (!drag || drag.pointer !== event.pointerId || !card) return;
    const rect = card.getBoundingClientRect();
    const next: WatchPosition = {
      x: clamp(event.clientX - drag.dx, 8, Math.max(8, window.innerWidth - rect.width - 8)),
      y: clamp(event.clientY - drag.dy, 56, Math.max(56, window.innerHeight - rect.height - 64)),
    };
    positionRef.current = next;
    setPosition(next);
    card.style.setProperty('--tilt-x', `${clamp((event.clientY - drag.startY) / 14, -9, 9)}deg`);
    card.style.setProperty('--tilt-y', `${clamp((event.clientX - drag.startX) / 14, -9, 9)}deg`);
    event.preventDefault();
  };

  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointer !== event.pointerId) return;
    try { event.currentTarget.releasePointerCapture(event.pointerId); } catch { /* no capture support */ }
    dragRef.current = null;
    setDragging(false);
    const card = cardRef.current;
    card?.style.setProperty('--tilt-x', '0deg');
    card?.style.setProperty('--tilt-y', '0deg');
    if (positionRef.current) {
      try { window.localStorage.setItem('az-watchlist-pos-v1', JSON.stringify(positionRef.current)); } catch { /* storage optional */ }
    }
  };

  // Core 13 tradable/indicative markets stay in the quick watchlist; extended
  // forex/stock fixtures remain reachable from the chart search and market dial.
  const CORE_MARKETS = new Set(['btc', 'eth', 'sol', 'bnb', 'xrp', 'ada', 'avax', 'link', 'dot', 'gold', 'silver', 'us500', 'nas100']);
  const entries = Object.entries(meta).filter(([key]) =>
    CORE_MARKETS.has(key) && (!islamicMode || meta[key]?.tradableSpot !== false));

  const watchlistCard = watchlistOpen ? (
        <div
          ref={cardRef}
          className="fixed bottom-14 left-2 right-2 z-40 rounded-xl border border-line bg-[rgba(71,85,105,.45)] p-3 shadow-2xl backdrop-blur-[22px] four-d-card four-d-shimmer four-d-tilt watchlist-sheet watchlist-card md:left-auto md:right-4 md:top-16 md:bottom-20 md:w-[320px]"
          style={position ? { left: position.x, top: position.y, right: 'auto', bottom: 'auto' } : undefined}
          data-watchlist-card="true"
          data-watchlist-dragging={dragging ? 'true' : 'false'}
          data-watchlist-position={position ? `${Math.round(position.x)},${Math.round(position.y)}` : 'default'}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          dir="ltr"
        >
          <div className="mb-2 flex items-center justify-between text-[10px] text-slate-400">
            <span>{t('nav.watchlists')}</span>
            <button
              type="button"
              onClick={(event) => { event.stopPropagation(); onToggleWatchlist(); }}
              onPointerDown={(event) => event.stopPropagation()}
              data-watchlist-close="true"
              aria-label={t('common.close')}
              title={t('common.close')}
              className="watchlist-close flex min-h-8 min-w-8 items-center justify-center rounded-md text-gold"
              style={{ width: 32, height: 32, minWidth: 32, minHeight: 32 }}
            >
              ✕
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2" dir="ltr">
            {entries.map(([key, m]) => (
              <button
                key={key}
                data-watchlist-symbol={key}
                onClick={() => { onSelectSymbol(key); onToggleWatchlist(); }}
                onPointerDown={(event) => event.stopPropagation()}
                className={`min-h-9 rounded-lg border px-2 py-2 text-left ${key === symbol ? 'border-gold bg-gold/10' : 'border-line bg-card'}`}
              >
                <div className="text-[11px] font-bold text-slate-100">{m.code}</div>
                <div className="text-[9px] text-slate-500">{m.last.toLocaleString('en-US')}</div>
              </button>
            ))}
          </div>
        </div>
  ) : null;

  return (
    <>
      {watchlistCard && typeof document !== 'undefined'
        ? createPortal(watchlistCard, document.body)
        : watchlistCard}
      <nav className="fixed bottom-0 left-0 right-0 z-50 grid h-14 grid-cols-4 border-t border-line bg-panel/95 backdrop-blur" aria-label="bottom navigation">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onNavigate(tab.id)}
            aria-current={active === tab.id ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-0.5 text-[9px] ${active === tab.id ? 'text-gold' : 'text-slate-500'}`}
          >
            <span className="text-base leading-none">{tab.icon}</span>
            <span>{t(tab.key)}</span>
          </button>
        ))}
      </nav>
    </>
  );
}
