import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as Astro from 'astronomy-engine';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WEB = path.resolve(HERE, '..');
const LEGACY = path.resolve(WEB, '..');
const PUBLIC = path.join(WEB, 'public', 'data');

fs.mkdirSync(PUBLIC, { recursive: true });

function readWindowGlobal(file, name) {
  const src = fs.readFileSync(path.join(LEGACY, 'data', file), 'utf8');
  const match = src.match(new RegExp(`window\\.${name}\\s*=\\s*([\\s\\S]*?);(?:\\s*window\\.|\\s*$)`));
  if (!match) throw new Error(`Cannot parse ${name} from ${file}`);
  return JSON.parse(match[1]);
}

const daily = readWindowGlobal('binance.js', 'GC_BINANCE_DAILY');
const meta = readWindowGlobal('binance.js', 'GC_BINANCE_META');

fs.writeFileSync(path.join(PUBLIC, 'binance.json'), JSON.stringify(daily));
fs.writeFileSync(path.join(PUBLIC, 'meta.json'), JSON.stringify(meta));

for (const symbol of Object.keys(daily)) {
  for (const frame of ['1m', '5m', '15m', '30m', '1h', '4h']) {
    const src = path.join(LEGACY, 'data', 'tf', symbol, `${frame}.json`);
    if (!fs.existsSync(src)) continue;
    const dst = path.join(PUBLIC, 'tf', symbol);
    fs.mkdirSync(dst, { recursive: true });
    fs.copyFileSync(src, path.join(dst, `${frame}.json`));
  }
}

const BODY = {
  Sun: Astro.Body.Sun,
  Earth: Astro.Body.Earth,
  Mercury: Astro.Body.Mercury,
  Venus: Astro.Body.Venus,
  Mars: Astro.Body.Mars,
  Jupiter: Astro.Body.Jupiter,
  Saturn: Astro.Body.Saturn,
  Uranus: Astro.Body.Uranus,
  Neptune: Astro.Body.Neptune,
  Pluto: Astro.Body.Pluto,
};

function lon(v) {
  const e = Astro.Ecliptic(v);
  return +((e.elon % 360) + 360) % 360;
}

function snapshot(date) {
  const [y, m, d] = date.split('-').map(Number);
  const t = Astro.MakeTime(new Date(Date.UTC(y, m - 1, d, 12, 0, 0)));
  const geo = {};
  const helio = {};
  for (const [name, body] of Object.entries(BODY)) {
    try {
      geo[name] = name === 'Moon' ? +lon(Astro.GeoMoon(t)).toFixed(3) : +lon(Astro.GeoVector(body, t, true)).toFixed(3);
    } catch { geo[name] = null; }
    try {
      const h = Astro.EclipticLongitude(body, t);
      helio[name] = Number.isFinite(h) ? +((h % 360) + 360) % 360 : null;
    } catch { helio[name] = null; }
  }
  helio.Sun = 0;
  // GeoVector(Earth) is degenerate from Earth; geocentric Earth is opposite the Sun.
  geo.Earth = +((geo.Sun + 180) % 360).toFixed(3);
  return { geo, helio };
}

const dates = [];
const start = Date.UTC(2024, 0, 1);
const end = Date.UTC(2027, 11, 31);
for (let ms = start; ms <= end; ms += 86400000) dates.push(new Date(ms).toISOString().slice(0, 10));

const planets = {};
for (const date of dates) planets[date] = snapshot(date);
fs.writeFileSync(path.join(PUBLIC, 'planets.json'), JSON.stringify(planets));

console.log(`Prepared ${Object.keys(daily).length} markets, ${dates.length} ephemeris days`);
