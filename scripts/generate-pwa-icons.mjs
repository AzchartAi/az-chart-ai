import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'web', 'public', 'icons');
fs.mkdirSync(outDir, { recursive: true });

const GOLD = [245, 158, 11];
const LIGHT_GOLD = [255, 214, 120];
const AMBER = [176, 106, 12];

const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
const byte = (value) => Math.max(0, Math.min(255, Math.round(value)));

function blend(png, x, y, color, alpha) {
  if (x < 0 || y < 0 || x >= png.width || y >= png.height || alpha <= 0) return;
  const i = (png.width * y + x) << 2;
  const a = clamp(alpha);
  png.data[i] = byte(png.data[i] * (1 - a) + color[0] * a);
  png.data[i + 1] = byte(png.data[i + 1] * (1 - a) + color[1] * a);
  png.data[i + 2] = byte(png.data[i + 2] * (1 - a) + color[2] * a);
  png.data[i + 3] = 255;
}

function makeCanvas(size) {
  const png = new PNG({ width: size, height: size });
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const nx = (x + 0.5 - size / 2) / (size / 2);
      const ny = (y + 0.5 - size / 2) / (size / 2);
      const vignette = clamp(Math.hypot(nx, ny) / 1.45);
      const sheen = clamp((1 - (nx + ny) / 2) * 0.12);
      const lift = (1 - vignette) * 1;
      const i = (size * y + x) << 2;
      png.data[i] = byte(5 + 8 * lift + 9 * sheen);
      png.data[i + 1] = byte(7 + 10 * lift + 7 * sheen);
      png.data[i + 2] = byte(11 + 21 * lift + 4 * sheen);
      png.data[i + 3] = 255;
    }
  }
  return png;
}

function disc(png, cx, cy, radius, color, alpha) {
  const minX = Math.floor(cx - radius - 1);
  const maxX = Math.ceil(cx + radius + 1);
  const minY = Math.floor(cy - radius - 1);
  const maxY = Math.ceil(cy + radius + 1);
  for (let y = minY; y <= maxY; y += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const distance = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      blend(png, x, y, color, alpha * clamp(radius + 0.5 - distance));
    }
  }
}

function ring(png, cx, cy, radius, halfWidth, color, alpha) {
  const reach = radius + halfWidth + 2;
  for (let y = Math.floor(cy - reach); y <= Math.ceil(cy + reach); y += 1) {
    for (let x = Math.floor(cx - reach); x <= Math.ceil(cx + reach); x += 1) {
      const distance = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      const coverage = clamp(1 - Math.abs(distance - radius) / halfWidth);
      blend(png, x, y, color, alpha * coverage);
    }
  }
}

function ellipseRing(png, cx, cy, rx, ry, halfWidth, color, alpha, rotation) {
  const cos = Math.cos(-rotation);
  const sin = Math.sin(-rotation);
  const reach = Math.max(rx, ry) + halfWidth + 2;
  for (let y = Math.floor(cy - reach); y <= Math.ceil(cy + reach); y += 1) {
    for (let x = Math.floor(cx - reach); x <= Math.ceil(cx + reach); x += 1) {
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      const lx = dx * cos - dy * sin;
      const ly = dx * sin + dy * cos;
      const distance = Math.hypot(lx / rx, ly / ry);
      const coverage = clamp(1 - (Math.abs(distance - 1) * Math.min(rx, ry)) / halfWidth);
      blend(png, x, y, color, alpha * coverage);
    }
  }
}

function segment(png, x1, y1, x2, y2, halfWidth, color, alpha) {
  const vx = x2 - x1;
  const vy = y2 - y1;
  const lengthSquared = vx * vx + vy * vy || 1;
  const margin = halfWidth + 2;
  for (let y = Math.floor(Math.min(y1, y2) - margin); y <= Math.ceil(Math.max(y1, y2) + margin); y += 1) {
    for (let x = Math.floor(Math.min(x1, x2) - margin); x <= Math.ceil(Math.max(x1, x2) + margin); x += 1) {
      const px = x + 0.5;
      const py = y + 0.5;
      const t = clamp(((px - x1) * vx + (py - y1) * vy) / lengthSquared);
      const distance = Math.hypot(px - (x1 + t * vx), py - (y1 + t * vy));
      blend(png, x, y, color, alpha * clamp(halfWidth + 0.5 - distance));
    }
  }
}

// Angular AZ monogram built only from geometric line segments.
function drawEmblem(png, size, span, halfWidth, color, alpha) {
  const px = (u) => size / 2 + u * span;
  const py = (v) => size / 2 + v * span;

  // A: apex and two feet, plus crossbar.
  segment(png, px(-0.34), py(0.30), px(0), py(-0.30), halfWidth, color, alpha);
  segment(png, px(0), py(-0.30), px(0.34), py(0.30), halfWidth, color, alpha);
  segment(png, px(-0.20), py(0.10), px(0.20), py(0.10), halfWidth * 0.85, color, alpha);

  // Z: angular stroke layered across the A.
  segment(png, px(-0.12), py(-0.28), px(0.27), py(-0.28), halfWidth * 0.8, color, alpha);
  segment(png, px(0.27), py(-0.28), px(-0.13), py(0.30), halfWidth * 0.8, color, alpha);
  segment(png, px(-0.13), py(0.30), px(0.27), py(0.30), halfWidth * 0.8, color, alpha);
}

function render(size, maskable = false) {
  const png = makeCanvas(size);
  const cx = size / 2;
  const cy = size / 2;
  const ringRadius = size * (maskable ? 0.29 : 0.38);
  const span = size * (maskable ? 0.56 : 0.68);

  // Ambient gold haze behind the emblem.
  disc(png, cx, cy, ringRadius * 1.05, AMBER, 0.18);

  // Gold ring / orbit.
  ring(png, cx, cy, ringRadius, size * 0.020, GOLD, 0.12);
  ring(png, cx, cy, ringRadius, size * 0.006, LIGHT_GOLD, 0.92);
  ring(png, cx, cy, ringRadius * 0.84, size * 0.003, GOLD, 0.30);
  ellipseRing(png, cx, cy, ringRadius * 1.12, ringRadius * 0.44, size * 0.004, GOLD, 0.55, -Math.PI / 5);

  // Monogram glow, then crisp gold strokes.
  drawEmblem(png, size, span, size * 0.022, GOLD, 0.16);
  drawEmblem(png, size, span, size * 0.010, LIGHT_GOLD, 0.98);

  // Orbit marker.
  const angle = -Math.PI / 5;
  disc(png, cx + Math.cos(angle) * ringRadius * 1.12, cy + Math.sin(angle) * ringRadius * 1.12, size * 0.014, LIGHT_GOLD, 0.95);

  return png;
}

const targets = [
  ['icon-192.png', 192, false],
  ['icon-512.png', 512, false],
  ['icon-512-maskable.png', 512, true],
];

for (const [name, size, maskable] of targets) {
  const file = path.join(outDir, name);
  fs.writeFileSync(file, PNG.sync.write(render(size, maskable)));
  console.log(`wrote ${path.relative(root, file)} (${size}x${size})`);
}
