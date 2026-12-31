'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import type { MarketMeta } from '@/lib/data';
import { WHEEL_FRAMES } from '@/lib/timeframes';

const FRAMES = [...WHEEL_FRAMES];
const STEP = 360 / FRAMES.length;
const RADIUS = 48;

interface Props {
  symbol: string;
  frame: string;
  meta: Record<string, MarketMeta>;
  onSymbol: (symbol: string) => void;
  onFrame: (frame: string) => void;
}

const bump = () => {
  try {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(8);
  } catch { /* haptics are optional */ }
};

const COIN_GLYPHS: Record<string, string> = {
  btc: '₿', eth: 'Ξ', sol: '◎', bnb: '◆', xrp: '✕', ada: '₳', avax: '▲',
  link: '⬡', dot: '●', gold: 'Au', silver: 'Ag', us500: 'S', nas100: 'N',
  eurusd: '€', gbpusd: '£', usdjpy: '¥', aapl: 'A', nvda: 'N', tsla: 'T',
};

function coinGlyph(symbol: string): string {
  return COIN_GLYPHS[symbol] || symbol.slice(0, 1).toUpperCase();
}

function coinTone(symbol: string): { from: string; to: string; glow: string } {
  if (symbol === 'btc' || symbol === 'gold') return { from: '#FFF3C4', to: '#F59E0B', glow: 'rgba(245,158,11,.55)' };
  if (symbol === 'eth' || symbol === 'link' || symbol === 'dot') return { from: '#DBEAFE', to: '#4F8CF7', glow: 'rgba(79,140,247,.5)' };
  if (symbol === 'sol' || symbol === 'nvda') return { from: '#D9F99D', to: '#22C55E', glow: 'rgba(34,197,94,.45)' };
  if (symbol === 'xrp' || symbol === 'ada' || symbol === 'avax') return { from: '#DDE3FF', to: '#8B5CF6', glow: 'rgba(139,92,180,.45)' };
  return { from: '#FFF7D6', to: '#F59E0B', glow: 'rgba(245,192,66,.16)' };
}

