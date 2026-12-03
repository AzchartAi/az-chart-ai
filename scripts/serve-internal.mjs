import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const token = process.env.AZ_INTERNAL_TOKEN || crypto.randomBytes(18).toString('hex');
const host = '127.0.0.1';
const port = Number(process.env.AZ_INTERNAL_PORT || 8099);

const allow = new Set([
  'docs/video-research/VIDEO-ANALYSIS.md',
  'docs/video-research/PLATFORM-RULES.md',
  'docs/video-research/YbEVE9zOoNE.live.ar.json',
  'docs/video-research/thumbs/LsRNR2MTIP8.webp',
  'docs/video-research/thumbs/Dj_tNtzINjM.webp',
  'docs/video-research/thumbs/YbEVE9zOoNE.webp',
  'docs/video-research/thumbs/lOBy3WL34DY.webp',
  'web/public/data/research.json',
]);

const views = {
  analysis: { title: 'Video Analysis', files: ['docs/video-research/VIDEO-ANALYSIS.md'] },
  rules: { title: 'Platform Rules', files: ['docs/video-research/PLATFORM-RULES.md'] },
  transcript: { title: 'Live Transcript', files: ['docs/video-research/YbEVE9zOoNE.live.ar.json'] },
  frames: { title: 'Video Thumbnails', files: [], images: [
    '/internal/file/docs/video-research/thumbs/LsRNR2MTIP8.webp',
    '/internal/file/docs/video-research/thumbs/Dj_tNtzINjM.webp',
    '/internal/file/docs/video-research/thumbs/YbEVE9zOoNE.webp',
    '/internal/file/docs/video-research/thumbs/lOBy3WL34DY.webp',
  ] },
  research: { title: 'Research JSON', files: ['web/public/data/research.json'] },
};

const send = (res, status, body, type = 'text/plain; charset=utf-8') => {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(body);
};
const authorized = (req) => req.headers['x-az-token'] === token;

http.createServer((req, res) => {
  const u = new URL(req.url, `http://${host}:${port}`);
  if (u.pathname === '/' || u.pathname === '/internal/') {
    return send(res, 200, fs.readFileSync(path.join(root, 'internal/index.html')), 'text/html; charset=utf-8');
  }
  if (u.pathname === '/internal/app.js') {
    return send(res, 200, fs.readFileSync(path.join(root, 'internal/app.js')), 'text/javascript; charset=utf-8');
  }
  const fileMatch = u.pathname.match(/^\/internal\/file\/(.+)$/);
  if (fileMatch) {
    if (!authorized(req)) return send(res, 401, 'unauthorized');
    const rel = decodeURIComponent(fileMatch[1]);
    if (!allow.has(rel)) return send(res, 403, 'forbidden');
    const ext = path.extname(rel);
    const type = ext === '.webp' ? 'image/webp' : ext === '.json' ? 'application/json' : 'text/plain; charset=utf-8';
    return send(res, 200, fs.readFileSync(path.join(root, rel)), type);
  }
  const api = u.pathname.match(/^\/internal\/api\/(\w+)$/);
  if (api) {
    if (!authorized(req)) return send(res, 401, 'unauthorized');
    const view = views[api[1]];
    if (!view) return send(res, 404, 'not found');
    const parts = (view.files || []).map((rel) => {
      if (!allow.has(rel)) return '';
      return `\n\n===== ${rel} =====\n` + fs.readFileSync(path.join(root, rel), 'utf8');
    });
    return send(res, 200, JSON.stringify({ title: view.title, text: parts.join(''), images: view.images || [] }), 'application/json; charset=utf-8');
  }
  send(res, 404, 'not found');
}).listen(port, host, () => {
  console.log(`AZ Internal Research: http://${host}:${port}/`);
  console.log(`AZ_INTERNAL_TOKEN=${token}`);
});
