import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WEB = path.resolve(HERE, '..');
const OUT = path.join(WEB, 'out');
const DEST = path.resolve(WEB, '..', 'app-next');

if (!fs.existsSync(OUT)) throw new Error('Run `npm run build` first');
fs.rmSync(DEST, { recursive: true, force: true });
fs.mkdirSync(DEST, { recursive: true });
fs.cpSync(OUT, DEST, { recursive: true });
console.log(`Copied static export to ${DEST}`);
