'use client';

import { useEffect } from 'react';
import type { Bar } from './gann';
import { isBinanceLiveSymbol } from './data';

const INTERVAL: Record<string, string> = {
  '1m': '1m', '5m': '5m', '15m': '15m', '30m': '30m',
  '1h': '1h', '4h': '4h', '1D': '1d', '1W': '1w',
};

interface LiveBar extends Bar { ts: number }

function chartTime(bar: Bar, frame: string) {
  if (frame === '1D' || frame === '1W') return bar.t;
  return bar.ts;
}

export function useBinanceLive(symbolCode: string, frame: string, apply: (bar: LiveBar) => void) {
  useEffect(() => {
    if (typeof window === 'undefined' || (window as unknown as { GHANNAMO_LIVE?: boolean }).GHANNAMO_LIVE === false) return;
    const interval = INTERVAL[frame];
    const market = symbolCode.toLowerCase();
    // Gold/silver/indices are static indicative fixtures — never open a Binance socket for them.
    if (!interval || !market || !isBinanceLiveSymbol(symbolCode)) return;

    const urls = [
      `wss://stream.binance.com:9443/ws/${market}@kline_${interval}`,
      `wss://data-stream.binance.vision/ws/${market}@kline_${interval}`,
    ];
    const sockets: WebSocket[] = [];
    let disposed = false;
    // Throttle live ticks: Binance pushes many per second; the whole terminal
    // (chart + audits) cannot re-render at that rate on mobile. 1/s with a
    // trailing flush keeps price fresh; a new candle always applies at once.
    let lastTs = 0;
    let lastAt = 0;
    let pending: LiveBar | null = null;
    let flushTimer: number | null = null;
    const emit = (bar: LiveBar) => { lastTs = bar.ts; lastAt = Date.now(); apply(bar); };

    const connect = (index: number) => {
      if (disposed || index >= urls.length) return;
      const socket = new WebSocket(urls[index]);
      sockets.push(socket);
      let opened = false;
      socket.onopen = () => { opened = true; };
      socket.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data as string);
          const k = payload.k;
          if (!k || !k.t) return;
          const bar: LiveBar = {
            t: new Date(k.t).toISOString().slice(0, 10),
            ts: Math.floor(k.t / 1000),
            o: Number(k.o), h: Number(k.h), l: Number(k.l), c: Number(k.c), v: Number(k.v),
          };
          const nowMs = Date.now();
          if (bar.ts !== lastTs || nowMs - lastAt >= 1000) {
            if (flushTimer != null) { window.clearTimeout(flushTimer); flushTimer = null; pending = null; }
            emit(bar);
          } else {
            pending = bar;
            if (flushTimer == null) {
              flushTimer = window.setTimeout(() => {
                flushTimer = null;
                if (pending && !disposed) { const next = pending; pending = null; emit(next); }
              }, Math.max(50, 1000 - (nowMs - lastAt)));
            }
          }
        } catch {
          return;
        }
      };
      socket.onerror = () => {
        if (!opened && !disposed) {
          try { socket.close(); } catch { /* ignore */ }
          connect(index + 1);
        }
      };
    };
    connect(0);

    return () => {
      disposed = true;
      if (flushTimer != null) window.clearTimeout(flushTimer);
      for (const socket of sockets) {
        try { socket.close(); } catch { /* ignore */ }
      }
    };
  }, [symbolCode, frame, apply]);
}

export function mergeLiveBar(bars: Bar[], incoming: LiveBar, frame: string): Bar[] {
  if (!bars.length) return bars;
  const key = (b: Bar) => chartTime(b, frame);
  const incomingKey = chartTime(incoming, frame);
  const lastIndex = bars.length - 1;
  if (key(bars[lastIndex]) === incomingKey) {
    const next = bars.slice();
    next[lastIndex] = { ...incoming };
    return next;
  }
  if (incomingKey > key(bars[lastIndex])) return [...bars, { ...incoming }];
  return bars;
}
