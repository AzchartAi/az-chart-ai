/**
 * AZ Chart.ai AI proxy — Cloudflare Worker.
 *
 * Deploy: wrangler deploy workers/az-ai-proxy.js --name az-ai-proxy
 * Secrets: wrangler secret put OPENROUTER_API_KEY  (etc.)
 *          wrangler secret put CF_API_TOKEN
 *          wrangler secret put CF_ACCOUNT_ID
 *
 * CORS is permissive for the public app. Keep secrets in Worker env only.
 */

const SYSTEM = 'أنت AZ Chart.ai، مساعد تحليل فني عربي. اشرح بإيجاز. المنصة للبحث والتعليم: لا ترسل أوامر ولا تتخذ قرار تداول عن المستخدم؛ القرار والتنفيذ على مسؤوليته. أجب بالعربية.';

const CHAT_PROVIDERS = {
  openrouter: {
    url: 'https://openrouter.ai/api/v1/chat/completions',
    model: 'openrouter/free',
    key: (env) => env.OPENROUTER_API_KEY,
    headers: (key) => ({
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'https://azchartai.vercel.app',
      'X-Title': 'AZ Chart.ai',
    }),
    body: (messages) => ({ model: 'openrouter/free', messages, temperature: 0.3, max_tokens: 700 }),
    text: (json) => json?.choices?.[0]?.message?.content,
  },
  groq: {
    url: 'https://api.groq.com/openai/v1/chat/completions',
    model: 'openai/gpt-oss-20b',
    key: (env) => env.GROQ_API_KEY,
    headers: (key) => ({ Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }),
    body: (messages) => ({ model: 'openai/gpt-oss-20b', messages, temperature: 0.3, max_tokens: 700 }),
    text: (json) => json?.choices?.[0]?.message?.content,
  },
  requesty: {
    url: 'https://router.requesty.ai/v1/chat/completions',
    model: 'openai/gpt-oss-20b',
    key: (env) => env.REQUESTY_API_KEY,
    headers: (key) => ({ Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }),
    body: (messages) => ({ model: 'openai/gpt-oss-20b', messages, temperature: 0.3, max_tokens: 700 }),
    text: (json) => json?.choices?.[0]?.message?.content,
  },
  gemini: {
    url: (env) => `https://generativelanguage.googleapis.com/v1beta/openai/chat/completions?key=${encodeURIComponent(env.GEMINI_API_KEY || '')}`,
    model: 'gemini-2.5-flash',
    key: (env) => env.GEMINI_API_KEY,
    headers: () => ({ 'Content-Type': 'application/json' }),
    body: (messages) => ({ model: 'gemini-2.5-flash', messages, temperature: 0.3, max_tokens: 700 }),
    text: (json) => json?.choices?.[0]?.message?.content,
  },
  deepseek: {
    url: 'https://api.deepseek.com/chat/completions',
    model: 'deepseek-chat',
    key: (env) => env.DEEPSEEK_API_KEY,
    headers: (key) => ({ Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }),
    body: (messages) => ({ model: 'deepseek-chat', messages, temperature: 0.3, max_tokens: 700 }),
    text: (json) => json?.choices?.[0]?.message?.content,
  },
  cloudflare: {
    url: (env) => `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(env.CF_ACCOUNT_ID || '')}/ai/run/@cf/openai/gpt-oss-20b`,
    model: '@cf/openai/gpt-oss-20b',
    key: (env) => env.CF_API_TOKEN,
    headers: (key) => ({ Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }),
    body: (messages) => ({ messages, max_tokens: 700 }),
    text: (json) => json?.result?.response,
  },
};

const FALLBACK = ['cloudflare', 'groq', 'openrouter', 'requesty', 'gemini', 'deepseek'];

function cors() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { ...cors(), 'Content-Type': 'application/json' } });
}

async function chatRequest(env, providerId, messages) {
  const spec = CHAT_PROVIDERS[providerId];
  if (!spec) throw new Error('unknown provider');
  const key = spec.key(env);
  if (!key) throw new Error(`${providerId} key missing`);
  const url = typeof spec.url === 'function' ? spec.url(env) : spec.url;
  const res = await fetch(url, {
    method: 'POST',
    headers: spec.headers(key),
    body: JSON.stringify(spec.body([{ role: 'system', content: SYSTEM }, ...messages])),
  });
  if (!res.ok) throw new Error(`${providerId} ${res.status}`);
  const data = await res.json();
  const text = String(spec.text(data) || '').trim();
  if (!text) throw new Error(`${providerId} empty`);
  return { text, model: spec.model, provider: providerId };
}

