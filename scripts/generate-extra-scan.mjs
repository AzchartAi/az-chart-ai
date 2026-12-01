import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const PUBLIC = path.join(ROOT, 'web', 'public', 'data');
const KEYS = ['eurusd', 'gbpusd', 'usdjpy', 'aapl', 'nvda', 'tsla'];
const meta = JSON.parse(fs.readFileSync(path.join(PUBLIC, 'meta.json'), 'utf8'));

for (const key of KEYS) {
  const file = path.join(PUBLIC, 'scan', `${key}.json`);
  if (!fs.existsSync(file)) {
    const bars = JSON.parse(fs.readFileSync(path.join(PUBLIC, 'tf', key, '1D.json'), 'utf8')).bars || [];
    fs.writeFileSync(file, JSON.stringify({
      symbol: key,
      source: 'Indicative · historical fixture · not live',
      bars: bars.slice(-366),
      setups: [],
    }));
  }
}
console.log('scan fixtures ready');
