'use client';

import { useEffect, useMemo, useRef } from 'react';
import type { MarketMeta } from '@/lib/data';

const FRAMES = ['1m', '5m', '15m', '30m', '1h', '4h', '1D', '1W'] as const;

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

function Drum<T extends string>({
  values, value, onChange, label, wide,
}: { values: T[]; value: T; onChange: (value: T) => void; label: string; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const lockRef = useRef(false);
  const height = 36;

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const index = Math.max(0, values.indexOf(value));
    lockRef.current = true;
    node.scrollTop = index * height;
    window.setTimeout(() => { lockRef.current = false; }, 80);
  }, [value, values]);

  const settle = () => {
    const node = ref.current;
    if (!node || lockRef.current) return;
    const index = Math.max(0, Math.min(values.length - 1, Math.round(node.scrollTop / height)));
    const next = values[index];
    if (next && next !== value) { bump(); onChange(next); }
  };

  return (
    <div className="wheel-column" data-wheel={label}>
      <span className="wheel-label" translate="no">{label}</span>
      <div
        ref={ref}
        className={`wheel-drum no-scrollbar ${wide ? 'wheel-drum-wide' : ''}`}
        onScroll={settle}
        onTouchEnd={settle}
        role="listbox"
        aria-label={label}
      >
        <div className="wheel-spacer" />
        {values.map((item) => (
          <button
            key={item}
            type="button"
            role="option"
            aria-selected={item === value}
            data-wheel-value={item}
            onClick={() => { bump(); onChange(item); }}
            className={`wheel-item ${item === value ? 'wheel-item-active' : ''}`}
            translate="no"
          >
            {item.toUpperCase()}
          </button>
        ))}
        <div className="wheel-spacer" />
      </div>
    </div>
  );
}

/** One-thumb mobile drum picker for symbol + timeframe switching. */
export default function WheelPicker({ symbol, frame, meta, onSymbol, onFrame }: Props) {
  const symbols = useMemo(
    () => Array.from(new Set<string>([...Object.keys(meta), symbol])).filter(Boolean),
    [meta, symbol],
  );
  const frames = [...FRAMES];
  const cycleSymbol = () => {
    const index = symbols.indexOf(symbol);
    bump();
    onSymbol(symbols[(index + 1) % symbols.length] || symbol);
  };
  const cycleFrame = () => {
    const index = frames.indexOf(frame as typeof FRAMES[number]);
    bump();
    onFrame(frames[(index + 1) % frames.length] || frame);
  };
  return (
    <div className="wheel-picker four-d-card md:hidden" data-wheel-picker="true" dir="ltr">
      <div className="rotary-dial" data-rotary-dial="true" data-radar-pulse="true">
        <span className="radar-pulse radar-pulse-1" aria-hidden="true" />
        <span className="radar-pulse radar-pulse-2" aria-hidden="true" />
        <button type="button" className="rotary-ring rotary-outer" onClick={cycleSymbol} translate="no" aria-label="Cycle symbol">
          <span>{symbol.toUpperCase()}</span>
        </button>
        <button type="button" className="rotary-ring rotary-inner" onClick={cycleFrame} translate="no" aria-label="Cycle timeframe">
          <span>{frame.toUpperCase()}</span>
        </button>
      </div>
      <Drum values={symbols} value={symbol} onChange={onSymbol} label="SYMBOL" wide />
      <span className="wheel-divider" />
      <Drum values={[...FRAMES]} value={frame as typeof FRAMES[number]} onChange={(value) => onFrame(value)} label="FRAME" />
    </div>
  );
}
