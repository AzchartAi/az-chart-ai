'use client';

import { useMemo, useState } from 'react';
import { ALL_TIMEFRAMES, type MarketMeta } from '@/lib/data';

const FRAMES = [...ALL_TIMEFRAMES];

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
  if (symbol === 'xrp' || symbol === 'ada' || symbol === 'avax') return { from: '#E0E7FF', to: '#8B5CF6', glow: 'rgba(139,92,246,.45)' };
  return { from: '#FFF7D6', to: '#D97706', glow: 'rgba(232,200,126,.45)' };
}

/** Circular-only mobile dial: coin logo in the centre + all timeframes around the outer ring. */
export default function WheelPicker({ symbol, frame, meta, onSymbol, onFrame }: Props) {
  const symbols = useMemo(
    () => Array.from(new Set<string>([...Object.keys(meta), symbol])).filter(Boolean),
    [meta, symbol],
  );
  const [coinOpen, setCoinOpen] = useState(false);

  const tone = coinTone(symbol);
  const index = Math.max(0, symbols.indexOf(symbol));
  const previous = symbols[(index - 1 + symbols.length) % symbols.length] || symbol;
  const next = symbols[(index + 1) % symbols.length] || symbol;

  const selectSymbol = (value: string) => {
    bump();
    onSymbol(value);
    setCoinOpen(false);
  };

  const selectFrame = (value: string) => {
    bump();
    onFrame(value);
  };

  const frameAngle = (position: number) => (position / FRAMES.length) * Math.PI * 2 - Math.PI / 2;
  const frameRadius = 70;

  return (
    <div
      className="wheel-picker four-d-card md:hidden"
      data-wheel-picker="true"
      data-orbit-mode="coin-and-frames"
      data-coin-symbol={symbol}
      data-orbit-frame={frame}
      dir="ltr"
    >
      <div className="rotary-dial" data-rotary-dial="true" data-radar-pulse="true" data-orbit-rail="true">
        <span className="radar-pulse radar-pulse-1" aria-hidden="true" />
        <span className="radar-pulse radar-pulse-2" aria-hidden="true" />

        {FRAMES.map((item, position) => {
          const angle = frameAngle(position);
          const selected = item === frame;
          return (
            <button
              key={item}
              type="button"
              data-orbit-chip="true"
              data-orbit-frame={item}
              data-selected={selected ? 'true' : 'false'}
              className={`frame-orbit-chip ${selected ? 'frame-orbit-chip-active' : ''}`}
              style={{
                left: `calc(50% + ${Math.cos(angle) * frameRadius}px)`,
                top: `calc(50% + ${Math.sin(angle) * frameRadius}px)`,
              }}
              onClick={() => selectFrame(item)}
              translate="no"
              aria-label={`Frame ${item.toUpperCase()}`}
            >
              {item.toUpperCase()}
            </button>
          );
        })}

        <button
          type="button"
          className="coin-core"
          data-market-dial="true"
          data-coin-open={coinOpen ? 'true' : 'false'}
          onClick={() => { bump(); setCoinOpen((value) => !value); }}
          translate="no"
          aria-label={`Currency ${symbol.toUpperCase()}, open currency selector`}
          style={{
            background: `radial-gradient(circle at 34% 28%, ${tone.from}, ${tone.to} 62%, #6b3b05 100%)`,
            boxShadow: `0 0 26px ${tone.glow}, inset 0 1px 0 rgba(255,255,255,.65)`,
          }}
        >
          <span className="coin-glyph" translate="no">{coinGlyph(symbol)}</span>
          <b>{symbol.toUpperCase()}</b>
          <small>{frame.toUpperCase()}</small>
        </button>

        {coinOpen && (
          <div className="currency-selector" data-currency-selector="true" dir="ltr">
            <button type="button" data-currency-step="up" onClick={() => selectSymbol(previous)} aria-label="Previous currency">▲</button>
            <button type="button" data-currency-choice={previous} onClick={() => selectSymbol(previous)} translate="no">{previous.toUpperCase()}</button>
            <button type="button" data-currency-choice={symbol} data-selected="true" onClick={() => setCoinOpen(false)} translate="no">{symbol.toUpperCase()}</button>
            <button type="button" data-currency-choice={next} onClick={() => selectSymbol(next)} translate="no">{next.toUpperCase()}</button>
            <button type="button" data-currency-step="down" onClick={() => selectSymbol(next)} aria-label="Next currency">▼</button>
          </div>
        )}
      </div>
    </div>
  );
}
