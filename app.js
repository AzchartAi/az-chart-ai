(function () {
  'use strict';

  const LWC = window.LightweightCharts;
  const $ = (id) => document.getElementById(id);

  // Ghannamo is crypto-only: BTC / ETH / SOL, sourced exclusively from Binance.
  const CRYPTO_ONLY = true;
  const BINANCE_DAILY = window.GC_BINANCE_DAILY || null;
  const BINANCE_META = window.GC_BINANCE_META || null;
  const PC = CRYPTO_ONLY && BINANCE_DAILY ? BINANCE_DAILY : (window.GC_PRICES || {});
  const PM = CRYPTO_ONLY && BINANCE_META ? BINANCE_META : (window.GC_META || {});
  const PL = window.GC_PLANETS || {};

  // Palette matched to the Gann Chart reference recording:
  // Sun yellow, Saturn sky-blue, Mars red, Venus purple, Jupiter orange.
  const COLORS = {
    Mercury: '#cbd5e1', Venus: '#a78bfa', Mars: '#ef5350', Sun: '#ffd166',
    Jupiter: '#f59e0b', Saturn: '#38bdf8', Moon: '#e2e8f0',
  };
  const PLANETS = ['Mercury', 'Venus', 'Mars', 'Sun', 'Jupiter', 'Saturn', 'Moon'];
  const AR = {
    Mercury: 'عطارد', Venus: 'الزهرة', Mars: 'المريخ', Sun: 'الشمس',
    Jupiter: 'المشتري', Saturn: 'زحل', Moon: 'القمر',
  };
  const TOOL_NAMES = {
    gpl: 'خطوط الكواكب', sq9: 'مربع التسعة', squaring: 'التربيع والزمن',
    smc: 'هيكل السوق', fan: 'مروحة غنامو', harmonic: 'الأنماط الهارمونية',
  };
  const FRAME_LABELS = {
    '1m': 'دقيقة', '5m': '5 دقائق', '15m': '15 دقيقة', '30m': '30 دقيقة',
    '1h': 'ساعة', '4h': '4 ساعات', '1D': 'يومي', '1W': 'أسبوعي',
  };
  const CFG_KEY = 'ghannamo-cfg-v1';
  const VIEW_KEY = 'ghannamo-view-v1';
  const DRAW_KEY = 'ghannamo-drawings-v1';
  const LIVE_ENABLED = window.GHANNAMO_LIVE !== false;
  const TV_SYMBOL = { btc: 'BINANCE:BTCUSDT', eth: 'BINANCE:ETHUSDT', sol: 'BINANCE:SOLUSDT' };
  const TV_INTERVAL = { '1m': '1', '5m': '5', '15m': '15', '30m': '30', '1h': '60', '4h': '240', '1D': 'D', '1W': 'W' };
  const BINANCE_STREAM_INTERVAL = { '1m': '1m', '5m': '5m', '15m': '15m', '30m': '30m', '1h': '1h', '4h': '4h', '1D': '1d', '1W': '1w' };
  const DRAW_NAMES = { trendline: 'خط اتجاه', horizontal: 'خط أفقي', vertical: 'خط رأسي', fib: 'فيبوناتشي' };
  const ASPECTS = [
    { name: 'Conjunction', short: 'Conj', deg: 0, color: '#f0b930' },
    { name: 'Sextile', short: 'Sex', deg: 60, color: '#6ea8fe' },
    { name: 'Square', short: 'Sq', deg: 90, color: '#f87171' },
    { name: 'Trine', short: 'Tri', deg: 120, color: '#34d399' },
    { name: 'Opposition', short: 'Opp', deg: 180, color: '#a78bfa' },
  ];
  // Named Gann templates seen in the reference recording. Fwd = +angle, Rev = -angle.
  const TEMPLATES = [
    { id: 'conj-fwd', label: 'Conj Fwd', aspects: ['Conjunction'], direction: 1, labelStyle: 'classic' },
    { id: 'square-fwd', label: 'Square Fwd', aspects: ['Square'], direction: 1, labelStyle: 'classic' },
    { id: 'square-rev', label: 'Square Rev', aspects: ['Square'], direction: -1, labelStyle: 'classic' },
    { id: 'trine-fwd', label: 'Trine Fwd', aspects: ['Trine'], direction: 1, labelStyle: 'classic' },
    { id: 'trine-rev', label: 'Trine Rev', aspects: ['Trine'], direction: -1, labelStyle: 'classic' },
    { id: 'r-lines', label: 'R: Lines', aspects: ['Conjunction', 'Square', 'Trine'], direction: 1, labelStyle: 'r' },
    { id: 'full-map', label: 'Full Map', aspects: ASPECTS.map((a) => a.name), direction: 1, labelStyle: 'classic' },
  ];
  const CFG_DEFAULT = {
    gpl: {
      planets: PLANETS.slice(), width: 1.5, labels: true, confluence: true,
      showPlanets: true, reference: 'Sun', orb: 3,
      aspects: ASPECTS.map((a) => a.name),
      template: 'full-map', direction: 1, labelStyle: 'classic',
      projectYears: 1, multiplier: 1, mirror: false,
      retrogrades: true, moonPhases: true,
    },
    sq9: { step: 90, levels: 4, timeSquares: true },
    squaring: { lookback: 260, stations: true, trend: true },
    smc: { swing: 3, bosLookback: 140, showOB: true, showFVG: true, maxFVG: 4 },
    fan: { angles: ['1×1', '2×1', '1×2', '1×4', '1×8'], width: 1 },
    harmonic: { patterns: ['Gartley', 'Butterfly', 'Cypher'], tolerance: 5, showPRZ: true },
  };
  const SCHEMA = {
    gpl: [
      { k: 'showPlanets', t: 'check', label: 'خطوط أطوال الكواكب' },
      { k: 'planets', t: 'checks', label: 'الكواكب المعروضة', opts: PLANETS.map((p) => [p, AR[p]]) },
      { k: 'aspects', t: 'checks', label: 'الأسبكتات المرسومة', opts: ASPECTS.map((a) => [a.name, a.short]) },
      { k: 'reference', t: 'select', label: 'مرجع الأسبكتات', opts: ['Sun', 'Jupiter'] },
      { k: 'orb', t: 'range', label: 'تسامح الأسبكت (°)', min: 0.5, max: 8, step: 0.5 },
      { k: 'direction', t: 'select', label: 'اتجاه الأسبكت', opts: [[1, 'Fwd +'], [-1, 'Rev −']] },
      { k: 'labelStyle', t: 'select', label: 'نمط التسمية', opts: [['classic', 'كلاسيكي'], ['r', 'R: Lines']] },
      { k: 'multiplier', t: 'select', label: 'مضاعف الزاوية (Yeksel)', opts: [1, 2, 3] },
      { k: 'mirror', t: 'check', label: 'مرآة الزوايا (360 − الزاوية)' },
      { k: 'projectYears', t: 'range', label: 'امتداد المستقبل (سنوات)', min: 0, max: 2, step: 1 },
      { k: 'retrogrades', t: 'check', label: 'إظهار التراجع ℞' },
      { k: 'moonPhases', t: 'check', label: 'إظهار أطوار القمر' },
      { k: 'width', t: 'range', label: 'سماكة الخطوط', min: 0.5, max: 3, step: 0.5 },
      { k: 'labels', t: 'check', label: 'تسميات نهاية الخط' },
      { k: 'confluence', t: 'check', label: 'نقاط الالتقاء (Confluence)' },
    ],
    sq9: [
      { k: 'step', t: 'select', label: 'زاوية الخطوة', opts: [15, 30, 45, 90, 180] },
      { k: 'levels', t: 'range', label: 'عدد المستويات', min: 3, max: 16, step: 1 },
      { k: 'timeSquares', t: 'check', label: 'مربعات الزمن (T+) على المحور الأفقي' },
    ],
    squaring: [
      { k: 'lookback', t: 'range', label: 'نافذة البحث (شمعة)', min: 60, max: 520, step: 20 },
      { k: 'stations', t: 'check', label: 'خطوط المحطات (SD / SR)' },
      { k: 'trend', t: 'check', label: 'خط ميل الزمن من المحور' },
    ],
    smc: [
      { k: 'swing', t: 'range', label: 'عرض السوينج (شمعة)', min: 2, max: 8, step: 1 },
      { k: 'bosLookback', t: 'range', label: 'مدى بحث BOS', min: 40, max: 260, step: 20 },
      { k: 'showOB', t: 'check', label: 'إظهار مناطق Order Block' },
      { k: 'showFVG', t: 'check', label: 'إظهار فجوات القيمة العادلة' },
      { k: 'maxFVG', t: 'range', label: 'أقصى عدد FVG', min: 1, max: 10, step: 1 },
    ],
    fan: [
      { k: 'angles', t: 'checks', label: 'الزوايا المرسومة', opts: [['1×1', '1×1 (45°)'], ['2×1', '2×1'], ['1×2', '1×2'], ['1×4', '1×4'], ['1×8', '1×8'], ['4×1', '4×1'], ['8×1', '8×1']] },
      { k: 'width', t: 'range', label: 'سماكة الخطوط', min: 0.5, max: 3, step: 0.5 },
    ],
    harmonic: [
      { k: 'patterns', t: 'checks', label: 'الأنماط المسموحة', opts: [['Gartley', 'Gartley'], ['Butterfly', 'Butterfly'], ['Bat', 'Bat'], ['Cypher', 'Cypher']] },
      { k: 'tolerance', t: 'range', label: 'نسبة الخطأ المسموحة %', min: 0, max: 20, step: 1 },
      { k: 'showPRZ', t: 'check', label: 'إظهار منطقة الانعكاس PRZ' },
    ],
  };

  const state = {
    key: 'btc', frame: '1D', mode: 'geo', unit: 100, autoUnit: true, aiActive: false,
    viewMode: 'ghannamo', drawTool: 'cursor', drawings: {}, draft: null,
    widget: null, widgetSig: '', ws: null, liveStatus: 'offline', hashSync: false,
    tools: { gpl: false, sq9: false, squaring: false, smc: false, fan: false, harmonic: false },
    cfg: loadCfg(), settingsTool: null,
    anchor: null, bars: [], source: 'محلي',
    analysis: { atr: 0, piv: [], stations: [], smc: { dir: 'range', fvg: [] }, harmonic: null },
    priceLines: [], linesDirty: true,
    cache: {}, loadToken: 0,
    chart: null, candle: null, volume: null, canvas: null, ctx: null, w: 0, h: 0,
    dailyDates: Object.keys(PL).sort(),
  };

  state.drawings = loadDrawings();
  {
    const hp = hashParams();
    const m = hp.get('mode');
    if (['ghannamo', 'tv-widget', 'tv-pro'].includes(m)) state.viewMode = m;
    const s = hp.get('symbol');
    if (s && PC[s]) state.key = s;
    const f = hp.get('frame');
    if (f && FRAME_LABELS[f]) state.frame = f;
    try { const v = localStorage.getItem(VIEW_KEY); if (v && !m) state.viewMode = v; } catch (e) { /* ignore */ }
  }

  function loadCfg() {
    try {
      const saved = JSON.parse(localStorage.getItem(CFG_KEY) || '{}');
      const out = {};
      for (const tool of Object.keys(CFG_DEFAULT)) out[tool] = Object.assign({}, CFG_DEFAULT[tool], saved[tool] || {});
      return out;
    } catch (e) { return JSON.parse(JSON.stringify(CFG_DEFAULT)); }
  }
  function saveCfg() {
    try { localStorage.setItem(CFG_KEY, JSON.stringify(state.cfg)); } catch (e) { /* private mode */ }
  }
  function currentDrawKey() { return `${state.key}|${state.frame}`; }
  function loadDrawings() {
    try { return JSON.parse(localStorage.getItem(DRAW_KEY) || '{}'); } catch (e) { return {}; }
  }
  function saveDrawings() {
    try { localStorage.setItem(DRAW_KEY, JSON.stringify(state.drawings)); } catch (e) { /* private mode */ }
  }
  function currentDrawings() {
    const k = currentDrawKey();
    if (!state.drawings[k]) state.drawings[k] = [];
    return state.drawings[k];
  }
  function hashParams() {
    try { return new URLSearchParams((location.hash || '').replace(/^#/, '')); }
    catch (e) { return new URLSearchParams(); }
  }
  function syncHash() {
    if (state.hashSync) return;
    try {
      const p = hashParams();
      p.set('mode', state.viewMode); p.set('symbol', state.key); p.set('frame', state.frame);
      history.replaceState(null, '', `${location.pathname}#${p.toString()}`);
    } catch (e) { /* file:// or private mode */ }
  }

  // ---------- helpers ----------
  const decimals = (u) => (u >= 1 ? 2 : u >= 0.1 ? 3 : u >= 0.01 ? 4 : 5);
  function fmt(n, u) {
    if (n == null || !isFinite(n)) return '—';
    return Number(n).toLocaleString('en-US', { minimumFractionDigits: decimals(u || state.unit), maximumFractionDigits: decimals(u || state.unit) });
  }
  const dayMs = 86400000;
  const isIntraday = () => !['1D', '1W'].includes(state.frame);
  const toDate = (s) => new Date(s.length > 10 ? s.replace(' ', 'T') + 'Z' : s + 'T00:00:00Z');
  const daysBetween = (a, b) => Math.round((toDate(b) - toDate(a)) / dayMs);
  function addDays(s, n) { return new Date(toDate(s).getTime() + n * dayMs).toISOString().slice(0, 10); }
  function normDelta(d) { while (d > 180) d -= 360; while (d < -180) d += 360; return d; }
  function chartTime(b) { return isIntraday() ? b.ts : b.t; }
  function nearestDaily(d) {
    let lo = 0, hi = state.dailyDates.length - 1, ans = 0;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (state.dailyDates[m] <= d) { ans = m; lo = m + 1; } else hi = m - 1; }
    return PL[state.dailyDates[ans]] || null;
  }
  function planetLonAt(t, p, mode) {
    const day = String(t).slice(0, 10);
    const rec = PL[day] || nearestDaily(day);
    if (!rec || !rec[mode] || rec[mode][p] == null) return null;
    const lon0 = rec[mode][p];
    if (!isIntraday() || String(t).length <= 10) return lon0;
    const next = PL[addDays(day, 1)] || rec;
    const lon1 = next[mode] && next[mode][p] != null ? next[mode][p] : lon0;
    const hhmm = String(t).slice(11, 16).split(':');
    const frac = Math.min(1, Math.max(0, ((+hhmm[0] || 0) * 60 + (+hhmm[1] || 0)) / 1440));
    return lon0 + normDelta(lon1 - lon0) * frac;
  }
  function currentPlanetValues() {
    const last = state.bars[state.bars.length - 1];
    if (!last) return {};
    const out = {};
    for (const p of PLANETS) {
      if (state.mode === 'helio' && p === 'Sun') continue;
      const lon = planetLonAt(last.t, p, state.mode);
      if (lon != null) out[p] = lon;
    }
    return out;
  }
  function aspectLabel(p, asp, cfg) {
    const prefix = cfg.labelStyle === 'r' ? 'R: ' : '';
    const mult = Number(cfg.multiplier) || 1;
    return `${prefix}${AR[p]} ${asp.short}${mult > 1 ? '×' + mult : ''}`;
  }
  // Every selected planet gets its own Fwd/Rev aspect price: (longitude ± angle) × unit.
  // This mirrors the per-planet "Sun Square / Mars Trine / Venus Sextile" lines in the recording.
  function currentAspectLevels() {
    const cfg = state.cfg.gpl;
    const vals = currentPlanetValues();
    const dir = Number(cfg.direction) === -1 ? -1 : 1;
    const mult = Math.max(1, Number(cfg.multiplier) || 1);
    const out = [];
    for (const p of cfg.planets) {
      if (!PLANETS.includes(p) || (state.mode === 'helio' && p === 'Sun') || vals[p] == null) continue;
      for (const asp of ASPECTS) {
        if (!Array.isArray(cfg.aspects) || !cfg.aspects.includes(asp.name)) continue;
        const angle = asp.deg * mult;
        let raw = vals[p] + dir * angle;
        if (cfg.mirror) raw = -raw;
        const cycles = Math.floor(raw / 360);
        const point = ((raw % 360) + 360) % 360;
        out.push({
          price: point * state.unit, label: aspectLabel(p, asp, cfg), color: asp.color,
          planet: p, aspect: asp.name, angle, cycles, direction: dir, raw,
        });
      }
    }
    return out;
  }
  function planetRetrograde(p) {
    const days = state.dailyDates;
    if (!days || days.length < 2) return false;
    const last = PL[days[days.length - 1]], prev = PL[days[days.length - 2]];
    if (!last || !prev || !last[state.mode] || !prev[state.mode]) return false;
    const a = last[state.mode][p], b = prev[state.mode][p];
    return a != null && b != null && a < b;
  }
  function moonPhase() {
    const v = currentPlanetValues();
    if (v.Moon == null || v.Sun == null) return null;
    const d = normDelta(v.Moon - v.Sun), a = Math.abs(d);
    if (a <= 15) return 'محاق';
    if (a >= 165) return 'بدر';
    if (d > 0) return a < 90 ? 'هلال متزايد' : 'أحدب متزايد';
    return a < 90 ? 'هلال متناقص' : 'أحدب متناقص';
  }

  function weekly(bars) {
    const out = [];
    let cur = null, curKey = '';
    for (const b of bars) {
      const d = toDate(b.t);
      const day = (d.getUTCDay() + 6) % 7;
      const monday = new Date(d.getTime() - day * dayMs).toISOString().slice(0, 10);
      if (monday !== curKey) {
        cur = { t: b.t, o: b.o, h: b.h, l: b.l, c: b.c, v: b.v };
        out.push(cur); curKey = monday;
      } else {
        cur.t = b.t; cur.h = Math.max(cur.h, b.h); cur.l = Math.min(cur.l, b.l);
        cur.c = b.c; cur.v += b.v;
      }
    }
    return out;
  }
  function atr(bars, n) {
    const period = n || 14;
    if (bars.length < period + 1) return 0;
    let sum = 0;
    for (let i = bars.length - period; i < bars.length; i++) {
      const b = bars[i], p = bars[i - 1];
      sum += Math.max(b.h - b.l, Math.abs(b.h - p.c), Math.abs(b.l - p.c));
    }
    return sum / period;
  }
  function pivots(bars, w) {
    const width = w || 3, out = [];
    for (let i = width; i < bars.length - width; i++) {
      const b = bars[i];
      let hi = true, lo = true;
      for (let j = i - width; j <= i + width; j++) {
        if (j === i) continue;
        if (bars[j].h >= b.h) hi = false;
        if (bars[j].l <= b.l) lo = false;
      }
      if (hi) out.push({ i, t: b.t, price: b.h, type: 'high' });
      if (lo) out.push({ i, t: b.t, price: b.l, type: 'low' });
    }
    return out.sort((a, b) => a.i - b.i);
  }
  function analyze(bars) {
    const swing = state.cfg.smc.swing;
    const a = { atr: atr(bars, 14), piv: pivots(bars, swing), stations: [], smc: {}, harmonic: null };
    const highs = a.piv.filter((p) => p.type === 'high');
    const lows = a.piv.filter((p) => p.type === 'low');
    a.lastHigh = highs[highs.length - 1] || null;
    a.lastLow = lows[lows.length - 1] || null;
    const lastBar = bars[bars.length - 1] || { c: 0 };
    const pivotWindow = a.piv.filter((p) => p.i > bars.length - Math.min(bars.length, 160));
    a.mainPivot = pivotWindow.reduce((best, p) =>
      (!best || Math.abs(p.price - lastBar.c) > Math.abs(best.price - lastBar.c)) ? p : best, null);
    const base = a.mainPivot || a.lastLow || a.lastHigh || bars[Math.max(0, bars.length - 60)];
    a.defaultAnchor = base ? { t: base.t, ts: base.ts, price: base.price, i: base.i, pivot: true } : null;

    // planetary stations, computed on unique daily samples
    const seen = new Set();
    const daily = [];
    for (let i = 0; i < bars.length; i++) {
      const day = String(bars[i].t).slice(0, 10);
      if (!seen.has(day)) { seen.add(day); daily.push({ t: day, i }); }
    }
    const from = Math.max(0, daily.length - state.cfg.squaring.lookback);
    for (const p of PLANETS) {
      if (state.mode === 'helio' && p === 'Sun') continue;
      let prev = null;
      for (let k = from; k < daily.length; k++) {
        const rec = nearestDaily(daily[k].t);
        if (!rec || !rec[state.mode] || rec[state.mode][p] == null) continue;
        const lon = rec[state.mode][p];
        if (prev != null) {
          const d = normDelta(lon - prev.lon);
          if (prev.d != null && d !== 0 && Math.sign(d) !== Math.sign(prev.d) && Math.abs(d) > 0.002) {
            a.stations.push({ t: daily[k].t, i: daily[k].i, planet: p, type: d > 0 ? 'SD' : 'SR' });
          }
          prev.d = d;
        } else prev = { d: null };
        prev.lon = lon;
      }
    }
    a.stations = a.stations.filter((s) => s.i > bars.length - state.cfg.squaring.lookback).slice(-18);

    // simplified SMC structure
    const last = bars[bars.length - 1];
    const lh = a.lastHigh, ll = a.lastLow;
    let dir = 'range', level = null;
    if (lh && last.c > lh.price) { dir = 'up'; level = lh.price; }
    else if (ll && last.c < ll.price) { dir = 'down'; level = ll.price; }
    let bos = null, choch = null;
    const look = state.cfg.smc.bosLookback;
    if (level != null) {
      for (let i = bars.length - 2; i >= Math.max(1, bars.length - look); i--) {
        const crossed = dir === 'up' ? bars[i].c > level : bars[i].c < level;
        const prevCrossed = dir === 'up' ? bars[i - 1].c <= level : bars[i - 1].c >= level;
        if (crossed && prevCrossed) { bos = { i, t: bars[i].t, price: level, dir }; break; }
      }
      const opposite = dir === 'up' ? (ll ? ll.price : level) : (lh ? lh.price : level);
      if (opposite != null) {
        for (let i = bars.length - 2; i >= Math.max(1, bars.length - look * 1.3); i--) {
          const crossed = dir === 'up' ? bars[i].c < opposite : bars[i].c > opposite;
          if (crossed) { choch = { i, t: bars[i].t, price: opposite, dir: dir === 'up' ? 'down' : 'up' }; break; }
        }
      }
    }
    let ob = null;
    if (bos) {
      const start = ll && lh ? Math.min(ll.i, lh.i) : Math.max(0, bars.length - 20);
      const end = ll && lh ? Math.max(ll.i, lh.i) : bars.length - 1;
      let bestI = start, bestMove = -1;
      for (let i = start + 1; i <= end; i++) {
        const move = Math.abs(bars[i].c - bars[i - 1].c);
        if (move > bestMove) { bestMove = move; bestI = i - 1; }
      }
      const b = bars[bestI];
      ob = { i: bestI, t: b.t, lo: Math.min(b.o, b.c), hi: Math.max(b.o, b.c) };
    }
    const fvgs = [];
    for (let i = 2; i < bars.length; i++) {
      const a0 = bars[i - 2], b0 = bars[i - 1], c0 = bars[i];
      let lo, hi, type;
      if (c0.l > a0.h && b0.c > a0.h) { lo = a0.h; hi = c0.l; type = 'bull'; }
      else if (c0.h < a0.l && b0.c < a0.l) { lo = c0.h; hi = a0.l; type = 'bear'; }
      if (lo == null) continue;
      let filled = false;
      for (let j = i + 1; j < bars.length; j++) {
        if (type === 'bull' ? bars[j].l <= lo : bars[j].h >= hi) { filled = true; break; }
      }
      if (!filled) fvgs.push({ i, t: c0.t, lo, hi, type });
    }
    a.smc = { dir, level, bos, choch, ob, fvg: fvgs.slice(-state.cfg.smc.maxFVG) };

    // harmonic patterns
    const alt = [];
    for (const p of a.piv) {
      if (!alt.length || alt[alt.length - 1].type !== p.type) alt.push(p);
      else if (p.type === 'high' && p.price > alt[alt.length - 1].price) alt[alt.length - 1] = p;
      else if (p.type === 'low' && p.price < alt[alt.length - 1].price) alt[alt.length - 1] = p;
    }
    if (alt.length >= 5) {
      const five = alt.slice(-5);
      const [X, A, B, C, D] = five;
      const xa = Math.abs(A.price - X.price) || 1;
      const ab = Math.abs(B.price - A.price) / xa;
      const bc = Math.abs(C.price - B.price) / (Math.abs(B.price - A.price) || 1);
      const cd = Math.abs(D.price - C.price) / (Math.abs(C.price - B.price) || 1);
      const ad = Math.abs(D.price - A.price) / xa;
      const t = 1 + state.cfg.harmonic.tolerance / 100;
      let name = null;
      if (ab > 0.55 / t && ab < 0.70 * t && bc > 0.30 / t && bc < 0.90 * t && cd > 1.20 / t && cd < 1.65 * t && ad > 0.70 / t && ad < 0.88 * t) name = 'Gartley';
      else if (ab > 0.72 / t && ab < 0.86 * t && cd > 1.55 / t && cd < 2.30 * t && ad > 1.20 / t && ad < 1.45 * t) name = 'Butterfly';
      else if (ab > 0.35 / t && ab < 0.65 * t && bc > 1.25 / t && bc < 2.10 * t && cd > 0.35 / t && cd < 0.80 * t && ad > 0.70 / t && ad < 0.88 * t) name = 'Cypher';
      else if (ab > 0.45 / t && ab < 0.62 * t && bc > 0.55 / t && bc < 1.05 * t && cd > 1.55 / t && cd < 2.20 * t && ad > 1.65 / t && ad < 2.00 * t) name = 'Bat';
      if (name && state.cfg.harmonic.patterns.includes(name)) {
        a.harmonic = { name, pts: five, przLo: Math.min(D.price, C.price), przHi: Math.max(D.price, C.price) };
      }
    }
    return a;
  }

  // ---------- chart ----------
  function initChart() {
    const mode = LWC.CrosshairMode ? LWC.CrosshairMode.Normal : 0;
    state.chart = LWC.createChart($('chart'), {
      autoSize: true,
      layout: { background: { type: LWC.ColorType.Solid, color: '#070a16' }, textColor: '#8b95b8', fontFamily: 'Tahoma, Arial', fontSize: 11 },
      grid: { vertLines: { color: '#131b33' }, horzLines: { color: '#131b33' } },
      rightPriceScale: { borderColor: varBorder(), scaleMargins: { top: 0.1, bottom: 0.18 } },
      timeScale: { borderColor: varBorder(), timeVisible: false, rightOffset: 12, barSpacing: 7 },
      crosshair: { mode, vertLine: { color: '#4a5a8a', labelBackgroundColor: '#202a4a' }, horzLine: { color: '#4a5a8a', labelBackgroundColor: '#202a4a' } },
      handleScroll: { mouseWheel: true, pressedMouseMove: true, horzTouchDrag: true, vertTouchDrag: true },
      handleScale: { axisPressedMouseMove: true, mouseWheel: true, pinch: true },
      localization: { locale: 'ar-EG', priceFormatter: (p) => fmt(p) },
    });
    state.candle = state.chart.addSeries(LWC.CandlestickSeries, {
      upColor: '#26a69a', downColor: '#ef5350', borderVisible: false,
      wickUpColor: '#26a69a', wickDownColor: '#ef5350',
      priceLineColor: '#f0b930', lastValueVisible: true,
    });
    state.volume = state.chart.addSeries(LWC.HistogramSeries, {
      priceScaleId: '', priceFormat: { type: 'volume' }, lastValueVisible: false, priceLineVisible: false,
    });
    state.volume.priceScale().applyOptions({ scaleMargins: { top: 0.82, bottom: 0 } });

    state.canvas = $('overlay');
    state.ctx = state.canvas.getContext('2d');
    state.chart.timeScale().subscribeVisibleLogicalRangeChange(() => requestAnimationFrame(draw));
    state.chart.timeScale().subscribeVisibleTimeRangeChange(() => requestAnimationFrame(draw));

    $('chart-wrap').addEventListener('click', (e) => {
      if (state.drawTool !== 'cursor' || state.viewMode !== 'ghannamo') return;
      const rect = $('chart-wrap').getBoundingClientRect();
      const pt = resolvePoint(e.clientX - rect.left, e.clientY - rect.top);
      if (!pt) return;
      const near = (state.analysis.piv || []).find((p) => Math.abs(p.i - pt.i) <= 3);
      state.anchor = {
        t: near ? near.t : pt.t,
        ts: near ? state.bars[near.i].ts : pt.ts,
        price: near ? near.price : pt.price,
        i: near ? near.i : pt.i,
        pivot: !!near,
      };
      state.linesDirty = true;
      updatePanel(); draw();
    });

    new ResizeObserver(() => { sizeCanvas(); draw(); }).observe($('chart-wrap'));
  }
  function varBorder() { return '#202a4a'; }

  function sizeCanvas() {
    const wrap = $('chart-wrap');
    const dpr = window.devicePixelRatio || 1;
    state.w = wrap.clientWidth; state.h = wrap.clientHeight;
    state.canvas.width = Math.max(1, Math.round(state.w * dpr));
    state.canvas.height = Math.max(1, Math.round(state.h * dpr));
    state.canvas.style.width = state.w + 'px';
    state.canvas.style.height = state.h + 'px';
    state.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function biz(t) {
    if (!t || typeof t !== 'string') return t;
    const [y, m, d] = t.slice(0, 10).split('-').map(Number);
    return { year: y, month: m, day: d };
  }
  // Convert a screen point to chart time/price. Shared by anchor clicks and drawing tools.
  function resolvePoint(x, y) {
    const raw = state.chart.timeScale().coordinateToTime(x);
    if (raw == null) return null;
    let ts, t, idx;
    if (typeof raw === 'number') {
      ts = raw;
      t = new Date(raw * 1000).toISOString().slice(0, 16);
      idx = state.bars.findIndex((b) => b.ts === raw);
      if (idx < 0) idx = state.bars.reduce((best, b, i) =>
        Math.abs(b.ts - raw) < Math.abs(state.bars[best].ts - raw) ? i : best, 0);
    } else {
      t = typeof raw === 'string' ? raw : `${raw.year}-${String(raw.month).padStart(2, '0')}-${String(raw.day).padStart(2, '0')}`;
      idx = state.bars.findIndex((b) => b.t === t);
      if (idx < 0) idx = state.bars.reduce((best, b, i) =>
        Math.abs(daysBetween(b.t, t)) < Math.abs(daysBetween(state.bars[best].t, t)) ? i : best, 0);
      if (idx >= 0) t = state.bars[idx].t;
      ts = state.bars[idx] ? state.bars[idx].ts : Math.floor(toDate(t).getTime() / 1000);
    }
    const price = state.candle.coordinateToPrice(y);
    if (!isFinite(price)) return null;
    return { t, ts, price, i: Math.max(0, idx) };
  }

  const xOf = (i) => (i >= 0 && i < state.bars.length ? xDate(chartTime(state.bars[i])) : null);
  function xDate(t) {
    if (isIntraday()) {
      const ts = Date.parse(String(t).length > 10 ? String(t).replace(' ', 'T') + 'Z' : String(t) + 'T00:00:00Z') / 1000;
      if (isFinite(ts)) return state.chart.timeScale().timeToCoordinate(ts);
    }
    return state.chart.timeScale().timeToCoordinate(biz(t));
  }
  function xForDate(t) {
    const direct = xDate(t);
    if (direct != null) return direct;
    const target = String(t).slice(0, 10);
    let best = 0, bestD = Infinity;
    for (let i = 0; i < state.bars.length; i++) {
      const d = Math.abs(daysBetween(String(state.bars[i].t).slice(0, 10), target));
      if (d < bestD) { bestD = d; best = i; }
    }
    return xOf(best);
  }
  const yOf = (p) => state.candle.priceToCoordinate(p);

  // A visual future band (not fake candles): leaves empty space to the right and extends overlays.
  function barSpacingPx() {
    try {
      const opts = state.chart.timeScale().options && state.chart.timeScale().options();
      if (opts && isFinite(opts.barSpacing) && opts.barSpacing > 0) return opts.barSpacing;
    } catch (e) { /* older/stub chart */ }
    const n = state.bars.length;
    if (n > 1) {
      const a = xOf(n - 2), b = xOf(n - 1);
      if (a != null && b != null && b > a) return b - a;
    }
    return 7;
  }
  function projectionInfo() {
    const years = Number(state.cfg.gpl.projectYears) || 0;
    const n = state.bars.length;
    const lastX = n ? xOf(n - 1) : null;
    if (!years || lastX == null) return null;
    const spacing = barSpacingPx();
    const startX = Math.max(0, lastX + spacing);
    const endX = Math.min(state.w + 40, startX + spacing * years * 252);
    if (endX <= startX) return null;
    return { years, spacing, startX, endX };
  }
  function applyProjection() {
    try {
      const extra = (Number(state.cfg.gpl.projectYears) || 0) * 252;
      state.chart.timeScale().applyOptions({ rightOffset: 12 + extra });
    } catch (e) { /* ignored */ }
  }

  // ---------- interactive user drawings ----------
  function coordOf(pt) {
    if (!pt) return null;
    let x = pt.ts != null ? state.chart.timeScale().timeToCoordinate(pt.ts) : null;
    if (x == null || !isFinite(x)) x = xForDate(pt.t);
    const y = yOf(pt.price);
    if (x == null || y == null || !isFinite(x) || !isFinite(y)) return null;
    return { x, y };
  }
  function distToSeg(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy;
    const t = l2 ? Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / l2)) : 0;
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }
  function setDrawTool(tool) {
    state.drawTool = tool;
    document.querySelectorAll('#drawing-tools button').forEach((b) => {
      const on = b.dataset.draw === tool;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    $('chart-wrap').classList.toggle('drawing', tool !== 'cursor' && state.viewMode === 'ghannamo');
    if (tool !== 'measure') hideAspect();
  }
  function renderDrawings() {
    const box = $('drawings-list');
    if (!box) return;
    const list = currentDrawings();
    box.innerHTML = list.length ? list.map((d, i) =>
      `<div class="drawing-item"><span>${DRAW_NAMES[d.tool] || d.tool}</span><em>${String(d.a.t).slice(0, 10)}</em><button type="button" data-del-draw="${i}" title="حذف">×</button></div>`
    ).join('') : '<span class="muted">لا توجد رسوم يدوية — اختر أداة من شريط الرسم فوق الشارت</span>';
    publishBus();
  }
  function drawUserDrawings() {
    if (state.viewMode !== 'ghannamo') return;
    const list = currentDrawings().slice();
    if (state.draft) list.push({ ...state.draft, draft: true });
    for (const d of list) {
      const color = d.draft ? '#ffd666' : '#4a9eff';
      const a = coordOf(d.a), b = coordOf(d.b || d.a);
      if (!a || !b) continue;
      if (d.tool === 'horizontal') {
        const y = yOf(d.a.price);
        if (y == null || !isFinite(y)) continue;
        line(0, y, state.w, y, color, d.draft ? 1 : 1.5, [7, 4]);
        label(`H ${fmt(d.a.price)}`, state.w - 5, y - 9, color, 'right');
      } else if (d.tool === 'vertical') {
        line(a.x, 0, a.x, state.h, color, d.draft ? 1 : 1.5, [7, 4]);
        label(String(d.a.t).slice(0, 16), a.x + 5, 12, color, 'left');
      } else if (d.tool === 'trendline') {
        line(a.x, a.y, b.x, b.y, color, d.draft ? 1.5 : 2);
        if (b.x > a.x) {
          const y2 = a.y + (b.y - a.y) * (state.w - a.x) / (b.x - a.x);
          line(b.x, b.y, state.w, y2, color, 1, [5, 4]);
        }
      } else if (d.tool === 'fib') {
        const hi = Math.max(d.a.price, d.b.price), lo = Math.min(d.a.price, d.b.price);
        const x1 = Math.max(0, Math.min(a.x, b.x));
        for (const lv of [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1]) {
          const p = hi - (hi - lo) * lv, y = yOf(p);
          if (y == null || !isFinite(y)) continue;
          line(x1, y, state.w, y, color, Math.abs(lv - 0.618) < 0.001 ? 2 : 1, d.draft ? [4, 3] : []);
          label(`${(lv * 100).toFixed(1)}%`, x1 + 5, y - 8, color, 'left');
        }
      }
    }
  }
  function pickDrawing(x, y) {
    const list = currentDrawings();
    for (let i = list.length - 1; i >= 0; i--) {
      const d = list[i], a = coordOf(d.a), b = coordOf(d.b || d.a);
      if (!a || !b) continue;
      if (d.tool === 'horizontal') {
        const yy = yOf(d.a.price);
        if (yy != null && Math.abs(y - yy) < 7) return i;
      } else if (d.tool === 'vertical') {
        if (Math.abs(x - a.x) < 7) return i;
      } else if (distToSeg(x, y, a.x, a.y, b.x, b.y) < 8) return i;
      else if (d.tool === 'fib') {
        const x1 = Math.max(0, Math.min(a.x, b.x));
        if (x >= x1 && x <= state.w && Math.abs(y - a.y) < 60 && Math.abs(y - b.y) < 60) return i;
      }
    }
    return -1;
  }
  function onDrawDown(e) {
    if (state.drawTool === 'cursor' || state.viewMode !== 'ghannamo') return;
    const rect = $('chart-wrap').getBoundingClientRect();
    const x = e.clientX - rect.left, y = e.clientY - rect.top;
    e.preventDefault(); e.stopPropagation();
    if (state.drawTool === 'eraser') {
      const idx = pickDrawing(x, y);
      if (idx >= 0) {
        currentDrawings().splice(idx, 1);
        saveDrawings(); renderDrawings(); draw();
      }
      return;
    }
    if (state.drawTool === 'measure') {
      const list = currentAspectLevels();
      let best = -1, bestD = 14;
      for (let i = 0; i < list.length; i++) {
        const py = yOf(list[i].price);
        if (py == null || !isFinite(py)) continue;
        const d = Math.abs(py - y);
        if (d < bestD) { bestD = d; best = i; }
      }
      if (best >= 0) showAspect(best); else hideAspect();
      return;
    }
    const pt = resolvePoint(x, y);
    if (!pt) return;
    state.draft = { tool: state.drawTool, a: pt, b: { ...pt } };
    try { state.canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    draw();
  }
  function onDrawMove(e) {
    if (!state.draft) return;
    const rect = $('chart-wrap').getBoundingClientRect();
    const pt = resolvePoint(e.clientX - rect.left, e.clientY - rect.top);
    if (!pt) return;
    state.draft.b = pt;
    draw();
  }
  function onDrawUp(e) {
    if (!state.draft) return;
    const d = state.draft;
    state.draft = null;
    try { state.canvas.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    const a = coordOf(d.a), b = coordOf(d.b);
    const moved = a && b && (Math.abs(a.x - b.x) > 4 || Math.abs(a.y - b.y) > 4);
    if (moved || d.tool === 'horizontal' || d.tool === 'vertical') {
      delete d.draft;
      currentDrawings().push(d);
      saveDrawings(); renderDrawings();
    }
    draw();
  }

  function line(x1, y1, x2, y2, color, width, dash) {
    const c = state.ctx;
    c.save(); c.beginPath(); c.setLineDash(dash || []); c.strokeStyle = color; c.lineWidth = width || 1;
    c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.restore();
  }
  function label(text, x, y, color, align) {
    const c = state.ctx;
    c.save(); c.font = '11px Tahoma, Arial'; c.fillStyle = color || '#8f93b2';
    c.textAlign = align || 'left'; c.textBaseline = 'middle'; c.fillText(text, x, y); c.restore();
  }
  function rect(x1, y1, x2, y2, fill, stroke) {
    const c = state.ctx;
    c.save(); c.fillStyle = fill; c.strokeStyle = stroke || 'transparent'; c.lineWidth = 1;
    c.fillRect(Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1), Math.abs(y2 - y1));
    if (stroke) c.strokeRect(Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1), Math.abs(y2 - y1));
    c.restore();
  }
  function drawProjection() {
    if (!state.tools.gpl) return;
    const p = projectionInfo();
    if (!p) return;
    rect(p.startX, 0, p.endX, state.h, 'rgba(240,185,48,.035)', 'rgba(240,185,48,.16)');
    label('FUTURE', p.startX + 6, 14, 'rgba(240,185,48,.7)');
    for (let k = 1; k <= p.years; k++) {
      const x = p.startX + p.spacing * 252 * k;
      if (x > state.w) break;
      line(x, 16, x, state.h - 16, 'rgba(240,185,48,.22)', 1, [3, 6]);
      label(`+${k}Y`, x + 4, 26, 'rgba(240,185,48,.75)');
    }
  }

  // ---------- overlays ----------
  function drawGPL() {
    const c = state.ctx, w = state.w, cfg = state.cfg.gpl;
    if (cfg.showPlanets) {
      for (const p of cfg.planets) {
        if (!PLANETS.includes(p) || (state.mode === 'helio' && p === 'Sun')) continue;
        let started = false, lastX = null, lastY = null, prevX = null, prevY = null, lastPrice = null;
        c.save(); c.beginPath(); c.strokeStyle = COLORS[p]; c.lineWidth = cfg.width;
        for (let i = 0; i < state.bars.length; i++) {
          const lon = planetLonAt(state.bars[i].t, p, state.mode);
          if (lon == null) { started = false; continue; }
          const price = lon * state.unit;
          const x = xOf(i), y = yOf(price);
          if (x == null || y == null || x < -20 || x > w + 20) { started = false; continue; }
          if (!started) { c.moveTo(x, y); started = true; } else c.lineTo(x, y);
          prevX = lastX; prevY = lastY;
          lastX = x; lastY = y; lastPrice = price;
        }
        c.stroke(); c.restore();
        if (lastX != null && lastY != null && lastX < w - 2) {
          const slope = prevX != null && prevX !== lastX ? (lastY - prevY) / (lastX - prevX) : 0;
          let yEnd = lastY + slope * (w - lastX);
          yEnd = Math.max(-60, Math.min(state.h + 60, yEnd));
          line(lastX, lastY, w, yEnd, COLORS[p], cfg.width, [4, 4]);
          const rx = cfg.retrogrades && planetRetrograde(p) ? ' ℞' : '';
          if (cfg.labels) label(`${AR[p]} ${fmt(lastPrice)}${rx}`, w - 5, Math.max(12, Math.min(state.h - 12, yEnd)), COLORS[p], 'right');
        } else if (cfg.labels && lastX != null && lastY != null) {
          const rx = cfg.retrogrades && planetRetrograde(p) ? ' ℞' : '';
          label(`${AR[p]} ${fmt(lastPrice)}${rx}`, w - 5, Math.max(12, Math.min(state.h - 12, lastY)), COLORS[p], 'right');
        }
      }
    }
    if (!cfg.confluence) return;
    const start = Math.max(0, state.bars.length - 140);
    for (let i = start; i < state.bars.length; i++) {
      const vals = cfg.planets.filter((p) => PLANETS.includes(p) && !(state.mode === 'helio' && p === 'Sun'))
        .map((p) => ({ p, v: planetLonAt(state.bars[i].t, p, state.mode) }))
        .filter((x) => x.v != null).map((x) => ({ p: x.p, v: x.v * state.unit }))
        .sort((x, y) => x.v - y.v);
      for (let k = 0; k < vals.length - 1; k++) {
        if (vals[k + 1].v - vals[k].v <= Math.max(state.analysis.atr * 0.1, state.unit * 0.05)) {
          const x = xOf(i), y = yOf((vals[k].v + vals[k + 1].v) / 2);
          if (x != null && y != null) {
            const c2 = state.ctx; c2.save(); c2.fillStyle = 'rgba(255,214,102,.85)';
            c2.beginPath(); c2.arc(x, y, 2.6, 0, Math.PI * 2); c2.fill(); c2.restore();
            break;
          }
        }
      }
    }
  }

  function drawAspects() {
    const w = state.w;
    for (const asp of currentAspectLevels()) {
      const y = yOf(asp.price);
      if (y == null || y < -10 || y > state.h + 10) continue;
      line(8, y, w, y, asp.color, 1.6, [8, 4]);
      const suffix = asp.cycles ? ` · ${asp.cycles}d` : '';
      label(`${asp.label} ${fmt(asp.price)}${suffix}`, w - 5, Math.max(12, Math.min(state.h - 12, y)), asp.color, 'right');
    }
  }
  function showAspect(index) {
    const box = $('angle-info');
    const a = currentAspectLevels()[index];
    if (!box || !a) return;
    const dir = a.direction === 1 ? 'Fwd (+)' : 'Rev (−)';
    const cycles = a.cycles === 1 ? 'دورة كاملة' : `${a.cycles} دورات كاملة`;
    box.innerHTML = `<b style="color:${a.color}">${a.label}</b>` +
      `<div>السعر <strong>${fmt(a.price)}</strong></div>` +
      `<div>الزاوية <strong>${a.angle}°</strong> · ${dir}</div>` +
      `<div>الخط الطولي <strong>${fmt(a.raw, 1)}°</strong></div>` +
      `<div>${cycles} فلكية · ${a.aspect}</div>`;
    box.hidden = false;
    clearTimeout(state.aspectTimer);
    state.aspectTimer = setTimeout(hideAspect, 8000);
  }
  function hideAspect() {
    const box = $('angle-info');
    if (box) box.hidden = true;
  }

  function sq9Targets(anchor) {
    const cfg = state.cfg.sq9;
    const s = Math.sqrt(Math.max(anchor.price, 0.0001));
    const out = [];
    for (let n = 1; n <= cfg.levels; n++) {
      const angle = n * cfg.step;
      out.push({ angle, price: Math.pow(s + angle / 360, 2) });
    }
    return out;
  }
  const isStrongAngle = (a) => a % 90 === 0;
  function drawSQ9() {
    const anchor = state.anchor || state.analysis.defaultAnchor;
    if (!anchor) return;
    const x1 = 8, x2 = state.w;
    for (const t of sq9Targets(anchor)) {
      const y = yOf(t.price); if (y == null || y < -10 || y > state.h + 10) continue;
      const strong = isStrongAngle(t.angle);
      line(x1, y, x2, y, strong ? 'rgba(240,185,48,.75)' : 'rgba(110,168,254,.55)', strong ? 1.3 : 1, [6, 4]);
      label(`${t.angle}° ${fmt(t.price)}`, x2 - 5, Math.max(12, Math.min(state.h - 12, y)), strong ? '#f0b930' : '#6ea8fe', 'right');
    }
    if (!state.cfg.sq9.timeSquares) return;
    const anchorDay = daysBetween('2010-01-01', String(anchor.t).slice(0, 10));
    for (const angle of [90, 180, 360]) {
      const targetDay = Math.pow(Math.sqrt(Math.max(1, anchorDay)) + angle / 360, 2);
      const delta = Math.max(1, Math.round(targetDay - anchorDay));
      const x = xForDate(addDays(String(anchor.t).slice(0, 10), delta));
      if (x == null || x < 0 || x > state.w) continue;
      line(x, 10, x, state.h - 10, 'rgba(167,139,250,.55)', 1, [3, 5]);
      label(`T+${delta}g`, x + 3, 18, '#a78bfa');
    }
  }

  function drawSquaring() {
    const cfg = state.cfg.squaring;
    if (cfg.stations) {
      for (const s of state.analysis.stations) {
        const x = xForDate(s.t); if (x == null || x < 0 || x > state.w) continue;
        line(x, 20, x, state.h - 20, 'rgba(74,158,255,.35)', 1, [2, 4]);
        label(`${AR[s.planet]} ${s.type}`, x + 3, 32, COLORS[s.planet]);
      }
    }
    if (!cfg.trend) return;
    const anchor = state.anchor || state.analysis.defaultAnchor;
    if (anchor) {
      const x0 = xOf(anchor.i), y0 = yOf(anchor.price);
      if (x0 != null && y0 != null) {
        const yEnd = yOf(anchor.price + state.unit * 8);
        if (yEnd != null) line(x0, y0, state.w, yEnd, 'rgba(255,255,255,.35)', 1, [8, 6]);
      }
    }
  }

  function drawSMC() {
    const s = state.analysis.smc, cfg = state.cfg.smc;
    if (s.bos) {
      const y = yOf(s.bos.price), x = xOf(s.bos.i);
      if (y != null) line(8, y, state.w - 8, y, s.bos.dir === 'up' ? '#34d399' : '#f87171', 1.6, [7, 3]);
      if (x != null && y != null) label(`BOS ${s.bos.dir === 'up' ? '↑' : '↓'} ${fmt(s.bos.price)}`, Math.min(x + 5, state.w - 120), y - 9, s.bos.dir === 'up' ? '#34d399' : '#f87171');
    }
    if (s.choch) {
      const y = yOf(s.choch.price), x = xOf(s.choch.i);
      if (y != null) line(8, y, state.w, y, 'rgba(167,139,250,.8)', 1.4, [4, 4]);
      if (x != null && y != null) label(`CHoCH ${fmt(s.choch.price)}`, Math.min(x + 5, state.w - 120), y + 12, '#a78bfa');
    }
    if (cfg.showOB && s.ob) {
      const x1 = xOf(Math.max(0, s.ob.i - 2)), x2 = state.w;
      const y1 = yOf(s.ob.hi), y2 = yOf(s.ob.lo);
      if (x1 != null && x2 != null && y1 != null && y2 != null) {
        rect(x1, y1, x2, y2, 'rgba(74,158,255,.12)', 'rgba(74,158,255,.55)');
        label('OB', x1 + 3, y1 - 6, '#6ea8fe');
      }
    }
    if (!cfg.showFVG) return;
    for (const g of s.fvg) {
      const x1 = xOf(g.i - 2), x2 = state.w;
      const y1 = yOf(g.hi), y2 = yOf(g.lo);
      if (x1 != null && x2 != null && y1 != null && y2 != null) {
        rect(x1, y1, x2, y2, g.type === 'bull' ? 'rgba(52,211,153,.12)' : 'rgba(248,113,113,.12)', g.type === 'bull' ? 'rgba(52,211,153,.5)' : 'rgba(248,113,113,.5)');
        label('FVG', x1 + 3, y1 - 5, g.type === 'bull' ? '#34d399' : '#f87171');
      }
    }
  }

  function drawFan() {
    const cfg = state.cfg.fan;
    const anchor = state.anchor || state.analysis.defaultAnchor;
    if (!anchor) return;
    const x0 = xOf(anchor.i), y0 = yOf(anchor.price);
    if (x0 == null || y0 == null) return;
    const x1 = xOf(Math.max(0, anchor.i - 1)), x2 = xOf(Math.min(state.bars.length - 1, anchor.i + 1));
    const barPx = x1 != null && x2 != null && x2 !== x1 ? Math.abs(x2 - x1) : 8;
    const ratios = { '8×1': 8, '4×1': 4, '2×1': 2, '1×1': 1, '1×2': 0.5, '1×4': 0.25, '1×8': 0.125 };
    const barsAhead = (state.w - x0) / barPx;
    for (const name of cfg.angles) {
      const r = ratios[name]; if (r == null) continue;
      const yEnd = yOf(anchor.price + r * state.unit * barsAhead); if (yEnd == null) continue;
      line(x0, y0, state.w, yEnd, name === '1×1' ? '#f0b930' : 'rgba(110,168,254,.55)', name === '1×1' ? 2 : cfg.width, name === '1×1' ? [] : [5, 4]);
      label(name, state.w - 34, Math.max(12, Math.min(state.h - 12, yEnd)), name === '1×1' ? '#f0b930' : '#6ea8fe', 'right');
    }
  }

  function drawHarmonic() {
    const cfg = state.cfg.harmonic, h = state.analysis.harmonic;
    if (!h) { label('لا نمط هارموني مطابق حالياً', 12, 26, '#8f93b2'); return; }
    const c = state.ctx;
    c.save(); c.beginPath(); c.strokeStyle = '#a78bfa'; c.lineWidth = 1.8;
    h.pts.forEach((p, k) => { const x = xOf(p.i), y = yOf(p.price); if (x == null || y == null) return; k === 0 ? c.moveTo(x, y) : c.lineTo(x, y); });
    c.stroke(); c.restore();
    const d = h.pts[4], x1 = xOf(d.i), x2 = state.w;
    const y1 = yOf(h.przHi), y2 = yOf(h.przLo);
    if (cfg.showPRZ && x1 != null && y1 != null && y2 != null) {
      rect(x1, y1, x2, y2, 'rgba(167,139,250,.13)', 'rgba(167,139,250,.6)');
      label(`${h.name} · PRZ`, x1 + 4, y1 - 6, '#a78bfa');
    }
  }

  // ---------- price lines ----------
  function clearPriceLines() {
    for (const l of state.priceLines) { try { state.candle.removePriceLine(l); } catch (e) { /* gone */ } }
    state.priceLines = [];
  }
  function addPriceLine(price, color, title, dashed, width) {
    if (price == null || !isFinite(price)) return;
    const styles = LWC.LineStyle || {};
    try {
      state.priceLines.push(state.candle.createPriceLine({
        price, color, lineWidth: width || 1,
        lineStyle: dashed ? (styles.Dashed != null ? styles.Dashed : 2) : (styles.Solid != null ? styles.Solid : 0),
        axisLabelVisible: !!title, title: title || '',
      }));
    } catch (e) { /* skip */ }
  }
  function syncPriceLines() {
    if (!state.linesDirty) return;
    state.linesDirty = false;
    clearPriceLines();
    if (!state.bars.length) return;
    const vals = currentPlanetValues();
    if (state.tools.gpl) {
      if (state.cfg.gpl.showPlanets) {
        for (const p of state.cfg.gpl.planets) {
          if (vals[p] != null) addPriceLine(vals[p] * state.unit, COLORS[p], `${AR[p]} ${fmt(vals[p], 1)}°`, true, 1);
        }
      }
      for (const asp of currentAspectLevels()) addPriceLine(asp.price, asp.color, asp.label, true, 2);
    }
    if (state.tools.sq9) {
      const anchor = state.anchor || state.analysis.defaultAnchor;
      if (anchor) for (const t of sq9Targets(anchor)) {
        const strong = isStrongAngle(t.angle);
        addPriceLine(t.price, strong ? '#f0b930' : '#6ea8fe', `SQ9 ${t.angle}°`, true, strong ? 2 : 1);
      }
    }
    if (state.tools.smc) {
      const s = state.analysis.smc;
      if (s.bos) addPriceLine(s.bos.price, s.bos.dir === 'up' ? '#34d399' : '#f87171', 'BOS', false, 2);
      if (s.choch) addPriceLine(s.choch.price, '#a78bfa', 'CHoCH', false, 2);
      if (state.cfg.smc.showOB && s.ob) {
        addPriceLine(s.ob.hi, 'rgba(74,158,255,.7)', 'OB', true, 1);
        addPriceLine(s.ob.lo, 'rgba(74,158,255,.7)', 'OB', true, 1);
      }
      if (state.cfg.smc.showFVG) for (const g of s.fvg) {
        addPriceLine(g.hi, g.type === 'bull' ? 'rgba(52,211,153,.6)' : 'rgba(248,113,113,.6)', 'FVG', true, 1);
        addPriceLine(g.lo, g.type === 'bull' ? 'rgba(52,211,153,.6)' : 'rgba(248,113,113,.6)', 'FVG', true, 1);
      }
    }
  }

  function draw() {
    if (!state.ctx || !state.chart) return;
    syncPriceLines();
    sizeCanvas();
    const c = state.ctx;
    c.clearRect(0, 0, state.w, state.h);
    c.save(); c.beginPath(); c.rect(0, 0, state.w, state.h); c.clip();
    try {
      if (state.tools.gpl) drawProjection();
      if (state.tools.gpl) drawGPL();
      if (state.tools.gpl) drawAspects();
      if (state.tools.sq9) drawSQ9();
      if (state.tools.squaring) drawSquaring();
      if (state.tools.smc) drawSMC();
      if (state.tools.fan) drawFan();
      if (state.tools.harmonic) drawHarmonic();
      drawUserDrawings();
    } catch (err) { console.warn('overlay draw', err); }
    c.restore();
    const dbg = $('debug-info');
    if (dbg) dbg.textContent = `line:${state.priceLines.length} · layer:${Object.values(state.tools).filter(Boolean).length} · bar:${state.bars.length}`;
  }

  // ---------- settings UI ----------
  function renderSettingsTabs() {
    const on = Object.keys(state.tools).filter((k) => state.tools[k] || state.settingsTool === k);
    const box = $('settings-tabs');
    box.innerHTML = on.length ? on.map((k) => `<button type="button" data-settings-tab="${k}" class="${state.settingsTool === k ? 'active' : ''}">${TOOL_NAMES[k]}</button>`).join('') : '';
  }
  function renderSettings() {
    renderSettingsTabs();
    const tool = state.settingsTool;
    const box = $('tool-settings');
    const name = $('settings-tool-name');
    if (!tool || !SCHEMA[tool]) {
      name.textContent = '—';
      box.innerHTML = '<span class="muted">فعّل أداة أو اضغط ⚙ لضبطها يدويًا</span>';
      return;
    }
    name.textContent = TOOL_NAMES[tool];
    const cfg = state.cfg[tool];
    box.innerHTML = SCHEMA[tool].map((f) => {
      const v = cfg[f.k];
      if (f.t === 'checks') {
        return `<div class="set-field"><label>${f.label}</label><div class="check-grid">${f.opts.map(([val, text]) =>
          `<label class="set-check"><input type="checkbox" data-cfg-key="${f.k}" data-cfg-opt="${val}" ${v.includes(val) ? 'checked' : ''}>${text}</label>`).join('')}</div></div>`;
      }
      if (f.t === 'check') {
        return `<label class="set-check"><input type="checkbox" data-cfg-key="${f.k}" ${v ? 'checked' : ''}>${f.label}</label>`;
      }
      if (f.t === 'range') {
        return `<div class="set-field"><label>${f.label}</label><div class="set-inline"><input type="range" min="${f.min}" max="${f.max}" step="${f.step}" value="${v}" data-cfg-key="${f.k}"><output>${v}</output></div></div>`;
      }
      const opts = f.opts.map((o) => (Array.isArray(o) ? o : [o, o]));
      return `<div class="set-field"><label>${f.label}</label><select data-cfg-key="${f.k}">${opts.map(([val, text]) => `<option value="${val}" ${String(v) === String(val) ? 'selected' : ''}>${text}</option>`).join('')}</select></div>`;
    }).join('') + '<p class="small-note">التغييرات تُحفظ تلقائيًا على الجهاز وتظهر فورًا على الشارت.</p>';
  }
  function renderTemplates() {
    const box = $('template-pills');
    if (!box) return;
    box.innerHTML = TEMPLATES.map((t) => {
      const on = state.cfg.gpl.template === t.id;
      return `<button type="button" data-template="${t.id}" class="${on ? 'active' : ''}" aria-pressed="${on ? 'true' : 'false'}">${t.label}</button>`;
    }).join('');
  }
  function applyTemplate(id) {
    const t = TEMPLATES.find((x) => x.id === id);
    if (!t) return;
    ensureGhannamo();
    const g = state.cfg.gpl;
    g.template = t.id;
    g.aspects = t.aspects.slice();
    g.direction = t.direction;
    g.labelStyle = t.labelStyle;
    state.tools.gpl = true;
    state.aiActive = false;
    state.settingsTool = 'gpl';
    syncToolButtons(); refreshAiButton(); saveCfg();
    state.linesDirty = true;
    renderTemplates(); renderSettings(); updatePanel(); draw();
  }

  function onCfgChange(e) {
    const el = e.target;
    const key = el.dataset && el.dataset.cfgKey;
    const tool = state.settingsTool;
    if (!key || !tool || !state.cfg[tool]) return;
    if (tool === 'gpl' && ['aspects', 'direction', 'labelStyle'].includes(key)) state.cfg.gpl.template = 'custom';
    if (el.type === 'checkbox') {
      if (el.dataset.cfgOpt) {
        const val = el.dataset.cfgOpt, arr = state.cfg[tool][key].slice();
        const i = arr.indexOf(val);
        if (el.checked && i < 0) arr.push(val);
        if (!el.checked && i >= 0) arr.splice(i, 1);
        state.cfg[tool][key] = arr;
      } else state.cfg[tool][key] = el.checked;
    } else if (el.type === 'range') {
      state.cfg[tool][key] = Number(el.value);
      const out = el.parentElement.querySelector('output'); if (out) out.textContent = el.value;
    } else state.cfg[tool][key] = (el.value !== '' && !isNaN(Number(el.value))) ? Number(el.value) : el.value;
    saveCfg();
    if (key === 'projectYears') applyProjection();
    state.analysis = analyze(state.bars);
    state.linesDirty = true;
    renderTemplates(); updatePanel(); draw();
  }

  // ---------- panel ----------
  function activeTags() {
    const on = Object.keys(state.tools).filter((k) => state.tools[k]);
    $('active-list').innerHTML = on.length
      ? on.map((k) => `<span class="tag"><b>●</b> ${TOOL_NAMES[k]}</span>`).join('')
      : '<span class="muted">لا توجد طبقات — اختر أداة من الأعلى</span>';
    $('legend').innerHTML = on.map((k) => {
      const col = k === 'gpl' ? '#f0b930' : k === 'sq9' ? '#ffd166' : k === 'squaring' ? '#4a9eff' : k === 'smc' ? '#34d399' : k === 'fan' ? '#6ea8fe' : '#a78bfa';
      return `<span><i style="background:${col}"></i>${TOOL_NAMES[k]}</span>`;
    }).join('');
    document.querySelectorAll('.tool-gear').forEach((b) => b.classList.toggle('active', b.dataset.gear === state.settingsTool));
  }

  function updatePanel() {
    activeTags();
    const a = state.analysis, meta = PM[state.key] || {};
    const last = state.bars[state.bars.length - 1] || { c: meta.last || 0 };
    const vals = currentPlanetValues();
    const anchor = state.anchor || a.defaultAnchor;
    const rows = [];
    rows.push(['السوق', `${meta.label || state.key} · ${meta.code || ''}`]);
    rows.push(['آخر سعر', fmt(last.c)]);
    rows.push(['وحدة السعر', `$${fmt(state.unit, 0.001)} / °`]);
    rows.push(['ATR(14)', fmt(a.atr)]);
    rows.push(['الإطار', FRAME_LABELS[state.frame] || state.frame]);
    if (anchor) {
      rows.push(['نقطة المحور', `${String(anchor.t).slice(0, 16)} @ ${fmt(anchor.price)}`]);
      const targets = sq9Targets(anchor).filter((t) => isStrongAngle(t.angle));
      rows.push(['أقرب هدف SQ9', fmt(targets[0] && targets[0].price)]);
    }
    if (state.tools.gpl) {
      if (state.cfg.gpl.showPlanets) for (const p of state.cfg.gpl.planets) {
        if (vals[p] != null) rows.push([AR[p] + ` (${fmt(vals[p], 1)}°)`, fmt(vals[p] * state.unit)]);
      }
      const aspects = currentAspectLevels();
      if (aspects.length) rows.push(['الأسبكتات النشطة', aspects.slice(0, 8).map((a) => `${a.label} ${fmt(a.price)}`).join(' · ') + (aspects.length > 8 ? ' …' : '')]);
      if (state.cfg.gpl.moonPhases) {
        const ph = moonPhase();
        if (ph) rows.push(['طور القمر', ph]);
      }
      const retro = PLANETS.filter((p) => state.cfg.gpl.planets.includes(p) && planetRetrograde(p));
      if (state.cfg.gpl.retrogrades && retro.length) rows.push(['تراجع فلكي ℞', retro.map((p) => AR[p]).join(' · ')]);
    }
    if (state.tools.smc) {
      rows.push(['اتجاه SMC', a.smc.dir === 'up' ? 'صاعد ↑' : a.smc.dir === 'down' ? 'هابط ↓' : 'محايد']);
      if (a.smc.bos) rows.push(['BOS', fmt(a.smc.bos.price)]);
      if (a.smc.choch) rows.push(['CHoCH', fmt(a.smc.choch.price)]);
      rows.push(['FVG مفتوحة', String((a.smc.fvg || []).length)]);
    }
    if (state.tools.squaring) rows.push(['محطات كواكب', String(a.stations.length)]);
    if (state.tools.harmonic) rows.push(['النمط', a.harmonic ? a.harmonic.name : 'لا يوجد']);
    $('values').innerHTML = rows.map((r) => `<div class="row"><span>${r[0]}</span><span>${r[1]}</span></div>`).join('');
    $('price-pill').textContent = `${meta.code || ''} ${fmt(last.c)}`;
    $('unit-pill').textContent = `$${fmt(state.unit, 0.001)}/°`;
    $('source-pill').textContent = state.source;
    $('chart-title').textContent = `${meta.label || state.key} · ${meta.symbol || ''}`;
    $('frame-pill').textContent = FRAME_LABELS[state.frame] || state.frame;
    $('anchor-label').textContent = anchor ? `المحور: ${String(anchor.t).slice(0, 16)} @ ${fmt(anchor.price)} — انقر لتغييره` : 'انقر على الشارت لتحديد نقطة المحور';
    publishBus();
  }

  // ---------- data ----------
  async function getBars() {
    const withTs = (list) => list.map((b) => ({ ...b, ts: b.ts || Math.floor(toDate(b.t).getTime() / 1000) }));
    if (state.frame === '1D') return { bars: withTs(PC[state.key] || []), source: 'Binance · يومي' };
    if (state.frame === '1W') return { bars: withTs(weekly(PC[state.key] || [])), source: 'Binance · أسبوعي' };
    const cacheKey = state.key + '|' + state.frame;
    if (state.cache[cacheKey]) return state.cache[cacheKey];
    try {
      if (typeof fetch !== 'function') throw new Error('fetch unavailable');
      const res = await fetch(`data/tf/${state.key}/${state.frame}.json`, { cache: 'force-cache' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const j = await res.json();
      if (!j.bars || !j.bars.length) throw new Error('empty');
      const out = { bars: j.bars, source: `Binance · ${state.frame}` };
      state.cache[cacheKey] = out;
      return out;
    } catch (e) {
      return { bars: (PC[state.key] || []).slice(), source: 'Binance · يومي (بديل)' };
    }
  }

  async function loadSymbol(resetView) {
    const token = ++state.loadToken;
    const oldAnchor = state.anchor;
    const ts = state.chart.timeScale();
    const oldRange = ts.getVisibleTimeRange ? ts.getVisibleTimeRange() : null;
    const loading = $('chart-loading');
    if (loading) loading.hidden = false;
    const status = $('status');
    if (status) status.textContent = 'جاري التحميل…';
    const { bars, source } = await getBars();
    if (token !== state.loadToken) return;
    state.bars = bars;
    state.source = source;
    const meta = PM[state.key] || {};
    state.unit = meta.unit || 10;
    state.autoUnit = true;
    $('unit').value = state.unit;
    state.analysis = analyze(state.bars);
    if (resetView || !oldAnchor) {
      state.anchor = null;
    } else {
      let idx = bars.findIndex((b) => b.t === oldAnchor.t || b.ts === oldAnchor.ts);
      if (idx < 0) idx = bars.reduce((best, b, i) =>
        Math.abs(b.c - oldAnchor.price) < Math.abs(bars[best].c - oldAnchor.price) ? i : best, 0);
      if (bars[idx]) state.anchor = {
        t: bars[idx].t, ts: bars[idx].ts, price: oldAnchor.price, i: idx, pivot: oldAnchor.pivot,
      };
    }
    state.linesDirty = true;
    ts.applyOptions({ timeVisible: isIntraday(), secondsVisible: false });
    const data = bars.map((b) => ({ time: chartTime(b), open: b.o, high: b.h, low: b.l, close: b.c }));
    state.candle.setData(data);
    state.volume.setData(bars.map((b) => ({ time: chartTime(b), value: b.v, color: b.c >= b.o ? 'rgba(38,166,154,.35)' : 'rgba(239,83,80,.35)' })));
    if (resetView || !oldRange || oldRange.from == null || oldRange.to == null) {
      ts.fitContent();
    } else {
      try { ts.setVisibleTimeRange(oldRange); } catch (e) { ts.fitContent(); }
    }
    applyProjection();
    if (loading) loading.hidden = true;
    if (status) status.textContent = `${bars.length} شمعة`;
    startLive();
    updatePanel(); renderSettings(); renderDrawings();
    if (state.aiActive) runAiDraw(); else requestAnimationFrame(draw);
  }

  // ---------- AI auto-drawing expert ----------
  // Local rule-based engine that behaves like a professional trader across four schools:
  // astronomical (aspects/stations), time (SQ9 / time squares), price (SMC), and wave (harmonics/fan).
  const AI_PRIORITY = { harmonic: 0, gpl: 1, squaring: 2, smc: 3, fan: 4, sq9: 5 };

  function aiFeatures() {
    const a = state.analysis;
    const bars = state.bars;
    const last = bars[bars.length - 1] || { c: 0 };
    const ref = bars[Math.max(0, bars.length - 60)] || last;
    const change = ref.c ? (last.c - ref.c) / ref.c : 0;
    const trend = change > 0.012 ? 'up' : change < -0.012 ? 'down' : 'range';
    const atrPct = last.c ? a.atr / last.c : 0;
    return {
      a, bars, last, trend, atrPct, change,
      aspects: currentAspectLevels(),
      anchor: state.analysis.defaultAnchor,
    };
  }

  function aiPlan() {
    const f = aiFeatures();
    const a = f.a;
    const scores = {};
    const notes = {};

    // astronomical school
    const aspCount = f.aspects.length;
    scores.gpl = (aspCount >= 2 ? 4 : aspCount === 1 ? 2 : 0) + (f.trend !== 'range' ? 1 : 0);
    notes.gpl = `فلكية: ${aspCount} أسبكت نشط${aspCount ? ' (' + f.aspects.slice(0, 3).map((x) => x.label).join(' · ') + ')' : ''}`;

    // time school
    const st = a.stations.length;
    scores.squaring = st >= 2 ? 2 + Math.min(3, st) : 0;
    notes.squaring = `زمنية: ${st} محطة كوكبية (SD / SR)`;
    scores.sq9 = (f.anchor ? 2 : 0) + Math.max(0, Math.min(3, Math.round(f.atrPct * 60)));
    notes.sq9 = `زمنية/سعرية: مربع 9 من المحور — ${FRAME_LABELS[state.frame] || state.frame}`;

    // price school
    const s = a.smc || {};
    scores.smc = (s.dir && s.dir !== 'range' ? 2 : 0) + (s.bos ? 2 : 0) + (s.choch ? 1 : 0) + ((s.fvg || []).length ? 1 : 0);
    notes.smc = `سعرية: اتجاه ${s.dir === 'up' ? 'صاعد' : s.dir === 'down' ? 'هابط' : 'محايد'}${s.bos ? ' مع BOS' : ''} · ${(s.fvg || []).length} FVG`;

    // wave school
    scores.fan = (f.trend !== 'range' ? 3 : 1) + (a.mainPivot ? 1 : 0) + (f.atrPct > 0.035 ? 1 : 0);
    notes.fan = `موجية/زمنية: مروحة ${f.trend === 'up' ? 'صاعدة' : f.trend === 'down' ? 'هابطة' : 'جانبية'} بزوايا متوازنة مع التقلب`;
    scores.harmonic = a.harmonic ? 6 : 0;
    notes.harmonic = a.harmonic ? `موجية: نمط ${a.harmonic.name} مع منطقة PRZ` : 'موجية: لا يوجد نمط هارموني مؤكد حاليًا';

    let picked = Object.keys(scores)
      .filter((k) => scores[k] >= 2)
      .sort((x, y) => scores[y] - scores[x] || AI_PRIORITY[x] - AI_PRIORITY[y])
      .slice(0, 4);
    if (picked.length < 2) picked = ['fan', 'sq9'].filter((k) => !picked.includes(k)).concat(picked).slice(0, 2);
    if (a.harmonic && !picked.includes('harmonic')) picked.unshift('harmonic');

    const cfg = {};
    const volHigh = f.atrPct > 0.03;
    if (picked.includes('sq9')) cfg.sq9 = { step: volHigh ? 90 : 45, levels: Math.max(4, Math.min(10, 4 + Math.round(f.atrPct * 30))), timeSquares: true };
    if (picked.includes('squaring')) cfg.squaring = { lookback: Math.max(180, Math.min(520, f.bars.length)), stations: true, trend: true };
    if (picked.includes('smc')) cfg.smc = { swing: f.bars.length > 1000 ? 4 : 3, bosLookback: Math.max(80, Math.min(260, f.bars.length)), showOB: true, showFVG: true, maxFVG: 4 };
    if (picked.includes('fan')) {
      const angles = f.trend === 'up' ? ['1×1', '2×1', '4×1', '8×1', '1×2']
        : f.trend === 'down' ? ['1×1', '1×2', '1×4', '1×8', '2×1']
          : ['1×1', '2×1', '1×2'];
      cfg.fan = { angles, width: 1 };
    }
    if (picked.includes('harmonic') && a.harmonic) {
      const patterns = state.cfg.harmonic.patterns.slice();
      if (!patterns.includes(a.harmonic.name)) patterns.push(a.harmonic.name);
      cfg.harmonic = { patterns, tolerance: 6, showPRZ: true };
    }
    if (picked.includes('gpl')) cfg.gpl = { showPlanets: true, confluence: true, labels: true, orb: 3 };

    const list = picked.map((k) => `<div class="ai-reason"><b>${TOOL_NAMES[k]}</b><span>${notes[k]}</span></div>`).join('');
    const text = `<div class="ai-summary">حللت ${f.bars.length} شمعة على <b>${FRAME_LABELS[state.frame] || state.frame}</b> · الاتجاه <b>${f.trend === 'up' ? 'صاعد ↑' : f.trend === 'down' ? 'هابط ↓' : 'محايد ↔'}</b> · تقلب <b>${(f.atrPct * 100).toFixed(1)}%</b></div>${list}<p class="ai-note">رسم تلقائي بمحور ${f.anchor ? 'أقرب نقطة محورية' : 'آخر شمعة'} — اضغط الزر مرة تانية للإلغاء.</p>`;
    return { tools: picked, cfg, text };
  }

  function refreshAiButton() {
    const b = $('ai-draw');
    if (!b) return;
    b.setAttribute('aria-pressed', state.aiActive ? 'true' : 'false');
    b.textContent = state.aiActive ? '🤖 إلغاء الرسم الذكي' : '🤖 رسم ذكي تلقائي';
  }

  function syncToolButtons() {
    document.querySelectorAll('.tool-toggle').forEach((b) => {
      b.setAttribute('aria-pressed', state.tools[b.dataset.tool] ? 'true' : 'false');
    });
  }

  function defaultAiText() {
    return 'اضغط <b>«رسم ذكي تلقائي»</b> ليحلل النموذج السوق ويختار أنسب المدارس (فلكية، زمنية، سعرية، موجية) ويرسمها فورًا.';
  }

  function runAiDraw() {
    if (!state.bars.length) return;
    const plan = aiPlan();
    Object.keys(state.tools).forEach((k) => { state.tools[k] = plan.tools.includes(k); });
    for (const tool of Object.keys(plan.cfg)) Object.assign(state.cfg[tool], plan.cfg[tool]);
    if (state.analysis.defaultAnchor) state.anchor = { ...state.analysis.defaultAnchor };
    state.settingsTool = plan.tools[0] || null;
    state.aiActive = true;
    state.linesDirty = true;
    saveCfg();
    syncToolButtons();
    refreshAiButton();
    $('ai-insight').innerHTML = plan.text;
    updatePanel(); renderSettings(); draw();
  }

  function clearLayers() {
    Object.keys(state.tools).forEach((k) => { state.tools[k] = false; });
    state.anchor = null; state.settingsTool = null; state.aiActive = false;
    state.linesDirty = true;
    syncToolButtons();
    refreshAiButton();
    $('ai-insight').innerHTML = defaultAiText();
    updatePanel(); renderSettings(); draw();
  }

  // ---------- chart engine router: Ghannamo / TradingView Widget / Charting Library ----------
  let tvScriptPromise = null;
  function loadScript(src) {
    if (tvScriptPromise) return tvScriptPromise;
    tvScriptPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src; s.async = true;
      s.onload = resolve;
      s.onerror = () => reject(new Error('تعذّر تحميل tv.js'));
      document.head.appendChild(s);
    });
    return tvScriptPromise;
  }
  function hasProAdapter() {
    return !!(window.GHANNAMO_TV_PRO_ADAPTER && typeof window.GHANNAMO_TV_PRO_ADAPTER.create === 'function');
  }
  function proDatafeed() {
    return {
      onReady: (cb) => cb({ supported_resolutions: Object.keys(TV_INTERVAL) }),
      resolveSymbol: (symbol, cb) => cb({
        name: symbol, full_name: symbol, description: PM[state.key].label,
        type: 'crypto', session: '24x7', timezone: 'Etc/UTC',
        ticker: symbol, minmov: 1, pricescale: 100, has_intraday: true,
        supported_resolutions: Object.keys(TV_INTERVAL),
      }),
      getBars: async (_symbolInfo, _resolution, _from, _to, cb) => {
        const { bars } = await getBars();
        cb(bars.map((b) => ({
          time: typeof chartTime(b) === 'number' ? chartTime(b) * 1000 : new Date(b.t + 'T00:00:00Z').getTime(),
          open: b.o, high: b.h, low: b.l, close: b.c, volume: b.v,
        })), { noData: false });
      },
      subscribeBars: () => {},
      unsubscribeBars: () => {},
    };
  }
  function proLocked(reason) {
    const host = $('tv-pro-host');
    host.innerHTML = `<div class="pro-lock">
      <h3>🔒 TradingView Charting Library</h3>
      <p>المكتبة دي مش open-source ومحتاجة ترخيص رسمي من TradingView. المحرك جهّز <code>Datafeed</code> من Binance، بس لازم تضيف ملفات المكتبة المرخّصة وتضبط <code>window.GHANNAMO_TV_PRO_ADAPTER</code> قبل تفعيل الوضع ده.</p>
      ${reason ? `<p>${reason}</p>` : ''}
      <button class="mini-btn" id="pro-fallback" type="button">افتح وضع تريدفيو بدلًا منه</button>
    </div>`;
  }
  function mountWidget() {
    const host = $('tv-widget-host');
    const sig = `${state.key}|${state.frame}`;
    if (state.widgetSig === sig && host.dataset.mounted === '1') return;
    state.widgetSig = sig;
    host.dataset.mounted = '1';
    host.innerHTML = '<div id="tradingview_chart" style="height:100%;width:100%"></div>';
    loadScript('https://s3.tradingview.com/tv.js').then(() => {
      if (!window.TradingView || !window.TradingView.widget) throw new Error('TradingView widget غير متاح');
      if ($('tv-widget-host').hidden) return;
      state.widget = new window.TradingView.widget({
        container_id: 'tradingview_chart',
        width: '100%', height: '100%', autosize: true,
        symbol: TV_SYMBOL[state.key] || 'BINANCE:BTCUSDT',
        interval: TV_INTERVAL[state.frame] || 'D',
        timezone: 'Etc/UTC', theme: 'dark', style: '1', locale: 'ar',
        toolbar_bg: '#0d1224', enable_publishing: false,
        hide_top_toolbar: false, hide_legend: false,
        save_image: true,
      });
    }).catch((err) => {
      host.innerHTML = `<div class="tv-fallback"><strong>تعذّر تحميل شارت تريدفيو</strong>
        <p>${err.message}. تأكد من الاتصال بالإنترنت، أو ارجع لوضع غنامو اللي بيشتغل بدون إنترنت.</p>
        <button class="mini-btn" id="tv-retry" type="button">إعادة المحاولة</button></div>`;
    });
  }
  function mountPro() {
    const host = $('tv-pro-host');
    if (!hasProAdapter()) { proLocked(); return; }
    host.innerHTML = '<div id="tv-pro-chart" style="height:100%;width:100%"></div>';
    try {
      window.GHANNAMO_TV_PRO_ADAPTER.create({
        container: 'tv-pro-chart',
        symbol: TV_SYMBOL[state.key] || 'BINANCE:BTCUSDT',
        interval: TV_INTERVAL[state.frame] || 'D',
        datafeed: proDatafeed(),
      });
    } catch (err) { proLocked(String(err.message || err)); }
  }
  function setMode(mode, opts = {}) {
    if (!['ghannamo', 'tv-widget', 'tv-pro'].includes(mode)) mode = 'ghannamo';
    state.viewMode = mode;
    document.querySelectorAll('#mode-switch button').forEach((b) => {
      const on = b.dataset.mode === mode;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    const isGh = mode === 'ghannamo';
    $('chart').hidden = !isGh;
    $('overlay').hidden = !isGh;
    $('drawing-tools').hidden = !isGh;
    $('tv-widget-host').hidden = mode !== 'tv-widget';
    $('tv-pro-host').hidden = mode !== 'tv-pro';
    $('chart-wrap').classList.toggle('drawing', isGh && state.drawTool !== 'cursor');
    const hints = {
      ghannamo: 'وضع غنامو: كل طبقاتنا + الرسم الذكي + لايف Binance',
      'tv-widget': 'وضع تريدفيو: أدوات رسم أصلية ولايف من TradingView — ارجع لغنامو للطبقات الفلكية',
      'tv-pro': hasProAdapter() ? 'وضع برو: Charting Library مع Datafeed من Binance' : 'وضع برو مقفول: يحتاج ترخيص TradingView — افتح وضع تريدفيو من البطاقة',
    };
    $('mode-hint').textContent = opts.reason || hints[mode];
    try { localStorage.setItem(VIEW_KEY, mode); } catch (e) { /* ignore */ }
    if (isGh) {
      requestAnimationFrame(() => {
        try { state.chart.applyOptions({ autoSize: true }); } catch (e) { /* ignore */ }
        sizeCanvas(); draw();
      });
      startLive();
    } else if (mode === 'tv-widget') {
      // Keep the Binance socket alive in the background so the shared header stays live.
      startLive();
      setDrawTool('cursor');
      mountWidget();
    } else {
      stopLive();
      setDrawTool('cursor');
      mountPro();
    }
    renderBridge();
    publishBus();
    syncHash();
  }
  // ---------- smart link between Ghannamo and the TradingView widget ----------
  function tvUrl() {
    const sym = TV_SYMBOL[state.key] || 'BINANCE:BTCUSDT';
    const itv = TV_INTERVAL[state.frame] || 'D';
    return `https://www.tradingview.com/chart/?symbol=${encodeURIComponent(sym)}&interval=${encodeURIComponent(itv)}`;
  }
  function busSnapshot() {
    const last = state.bars[state.bars.length - 1] || {};
    const el = $('ai-insight');
    return {
      mode: state.viewMode, symbol: state.key, tvSymbol: TV_SYMBOL[state.key],
      frame: state.frame, tvInterval: TV_INTERVAL[state.frame],
      modeLabel: state.mode, unit: state.unit, anchor: state.anchor ? { ...state.anchor } : null,
      layers: { ...state.tools }, aiActive: state.aiActive,
      insight: el ? el.textContent.trim() : '', lastPrice: last.c || null,
      live: state.liveStatus, template: state.cfg.gpl.template,
      drawings: currentDrawings().map((d) => ({ tool: d.tool, t: d.a.t, price: d.a.price })),
      aspects: currentAspectLevels().map((a) => ({ label: a.label, price: a.price, angle: a.angle, cycles: a.cycles })),
    };
  }
  function publishBus() {
    try { if (window.GHANNAMO_BUS) window.GHANNAMO_BUS.state = busSnapshot(); } catch (e) { /* ignore */ }
  }
  function openTv() {
    const url = tvUrl();
    const btn = $('bridge-open-tv');
    if (btn) btn.dataset.url = url;
    try { if (window.open) window.open(url, '_blank', 'noopener,noreferrer'); } catch (e) { /* popup blocked */ }
    return url;
  }
  function renderBridge() {
    const bridge = $('widget-bridge');
    if (!bridge) return;
    const show = state.viewMode === 'tv-widget';
    bridge.hidden = !show;
    if (!show) { publishBus(); return; }
    const snap = busSnapshot();
    const ctx = $('bridge-context');
    if (ctx) ctx.textContent = `${snap.tvSymbol} · ${snap.frame} · ${snap.layers.gpl ? 'GPL' : 'بدون طبقات'} · ${snap.drawings.length} رسم · ${fmt(snap.lastPrice)}`;
    const list = $('bridge-drawings');
    if (list) list.innerHTML = snap.drawings.length
      ? snap.drawings.slice(-6).map((d) => `<span class="bridge-chip">${DRAW_NAMES[d.tool] || d.tool} · ${String(d.t).slice(0, 10)}</span>`).join('')
      : '<span class="muted">لا توجد رسوم غنامو محفوظة لهذا السوق والإطار</span>';
    const btn = $('bridge-open-tv');
    if (btn) btn.dataset.url = tvUrl();
    publishBus();
  }
  function applyGhannamoFromWidget() {
    ensureGhannamo();
    if (!state.aiActive) runAiDraw();
  }

  function autoMode() {
    if (hasProAdapter()) {
      setMode('tv-pro', { reason: 'اختيار تلقائي: ترخيص برو متاح — شغّلنا Charting Library ببيانات Binance' });
      return;
    }
    const manual = currentDrawings().length;
    const layers = Object.values(state.tools).some(Boolean);
    if (manual && !layers) setMode('tv-widget', { reason: 'اختيار تلقائي: عندك رسوم يدوية — فتحنا تريدفيو لأدوات الرسم الأصلية' });
    else setMode('ghannamo', { reason: 'اختيار تلقائي: طبقات غنامو/الذكاء هي الأنسب للتحليل الفلكي والزمني' });
  }
  function ensureGhannamo() {
    if (state.viewMode === 'ghannamo') return;
    setMode('ghannamo', { reason: 'تم الرجوع لوضع غنامو لتطبيق الطبقة' });
  }

  // ---------- Binance live stream ----------
  function liveSymbol() { return (PM[state.key] || {}).code || `${state.key.toUpperCase()}USDT`; }
  function startLive() {
    stopLive();
    if (!LIVE_ENABLED || !state.bars.length || typeof WebSocket === 'undefined') return;
    if (!['ghannamo', 'tv-widget'].includes(state.viewMode)) return;
    const stream = `${liveSymbol().toLowerCase()}@kline_${BINANCE_STREAM_INTERVAL[state.frame] || '1m'}`;
    try {
      state.ws = new WebSocket(`wss://stream.binance.com:9443/ws/${stream}`);
      state.ws.onopen = () => { state.liveStatus = 'live'; updateLiveBadge(); };
      state.ws.onmessage = (ev) => {
        try {
          const m = JSON.parse(ev.data);
          if (m.e !== 'kline' || !m.k || String(m.k.s).toUpperCase() !== liveSymbol().toUpperCase()) return;
          const k = m.k, ts = Math.floor(k.t / 1000);
          const last = state.bars[state.bars.length - 1];
          if (!last || ts < last.ts) return;
          if (state.frame === '1W' && ts !== last.ts) return;
          const t = ['1D', '1W'].includes(state.frame)
            ? new Date(k.t).toISOString().slice(0, 10)
            : new Date(k.t).toISOString().slice(0, 16);
          const bar = { t, ts, o: +k.o, h: +k.h, l: +k.l, c: +k.c, v: +k.v };
          if (ts === last.ts) state.bars[state.bars.length - 1] = bar;
          else { state.bars.push(bar); if (state.bars.length > 6000) state.bars.shift(); }
          $('price-pill').textContent = `${liveSymbol()} ${fmt(bar.c)}`;
          state.analysis = analyze(state.bars);
          state.linesDirty = true;
          publishBus();
          if (state.viewMode === 'ghannamo') {
            state.candle.update({ time: chartTime(bar), open: bar.o, high: bar.h, low: bar.l, close: bar.c });
            state.volume.update({ time: chartTime(bar), value: bar.v, color: bar.c >= bar.o ? 'rgba(38,166,154,.35)' : 'rgba(239,83,80,.35)' });
            requestAnimationFrame(draw);
          } else {
            renderBridge();
          }
        } catch (err) { /* malformed frame — ignore */ }
      };
      state.ws.onerror = () => { state.liveStatus = 'offline'; updateLiveBadge(); };
      state.ws.onclose = () => { state.liveStatus = 'offline'; updateLiveBadge(); };
    } catch (err) { state.liveStatus = 'offline'; updateLiveBadge(); }
  }
  function stopLive() {
    if (state.ws) { try { state.ws.close(); } catch (err) { /* ignore */ } state.ws = null; }
    state.liveStatus = 'offline'; updateLiveBadge();
  }
  function updateLiveBadge() {
    const b = $('live-badge');
    if (b) b.hidden = state.liveStatus !== 'live' || !['ghannamo', 'tv-widget'].includes(state.viewMode);
  }

  function bind() {
    const sel = $('symbol');
    Object.keys(PC).forEach((k) => {
      const o = document.createElement('option');
      o.value = k; o.textContent = `${PM[k].label} (${PM[k].code})`;
      sel.appendChild(o);
    });
    sel.value = state.key;
    sel.addEventListener('change', () => {
      state.key = sel.value; state.cache = {}; syncHash(); loadSymbol();
      if (state.viewMode === 'tv-widget') { state.widgetSig = ''; mountWidget(); }
      if (state.viewMode === 'tv-pro') mountPro();
    });

    document.querySelectorAll('#timeframes button').forEach((b) => {
      b.addEventListener('click', () => {
        document.querySelectorAll('#timeframes button').forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        state.frame = b.dataset.frame;
        syncHash(); loadSymbol(false);
        if (state.viewMode === 'tv-widget') { state.widgetSig = ''; mountWidget(); }
        if (state.viewMode === 'tv-pro') mountPro();
      });
    });

    document.querySelectorAll('#mode-switch button').forEach((b) => {
      b.addEventListener('click', () => setMode(b.dataset.mode));
    });
    const templates = $('template-pills');
    if (templates) templates.addEventListener('click', (e) => {
      const id = e.target.dataset && e.target.dataset.template;
      if (id) applyTemplate(id);
    });
    const bridgeApply = $('bridge-apply');
    if (bridgeApply) bridgeApply.addEventListener('click', applyGhannamoFromWidget);
    const bridgeOpen = $('bridge-open-tv');
    if (bridgeOpen) bridgeOpen.addEventListener('click', openTv);
    const openTvBtn = $('open-tv');
    if (openTvBtn) openTvBtn.addEventListener('click', openTv);
    $('auto-mode').addEventListener('click', autoMode);
    document.querySelectorAll('#drawing-tools button').forEach((b) => {
      b.addEventListener('click', () => setDrawTool(b.dataset.draw));
    });
    state.canvas.addEventListener('pointerdown', onDrawDown);
    state.canvas.addEventListener('pointermove', onDrawMove);
    state.canvas.addEventListener('pointerup', onDrawUp);
    state.canvas.addEventListener('pointercancel', onDrawUp);
    $('clear-drawings').addEventListener('click', () => {
      state.drawings[currentDrawKey()] = [];
      saveDrawings(); renderDrawings(); draw();
    });
    $('drawings-list').addEventListener('click', (e) => {
      const i = e.target.dataset.delDraw;
      if (i == null) return;
      currentDrawings().splice(Number(i), 1);
      saveDrawings(); renderDrawings(); draw();
    });
    $('tv-pro-host').addEventListener('click', (e) => {
      if (e.target.id === 'pro-fallback') setMode('tv-widget');
    });
    $('tv-widget-host').addEventListener('click', (e) => {
      if (e.target.id === 'tv-retry') { state.widgetSig = ''; $('tv-widget-host').dataset.mounted = ''; mountWidget(); }
    });

    $('frame-mode').addEventListener('change', (e) => {
      state.mode = e.target.value;
      state.analysis = analyze(state.bars);
      state.linesDirty = true; updatePanel(); draw();
    });
    $('unit').addEventListener('input', (e) => {
      const v = parseFloat(e.target.value);
      if (v > 0) { state.unit = v; state.autoUnit = false; state.linesDirty = true; updatePanel(); draw(); }
    });
    $('reset-unit').addEventListener('click', () => {
      state.unit = (PM[state.key] || {}).unit || 10; state.autoUnit = true;
      state.linesDirty = true; $('unit').value = state.unit; updatePanel(); draw();
    });
    $('clear-all').addEventListener('click', clearLayers);
    $('ai-draw').addEventListener('click', () => {
      ensureGhannamo();
      if (state.aiActive) clearLayers();
      else runAiDraw();
    });
    $('reset-settings').addEventListener('click', () => {
      state.cfg = JSON.parse(JSON.stringify(CFG_DEFAULT));
      try { localStorage.removeItem(CFG_KEY); } catch (e) { /* private mode */ }
      saveCfg();
      applyProjection();
      state.analysis = analyze(state.bars);
      state.linesDirty = true;
      updatePanel(); renderSettings(); draw();
    });

    document.querySelectorAll('.tool-toggle').forEach((btn) => {
      btn.addEventListener('click', () => {
        ensureGhannamo();
        const tool = btn.dataset.tool;
        state.tools[tool] = !state.tools[tool];
        state.aiActive = false;
        state.linesDirty = true;
        syncToolButtons();
        refreshAiButton();
        if (state.tools[tool]) state.settingsTool = tool;
        else if (state.settingsTool === tool) state.settingsTool = Object.keys(state.tools).find((k) => state.tools[k]) || null;
        updatePanel(); renderSettings(); draw();
      });
    });
    document.querySelectorAll('.tool-gear').forEach((btn) => {
      btn.addEventListener('click', () => {
        ensureGhannamo();
        state.settingsTool = btn.dataset.gear;
        state.aiActive = false;
        if (!state.tools[state.settingsTool]) {
          state.tools[state.settingsTool] = true;
          state.linesDirty = true;
          syncToolButtons();
        }
        refreshAiButton();
        updatePanel(); renderSettings(); draw();
      });
    });
    $('settings-tabs').addEventListener('click', (e) => {
      const t = e.target.dataset.settingsTab;
      if (!t) return;
      state.settingsTool = t; renderSettings();
    });
    const box = $('tool-settings');
    box.addEventListener('input', onCfgChange);
    box.addEventListener('change', onCfgChange);
  }

  function boot() {
    if (!LWC || !Object.keys(PC).length) {
      document.body.innerHTML = '<p style="padding:30px;color:#f87171">تعذّر تحميل البيانات.</p>';
      return;
    }
    document.querySelectorAll('#timeframes button').forEach((b) => {
      b.classList.toggle('active', b.dataset.frame === state.frame);
    });
    window.GHANNAMO_BUS = {
      state: null,
      snapshot() { return busSnapshot(); },
      showAspect,
      apply: applyGhannamoFromWidget,
      openTv,
      templates: TEMPLATES.map((t) => t.id),
    };
    initChart(); bind(); refreshAiButton(); renderSettings(); renderTemplates(); renderDrawings();
    setMode(state.viewMode);
    loadSymbol(true);
    syncHash();
  }
  boot();
})();
