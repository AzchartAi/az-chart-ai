import { chromium } from 'playwright';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const boards = ['board-motion', 'board-chart', 'board-system'];

const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
for (const name of boards) {
  const page = await browser.newPage({ viewport: { width: 1500, height: 1000 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`file://${path.join(dir, `${name}.html`)}`, { waitUntil: 'load' });
  await page.waitForTimeout(600);
  const out = path.join(dir, `${name}.png`);
  await page.screenshot({ path: out, fullPage: true });
  console.log(`${name}.png errors=${errors.length}`);
  if (errors.length) console.log(errors);
  await page.close();
}
await browser.close();
