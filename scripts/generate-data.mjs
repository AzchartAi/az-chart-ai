import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as Astro from 'astronomy-engine';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DATA = path.join(ROOT, 'data');
fs.mkdirSync(DATA, { recursive: true });

const SYMBOLS = [
  ['gold', 'GC=F', 'الذهب', 'XAUUSD'],
  ['silver', 'SI=F', 'الفضة', 'XAGUSD'],
  ['oil', 'CL=F', 'النفط', 'WTI'],
  ['sp500', '^GSPC', 'S&P 500', 'SPX'],
  ['nasdaq', '^NDX', 'ناسداك 100', 'NDX'],
  ['dow', '^DJI', 'داو جونز', 'DJI'],
  ['eurusd', 'EURUSD=X', 'يورو/دولار', 'EURUSD'],
  ['gbpusd', 'GBPUSD=X', 'جنيه/دولار', 'GBPUSD'],
  ['usdjpy', 'USDJPY=X', 'دولار/ين', 'USDJPY'],
  ['btc', 'BTC-USD', 'بيتكوين', 'BTCUSD'],
  ['eth', 'ETH-USD', 'إيثيريوم', 'ETHUSD'],
  ['sol', 'SOL-USD', 'سولانا', 'SOLUSD'],
  ['tsla', 'TSLA', 'تسلا', 'TSLA'],
];

const BODIES = {
  Mercury: Astro.Body.Mercury,
  Venus: Astro.Body.Venus,
  Mars: Astro.Body.Mars,
  Jupiter: Astro.Body.Jupiter,
  Saturn: Astro.Body.Saturn,
  Sun: Astro.Body.Sun,
};

function priceUnit(price) {
  if (!(price > 0)) return 1;
  const raw = price / 360;
  return Math.pow(10, Math.round(Math.log10(raw)));
}

async function fetchYahoo(symbol) {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=2y&interval=1d`;
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!res.ok) throw new Error(`${res.status} ${symbol}`);
  const j = await res.json();
  const r = j?.chart?.result?.[0];
  if (!r) throw new Error(`no result ${symbol}`);
  const q = r.indicators.quote[0];
  const bars = [];
  for (let i = 0; i < r.timestamp.length; i++) {
    const o = q.open[i], h = q.high[i], l = q.low[i], c = q.close[i];
    if ([o, h, l, c].some((v) => v == null || !isFinite(v))) continue;
    bars.push({
      t: new Date(r.timestamp[i] * 1000).toISOString().slice(0, 10),
      o: +o.toFixed(5), h: +h.toFixed(5), l: +l.toFixed(5), c: +c.toFixed(5),
      v: Math.round(q.volume?.[i] || 0),
    });
  }
  return bars;
}

function planetSnapshot(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const t = Astro.MakeTime(new Date(Date.UTC(y, m - 1, d, 12, 0, 0)));
  const out = { geo: {}, helio: {} };
  for (const [name, body] of Object.entries(BODIES)) {
    const gv = Astro.GeoVector(body, t, true);
    out.geo[name] = +Astro.Ecliptic(gv).elon.toFixed(3);
    if (name !== 'Sun') out.helio[name] = +Astro.EclipticLongitude(body, t).toFixed(3);
  }
  out.geo.Moon = +Astro.Ecliptic(Astro.GeoMoon(t)).elon.toFixed(3);
  return out;
}

async function main() {
  const prices = {};
  const meta = {};
  for (const [key, symbol, label, code] of SYMBOLS) {
    try {
      const bars = await fetchYahoo(symbol);
      if (!bars.length) throw new Error('empty');
      const last = bars[bars.length - 1];
      prices[key] = bars;
      meta[key] = { symbol, label, code, last: last.c, unit: priceUnit(last.c), count: bars.length, from: bars[0].t, to: last.t };
      console.log(`OK ${key.padEnd(8)} ${bars.length} bars  last=${last.c}  unit=${meta[key].unit}`);
    } catch (e) {
      console.log(`FAIL ${key} :: ${e.message}`);
    }
  }

  // one shared date axis for the ephemeris (union of all price dates)
  const dates = [...new Set(Object.values(prices).flatMap((b) => b.map((x) => x.t)))].sort();
  console.log(`Ephemeris dates: ${dates.length}`);
  const planets = {};
  for (const date of dates) planets[date] = planetSnapshot(date);

  const pricesJs = `window.GC_PRICES = ${JSON.stringify(prices)};\nwindow.GC_META = ${JSON.stringify(meta)};\n`;
  const planetsJs = `window.GC_PLANETS = ${JSON.stringify(planets)};\n`;
  fs.writeFileSync(path.join(DATA, 'prices.js'), pricesJs);
  fs.writeFileSync(path.join(DATA, 'planets.js'), planetsJs);
  fs.writeFileSync(path.join(DATA, 'prices.json'), JSON.stringify({ meta, prices }, null, 2));
  fs.writeFileSync(path.join(DATA, 'planets.json'), JSON.stringify(planets, null, 2));
  console.log('Wrote data files');
}

main().catch((e) => { console.error(e); process.exit(1); });