const YAHOO_INTERVALS = new Set(['1m', '2m', '5m', '15m', '30m', '60m', '90m', '1d', '5d', '1wk', '1mo']);
const YAHOO_RANGES = new Set(['1d', '5d', '1mo', '3mo', '6mo', '1y', '2y', '5y', '10y', 'max']);

/** Free global spot/futures bars via Yahoo chart API (no key), normalized for the app. */
async function yahooBars(url) {
  const symbol = String(url.searchParams.get('symbol') || 'GC=F').slice(0, 24);
  const interval = YAHOO_INTERVALS.has(String(url.searchParams.get('interval') || '')) ? String(url.searchParams.get('interval')) : '60m';
  const range = YAHOO_RANGES.has(String(url.searchParams.get('range') || '')) ? String(url.searchParams.get('range')) : '5d';
  const target = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=${encodeURIComponent(range)}&interval=${encodeURIComponent(interval)}`;
  const res = await fetch(target, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; AZChart/1.0)', Accept: 'application/json' } });
  if (!res.ok) throw new Error(`yahoo ${res.status}`);
  const data = await res.json();
  const result = data?.chart?.result?.[0];
  if (!result || !Array.isArray(result.timestamp)) throw new Error('yahoo empty');
  const quote = result.indicators?.quote?.[0] || {};
  const bars = result.timestamp
    .map((ts, i) => ({
      ts: Math.floor(Number(ts)),
      o: quote.open?.[i] != null ? Number(quote.open[i]) : null,
      h: quote.high?.[i] != null ? Number(quote.high[i]) : null,
      l: quote.low?.[i] != null ? Number(quote.low[i]) : null,
      c: quote.close?.[i] != null ? Number(quote.close[i]) : null,
      v: quote.volume?.[i] != null ? Number(quote.volume[i]) : 0,
    }))
    .filter((b) => b.o != null && b.h != null && b.l != null && b.c != null);
  return { symbol, source: 'Yahoo Finance', bars };
}

async function imageRequest(env, prompt) {
  if (!env.CF_API_TOKEN || !env.CF_ACCOUNT_ID) throw new Error('cloudflare image credentials missing');
  const url = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(env.CF_ACCOUNT_ID)}/ai/run/@cf/black-forest-labs/flux-1-schnell`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.CF_API_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt: String(prompt || '').slice(0, 1500), width: 768, height: 1024, steps: 4 }),
  });
  if (!res.ok) throw new Error(`image ${res.status}`);
  const blob = await res.blob();
  return new Response(blob, { status: 200, headers: { ...cors(), 'Content-Type': blob.type || 'image/png' } });
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors() });
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/$/, '');

    if (request.method === 'GET' && path.endsWith('/market/yahoo')) {
      try {
        return json(await yahooBars(url));
      } catch (error) {
        return json({ error: String(error) }, 502);
      }
    }
    if (request.method !== 'POST') return json({ error: 'POST only' }, 405);

    let body;
    try { body = await request.json(); } catch { return json({ error: 'invalid JSON' }, 400); }

    if (path.endsWith('/image') || path === '/image') {
      try {
        const result = await imageRequest(env, body.prompt);
        return result;
      } catch (error) {
        return json({ error: String(error) }, 502);
      }
    }

    const messages = Array.isArray(body.messages) ? body.messages.slice(-20) : [];
    if (!messages.length) return json({ error: 'messages required' }, 400);
    const requested = String(body.provider || '').trim();
    const order = requested && CHAT_PROVIDERS[requested] ? [requested, ...FALLBACK.filter((id) => id !== requested)] : FALLBACK;

    for (const id of order) {
      try {
        const result = await chatRequest(env, id, messages);
        return json(result);
      } catch {
        // Try next provider.
      }
    }
    return json({ error: 'all providers unavailable' }, 502);
  },
};
