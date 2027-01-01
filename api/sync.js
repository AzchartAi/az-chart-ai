const { kvConfigured, kvGet, kvSet, kvZAdd } = require('./_lib/kv');

const DEVICES_KEY = 'az:devices:v1';
const docKey = (deviceId) => `az:doc:v1:${String(deviceId || '').slice(0, 80)}`;

function send(res, status, payload) {
  res.status(status).json(payload);
}

async function readJson(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  const raw = await new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => { data += chunk; });
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
  if (!raw) return {};
  return JSON.parse(raw);
}

function validDeviceId(id) {
  return typeof id === 'string' && /^[a-zA-Z0-9_-]{8,80}$/.test(id);
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  if (req.method !== 'POST') {
    send(res, 405, { ok: false, error: 'METHOD_NOT_ALLOWED' });
    return;
  }
  if (!kvConfigured()) {
    send(res, 200, { ok: false, kvConfigured: false, error: 'KV_NOT_CONFIGURED' });
    return;
  }

  let body;
  try {
    body = await readJson(req);
  } catch {
    send(res, 400, { ok: false, error: 'BAD_JSON' });
    return;
  }

  const action = String(body.action || 'pull');
  const deviceId = String(body.deviceId || '');
  if (!validDeviceId(deviceId)) {
    send(res, 400, { ok: false, error: 'BAD_DEVICE_ID' });
    return;
  }

  try {
    await kvZAdd(DEVICES_KEY, Date.now(), deviceId);
    const key = docKey(deviceId);

    if (action === 'heartbeat') {
      const existing = await kvGet(key);
      if (existing && typeof existing === 'object') {
        existing.heartbeat = Date.now();
        await kvSet(key, existing);
      }
      send(res, 200, { ok: true, action, serverTime: Date.now() });
      return;
    }

    if (action === 'pull') {
      const doc = await kvGet(key);
      send(res, 200, { ok: true, doc: doc || null, serverTime: Date.now() });
      return;
    }

    if (action === 'push') {
      const doc = body.doc;
      if (!doc || typeof doc !== 'object' || !doc.account || !Array.isArray(doc.account.orders)) {
        send(res, 400, { ok: false, error: 'BAD_DOC' });
        return;
      }
      const existing = await kvGet(key);
      const baseUpdatedAt = Number(body.baseUpdatedAt || 0);
      const clientUpdatedAt = Number(doc.updatedAt || Date.now());
      // Cron may have settled orders while this tab was closed. Do not let a
      // stale full-document push silently overwrite that work.
      if (
        existing && typeof existing === 'object'
        && Number(existing.updatedAt || 0) > baseUpdatedAt
        && Number(existing.updatedAt || 0) > clientUpdatedAt
      ) {
        send(res, 409, { ok: false, conflict: true, doc: existing, serverTime: Date.now() });
        return;
      }
      const next = {
        ...(existing && typeof existing === 'object' ? existing : {}),
        ...doc,
        deviceId,
        heartbeat: Date.now(),
        serverUpdatedAt: Date.now(),
        version: Number(existing?.version || 0) + 1,
      };
      await kvSet(key, next);
      send(res, 200, { ok: true, doc: next, serverTime: Date.now() });
      return;
    }

    send(res, 400, { ok: false, error: 'UNKNOWN_ACTION' });
  } catch (error) {
    send(res, 500, { ok: false, error: String(error?.message || error).slice(0, 200) });
  }
};