const normIndex = (value: number) => ((Math.round(value) % FRAMES.length) + FRAMES.length) % FRAMES.length;
const pointerAngle = (clientX: number, clientY: number, cx: number, cy: number) =>
  (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
const shortestDelta = (delta: number) => {
  let d = delta;
  while (d > 180) d -= 360;
  while (d < -180) d += 360;
  return d;
};

/**
 * Rotary timeframe dial (mobile, fixed on the left edge).
 * Drag in a circle like clock hands - the ring rotates and snaps so the
 * chosen frame lands at the top, directly above the coin in the centre,
 * lit by a beam to the coin core. A plain tap on a chip rotates it there too.
 */
export default function WheelPicker({ symbol, frame, meta, onSymbol, onFrame }: Props) {
  const symbols = useMemo(
    () => Array.from(new Set<string>([...Object.keys(meta), symbol])).filter(Boolean),
    [meta, symbol],
  );
  const [coinOpen, setCoinOpen] = useState(false);
  const [favorites, setFavorites] = useState<string[]>(() => {
    try { const raw = window.localStorage.getItem('az-fav-coins-v1'); const parsed = raw ? JSON.parse(raw) : []; return Array.isArray(parsed) ? parsed.filter((s) => typeof s === 'string') : []; } catch { return []; }
  });
  const orderedSymbols = useMemo(() => {
    const favs = favorites.filter((s) => symbols.includes(s));
    const rest = symbols.filter((s) => !favs.includes(s));
    return [...favs, ...rest];
  }, [symbols, favorites]);
  const toggleFavorite = useCallback((sym: string) => {
    bump();
    setFavorites((prev) => {
      const nextSet = prev.includes(sym) ? prev.filter((s) => s !== sym) : [...prev, sym];
      try { window.localStorage.setItem('az-fav-coins-v1', JSON.stringify(nextSet)); } catch { /* optional */ }
      return nextSet;
    });
  }, []);
  const [coinShift, setCoinShift] = useState(0);
  const coinDragRef = useRef<{ startY: number; moved: boolean } | null>(null);
  const dialRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{ lastAngle: number; rotation: number; moved: boolean; chipIndex: number | null } | null>(null);
  const suppressClickRef = useRef(false);
  const [dragging, setDragging] = useState(false);

  const frameIndex = Math.max(0, FRAMES.indexOf(frame as never));
  const [rotation, setRotation] = useState(() => -frameIndex * STEP);
  const rotationRef = useRef(rotation);
  rotationRef.current = rotation;

  const rotateToIndex = useCallback((index: number) => {
    const current = normIndex(-rotationRef.current / STEP);
    let diff = index - current;
    if (diff > FRAMES.length / 2) diff -= FRAMES.length;
    if (diff < -FRAMES.length / 2) diff += FRAMES.length;
    const next = rotationRef.current - diff * STEP;
    rotationRef.current = next;
    setRotation(next);
  }, []);

  useEffect(() => {
    if (dragRef.current) return;
    rotateToIndex(frameIndex);
  }, [frame, frameIndex, rotateToIndex]);

  const tone = coinTone(symbol);
  const index = Math.max(0, orderedSymbols.indexOf(symbol));
  const len = Math.max(1, orderedSymbols.length);
  const at = (offset: number) => orderedSymbols[((index + offset) % len + len) % len] || symbol;
  const previous = at(-1);
  const next = at(1);
  const previous2 = at(-2);
  const next2 = at(2);

  const selectSymbol = (value: string) => {
    bump();
    onSymbol(value);
    setCoinOpen(false);
    setCoinShift(0);
  };

  // Vertical coin drag: drag up = next coin rises from below, drag down =
  // previous coin descends from above. Neighbours peek only while choosing.
  const onCoinDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    coinDragRef.current = { startY: event.clientY, moved: false };
    try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* jsdom */ }
  };
  const onCoinMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = coinDragRef.current;
    if (!drag) return;
    const dy = Math.max(-112, Math.min(112, event.clientY - drag.startY));
    if (Math.abs(dy) > 10) drag.moved = true;
    if (drag.moved) {
      setCoinOpen(false);
      setCoinShift(dy);
    }
  };
  const onCoinUp = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = coinDragRef.current;
    coinDragRef.current = null;
    try {
      if (event.currentTarget.hasPointerCapture?.(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    } catch { /* jsdom */ }
    if (!drag?.moved) return; // plain tap: handled by onClick below
    suppressClickRef.current = true;
    window.setTimeout(() => { suppressClickRef.current = false; }, 350);
    const dy = Math.max(-112, Math.min(112, event.clientY - drag.startY));
    setCoinShift(0);
    if (Math.abs(dy) >= 28) {
      const steps = Math.max(1, Math.min(2, Math.round(Math.abs(dy) / 56)));
      const target = dy < 0 ? at(steps) : at(-steps);
      selectSymbol(target);
    }
  };

  const selectFrameAt = (position: number) => {
    if (suppressClickRef.current || dragRef.current?.moved) return;
    bump();
    rotateToIndex(position);
    onFrame(FRAMES[position]);
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest('.coin-core, .coin-peek, [data-coin-fav]')) return;
    const rect = dialRef.current?.getBoundingClientRect();
    if (!rect) return;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const chipEl = (event.target as HTMLElement).closest('[data-orbit-chip="true"]');
    const chipFrame = chipEl?.getAttribute('data-orbit-frame');
    dragRef.current = {
      lastAngle: pointerAngle(event.clientX, event.clientY, cx, cy),
      rotation: rotationRef.current,
      moved: false,
      chipIndex: chipFrame ? FRAMES.indexOf(chipFrame as never) : null,
    };
    try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* jsdom */ }
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const rect = dialRef.current?.getBoundingClientRect();
    if (!drag || !rect) return;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const angle = pointerAngle(event.clientX, event.clientY, cx, cy);
    const delta = shortestDelta(angle - drag.lastAngle);
    drag.lastAngle = angle;
    if (Math.abs(delta) > 0.5) drag.moved = true;
    const before = normIndex(-drag.rotation / STEP);
    drag.rotation += delta;
    rotationRef.current = drag.rotation;
    setRotation(drag.rotation);
    setDragging(true);
    const after = normIndex(-drag.rotation / STEP);
    if (after !== before) bump();
  };

  const finishDrag = () => {
    const drag = dragRef.current;
    if (!drag) return;
    const snappedIndex = normIndex(-drag.rotation / STEP);
    const snapped = -snappedIndex * STEP;
    // Choose the equivalent snapped angle closest to the dragged rotation.
    let target = snapped;
    while (target - drag.rotation > 180) target -= 360;
    while (target - drag.rotation < -180) target += 360;
    const wasMoved = drag.moved;
    const chipIndex = drag.chipIndex;
    dragRef.current = null;
    setDragging(false);
    if (wasMoved) {
      rotationRef.current = target;
      setRotation(target);
      suppressClickRef.current = true;
      window.setTimeout(() => { suppressClickRef.current = false; }, 350);
      bump();
      onFrame(FRAMES[snappedIndex]);
    } else if (chipIndex != null && chipIndex >= 0) {
      // Pointer capture retargets the click to the dial, so a plain tap on a
      // chip is honoured here on pointer-up instead of via onClick.
      bump();
      rotateToIndex(chipIndex);
      onFrame(FRAMES[chipIndex]);
    }
  };

  return (
    <div className="wheel-picker four-d-card md:hidden" data-wheel-picker="true" data-orbit-mode="rotary" data-coin-symbol={symbol} data-orbit-frame={frame} dir="ltr">
      <div
        ref={dialRef}
        className={`rotary-dial${dragging ? ' wheel-dragging' : ''}`}
        data-rotary-dial="true"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={() => { dragRef.current = null; setDragging(false); }}
      >
        <span className="wheel-beam" aria-hidden="true" />
        {FRAMES.map((item, position) => {
          const angle = ((position * STEP - 90 + rotation) * Math.PI) / 180;
          const selected = item === frame;
          return (
            <button
              key={item}
              type="button"
              data-orbit-chip="true"
              data-orbit-frame={item}
              data-selected={selected ? 'true' : 'false'}
              className={`frame-orbit-chip${selected ? ' frame-orbit-chip-active' : ''}`}
              style={{
                left: `calc(50% + ${Math.cos(angle) * RADIUS}px)`,
                top: `calc(50% + ${Math.sin(angle) * RADIUS}px)`,
              }}
              onClick={() => selectFrameAt(position)}
              translate="no"
              aria-label={`Frame ${item.toUpperCase()}`}
            >
              {item === '1m' ? '1m' : item.toUpperCase()}
            </button>
          );
        })}

        <div className={`coin-slot${coinShift !== 0 ? ' coin-dragging' : ''}`} data-coin-slot="true">
          {(coinOpen || coinShift !== 0) && (
            <>
              <button
                type="button"
                className="coin-peek coin-peek-prev2"
                data-coin-peek="prev2"
                data-currency-choice={previous2}
                onClick={() => selectSymbol(previous2)}
                translate="no"
                aria-label={`Currency two steps back ${previous2.toUpperCase()}`}
                style={{ transform: `translate(-50%, ${coinShift}px)`, opacity: coinOpen ? 0.55 : Math.min(0.85, Math.abs(coinShift) / 56) }}
              >
                {previous2.toUpperCase()}
              </button>
              <button
                type="button"
                className="coin-peek coin-peek-prev"
                data-coin-peek="prev"
                data-currency-choice={previous}
                onClick={() => selectSymbol(previous)}
                translate="no"
                aria-label={`Previous currency ${previous.toUpperCase()}`}
                style={{ transform: `translate(-50%, ${coinShift}px)`, opacity: coinOpen ? 1 : Math.min(1, Math.abs(coinShift) / 28) }}
              >
                {previous.toUpperCase()}
              </button>
            </>
          )}
          <button
            type="button"
            className="coin-core"
            data-market-dial="true"
            data-coin-open={coinOpen ? 'true' : 'false'}
            onPointerDown={onCoinDown}
            onPointerMove={onCoinMove}
            onPointerUp={onCoinUp}
            onPointerCancel={() => { coinDragRef.current = null; setCoinShift(0); }}
            onClick={() => { if (suppressClickRef.current) return; bump(); setCoinOpen((value) => !value); }}
            translate="no"
            aria-label={`Currency ${symbol.toUpperCase()}, drag up or down to change currency`}
            style={{
              background: `radial-gradient(circle at 34% 28%, ${tone.from}, ${tone.to} 62%, #6b3b05 100%)`,
              boxShadow: `0 0 26px ${tone.glow}, inset 0 1px 0 rgba(255,255,255,.65)`,
              transform: coinShift !== 0 ? `translateY(${coinShift * 0.25}px)` : undefined,
            }}
          >
            <span className="coin-glyph" translate="no">{coinGlyph(symbol)}</span>
            <b>{symbol.toUpperCase()}</b>
            <small data-selected-frame="true">{frame.toUpperCase()}</small>
          </button>
          {(coinOpen || coinShift !== 0) && (
            <>
              <button
                type="button"
                className="coin-peek coin-peek-next"
                data-coin-peek="next"
                data-currency-choice={next}
                onClick={() => selectSymbol(next)}
                translate="no"
                aria-label={`Next currency ${next.toUpperCase()}`}
                style={{ transform: `translate(-50%, ${coinShift}px)`, opacity: coinOpen ? 1 : Math.min(1, Math.abs(coinShift) / 28) }}
              >
                {next.toUpperCase()}
              </button>
              <button
                type="button"
                className="coin-peek coin-peek-next2"
                data-coin-peek="next2"
                data-currency-choice={next2}
                onClick={() => selectSymbol(next2)}
                translate="no"
                aria-label={`Currency two steps ahead ${next2.toUpperCase()}`}
                style={{ transform: `translate(-50%, ${coinShift}px)`, opacity: coinOpen ? 0.55 : Math.min(0.85, Math.abs(coinShift) / 56) }}
              >
                {next2.toUpperCase()}
              </button>
              <button
                type="button"
                data-coin-fav="toggle"
                aria-pressed={favorites.includes(symbol)}
                aria-label={favorites.includes(symbol) ? 'Remove from favorites' : 'Add to favorites'}
                onClick={(event) => { event.stopPropagation(); toggleFavorite(symbol); }}
                className="absolute -right-2 -top-2 z-[9] flex h-6 w-6 items-center justify-center rounded-full border border-gold/60 bg-panel text-[11px] text-gold"
              >
                {favorites.includes(symbol) ? '★' : '☆'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
