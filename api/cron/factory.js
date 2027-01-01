const { kvConfigured, kvGet, kvSet, kvZRange, kvZRemRangeByScore } = require('../_lib/kv');
const { stepPaperOrder, demoMultiplier } = require('../_lib/paperEngine');
const { settleJournalEntries } = require('../_lib/decisionJournal');

const DEVICES_KEY = 'az:devices:v1';
const docKey = (deviceId) => `az:doc:v1:${String(deviceId || '').slice(0, 80)}`;
const ACTIVE_TAB_MS = 2 * 60 * 1000;
const DEVICE_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function round2(value) {
  return Math.round((Number(value) || 0) * 100) / 100;
}

async function fetchPriceMap() {
  const hosts = ['https://api.binance.com', 'https://data-api.binance.vision'];
  for (const host of hosts) {
    try {
      const res = await fetch(`${host}/api/v3/ticker/price`, { cache: 'no-store' });
      if (!res.ok) continue;
      const rows = await res.json();
      if (!Array.isArray(rows)) continue;
      const map = {};
      for (const row of rows) {
        if (row && row.symbol) map[row.symbol] = Number(row.price);
      }
      if (Object.keys(map).length) return map;
    } catch {
      /* try mirror */
    }
  }
  return {};
}

function priceForOrder(order, prices) {
  let code = String(order.symbol || '').toUpperCase();
  if (code === 'GOLD' || code === 'XAU') code = 'PAXG';
  if (!code.endsWith('USDT') && !code.endsWith('USDC')) code = `${code}USDT`;
  const price = Number(prices[code]);
  return Number.isFinite(price) && price > 0 ? price : 0;
}

async function sendTelegram(settings, text) {
  const token = settings?.telegramToken;
  const chatId = settings?.telegramChatId;
  if (!token || !chatId) return { skipped: true };
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
      body: new URLSearchParams({ chat_id: String(chatId), text, parse_mode: 'HTML', disable_web_page_preview: 'true' }),
    });
    return { ok: res.ok };
  } catch (error) {
    return { ok: false, error: String(error?.message || error).slice(0, 120) };
  }
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET' && req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'METHOD_NOT_ALLOWED' });
    return;
  }

  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.authorization !== `Bearer ${secret}`) {
    res.status(401).json({ ok: false, error: 'UNAUTHORIZED' });
    return;
  }
  if (!kvConfigured()) {
    res.status(200).json({ ok: false, kvConfigured: false, error: 'KV_NOT_CONFIGURED' });
    return;
  }

  const now = Date.now();
  const summary = {
    ok: true,
    kvConfigured: true,
    devices: 0,
    activeTabs: 0,
    processedDevices: 0,
    ordersStepped: 0,
    closed: 0,
    expired: 0,
    journalSettled: 0,
    notifications: 0,
    errors: [],
  };

  try {
    await kvZRemRangeByScore(DEVICES_KEY, 0, now - DEVICE_TTL_MS);
    const devices = await kvZRange(DEVICES_KEY);
    summary.devices = devices.length;
    const prices = await fetchPriceMap();

    for (const deviceId of devices) {
      try {
        const doc = await kvGet(docKey(deviceId));
        if (!doc || typeof doc !== 'object' || !doc.account || !Array.isArray(doc.account.orders)) continue;
        const lastHeartbeat = Number(doc.heartbeat || doc.updatedAt || 0);
        if (now - lastHeartbeat < ACTIVE_TAB_MS) {
          summary.activeTabs += 1;
          continue;
        }

        let changed = false;
        let realized = 0;
        const closedOrders = [];
        const orders = doc.account.orders.map((order) => {
          if (order.status === 'closed') return order;
          const price = priceForOrder(order, prices);
          if (!price) return order;
          const step = stepPaperOrder(order, { mark: price, now });
          if (!step.changed) return order;
          changed = true;
          summary.ordersStepped += 1;
          if (step.event === 'TP' || step.event === 'SL') {
            realized += step.realized;
            summary.closed += 1;
            closedOrders.push(step.order);
          } else if (step.event === 'EXPIRED') {
            summary.expired += 1;
          }
          return step.order;
        });

        if (realized) doc.account.balance = round2((Number(doc.account.balance) || 0) + realized);
        doc.account.orders = orders;

        const journalResult = settleJournalEntries(Array.isArray(doc.journal) ? doc.journal : [], orders, demoMultiplier);
        if (journalResult.changed) {
          doc.journal = journalResult.entries;
          summary.journalSettled += journalResult.changed;
          changed = true;
        }

        doc.serverNotified = Array.isArray(doc.serverNotified) ? doc.serverNotified : [];
        const freshClosed = closedOrders.filter((o) => !doc.serverNotified.includes(o.id));
        if (freshClosed.length) {
          const lines = freshClosed.slice(0, 8).map((o) => {
            const sign = (o.pnl || 0) >= 0 ? '✅' : '🛑';
            return `${sign} ${String(o.symbol).toUpperCase()} ${o.side.toUpperCase()} · ${o.closeReason} · ${(o.pnl || 0).toFixed(2)}`;
          });
          const note = `AZ Bot cron · ${freshClosed.length} paper order(s) closed\n${lines.join('\n')}`;
          const sent = await sendTelegram(doc.notify, note);
          if (sent.ok) summary.notifications += 1;
          for (const o of freshClosed) doc.serverNotified.push(o.id);
          doc.serverNotified = doc.serverNotified.slice(-200);
        }

        doc.cronLastRun = now;
        if (changed) {
          doc.updatedAt = now;
          doc.version = Number(doc.version || 0) + 1;
        }
        await kvSet(docKey(deviceId), doc);
        summary.processedDevices += 1;
      } catch (error) {
        summary.errors.push(String(error?.message || error).slice(0, 140));
      }
    }

    res.status(200).json(summary);
  } catch (error) {
    res.status(500).json({ ok: false, error: String(error?.message || error).slice(0, 200), summary });
  }
};
