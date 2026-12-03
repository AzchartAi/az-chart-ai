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
    model: 'gemini-2.0-flash',
    key: (env) => env.GEMINI_API_KEY,
    headers: () => ({ 'Content-Type': 'application/json' }),
    body: (messages) => ({ model: 'gemini-2.0-flash', messages, temperature: 0.3, max_tokens: 700 }),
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

const FALLBACK = ['cloudflare', 'groq', 'openrouter', 'requesty', 'gemini'];

function cors() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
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
    if (request.method !== 'POST') return json({ error: 'POST only' }, 405);

    const url = new URL(request.url);
    const path = url.pathname.replace(/\/$/, '');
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
