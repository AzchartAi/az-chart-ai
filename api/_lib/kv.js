/**
 * Tiny Vercel KV / Upstash REST client (no SDK dependency).
 * The browser never talks to KV directly; same-origin /api/sync does.
 */

function kvConfig() {
  const url = process.env.KV_REST_API_URL
    || process.env.UPSTASH_REDIS_REST_URL
    || process.env.KV_URL
    || '';
  const token = process.env.KV_REST_API_TOKEN
    || process.env.UPSTASH_REDIS_REST_TOKEN
    || process.env.KV_REST_API_READ_ONLY_TOKEN
    || '';
  return { url: url.replace(/\/$/, ''), token };
}

function kvConfigured() {
  const { url, token } = kvConfig();
  return Boolean(url && token);
}

async function pipeline(commands) {
  const { url, token } = kvConfig();
  if (!url || !token) {
    const err = new Error('KV_NOT_CONFIGURED');
    err.code = 'KV_NOT_CONFIGURED';
    throw err;
  }
  const res = await fetch(`${url}/pipeline`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(commands),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`KV_HTTP_${res.status}:${text.slice(0, 160)}`);
  }
  const json = await res.json();
  return Array.isArray(json) ? json : (json.result || []);
}

async function kvGet(key) {
  const rows = await pipeline([['GET', key]]);
  const raw = rows?.[0]?.result;
  if (raw == null) return null;
  try { return JSON.parse(raw); } catch { return raw; }
}

async function kvSet(key, value) {
  const encoded = typeof value === 'string' ? value : JSON.stringify(value);
  await pipeline([['SET', key, encoded]]);
  return true;
}

async function kvZAdd(key, score, member) {
  await pipeline([['ZADD', key, score, member]]);
}

async function kvZRange(key) {
  const rows = await pipeline([['ZRANGE', key, 0, -1]]);
  return rows?.[0]?.result || [];
}

async function kvZRemRangeByScore(key, min, max) {
  await pipeline([['ZREMRANGEBYSCORE', key, min, max]]);
}

module.exports = {
  kvConfigured,
  kvGet,
  kvSet,
  kvZAdd,
  kvZRange,
  kvZRemRangeByScore,
};
