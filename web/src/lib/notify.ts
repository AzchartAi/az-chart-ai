/**
 * Alert delivery channels for the Signal Factory (owner 2026-12-31).
 *
 * Static export (no server), so every channel runs from the browser:
 *  - Telegram Bot API directly (api.telegram.org sends CORS `*`).
 *  - Generic JSON webhook (user-supplied URL).
 *  - Browser Notification API (with permission request).
 * Settings live in localStorage; nothing is sent without explicit config.
 */

export interface NotifySettings {
  telegramToken: string;
  telegramChatId: string;
  webhookUrl: string;
  browserEnabled: boolean;
}

const KEY = 'az-notify-settings-v1';

export const DEFAULT_NOTIFY_SETTINGS: NotifySettings = {
  telegramToken: '',
  telegramChatId: '',
  webhookUrl: '',
  browserEnabled: false,
};

export function loadNotifySettings(): NotifySettings {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULT_NOTIFY_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<NotifySettings>;
    return { ...DEFAULT_NOTIFY_SETTINGS, ...parsed };
  } catch {
    return { ...DEFAULT_NOTIFY_SETTINGS };
  }
}

export function saveNotifySettings(s: NotifySettings): void {
  try { window.localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* optional */ }
}

export type ChannelResult = { channel: 'telegram' | 'webhook' | 'browser'; ok: boolean; detail: string };

/**
 * Send one Telegram message. Returns a human-readable result.
 *
 * The body is URL-encoded on purpose: application/json triggers a CORS
 * preflight that api.telegram.org answers with 501, which browsers block.
 * urlencoded is a CORS-safelisted ("simple") request, so the POST goes through
 * directly and the `Access-Control-Allow-Origin: *` response lets us read it.
 */
export async function sendTelegram(token: string, chatId: string, text: string): Promise<ChannelResult> {
  const t = token.trim();
  const c = chatId.trim();
  if (!t || !c) return { channel: 'telegram', ok: false, detail: 'MISSING_CREDENTIALS' };
  try {
    const body = new URLSearchParams({
      chat_id: c,
      text,
      parse_mode: 'HTML',
      disable_web_page_preview: 'true',
    });
    const res = await fetch(`https://api.telegram.org/bot${t}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
      body: body.toString(),
    });
    const data = await res.json().catch(() => null) as { ok?: boolean; description?: string } | null;
    if (res.ok && data?.ok) return { channel: 'telegram', ok: true, detail: 'SENT' };
    return { channel: 'telegram', ok: false, detail: data?.description || `HTTP_${res.status}` };
  } catch (e) {
    return { channel: 'telegram', ok: false, detail: e instanceof Error ? e.message.slice(0, 120) : 'NETWORK_ERROR' };
  }
}

/** POST a JSON alert to a generic webhook. */
export async function sendWebhook(url: string, payload: unknown): Promise<ChannelResult> {
  const u = url.trim();
  if (!u) return { channel: 'webhook', ok: false, detail: 'MISSING_URL' };
  try {
    const res = await fetch(u, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ source: 'az-chart-ai', at: new Date().toISOString(), ...(payload as object) }),
    });
    if (res.ok) return { channel: 'webhook', ok: true, detail: `HTTP_${res.status}` };
    return { channel: 'webhook', ok: false, detail: `HTTP_${res.status}` };
  } catch (e) {
    return { channel: 'webhook', ok: false, detail: e instanceof Error ? e.message.slice(0, 120) : 'NETWORK_ERROR' };
  }
}

/** Fire a browser notification (asks permission on first enable). */
export async function sendBrowserNotification(title: string, body: string): Promise<ChannelResult> {
  if (typeof Notification === 'undefined') return { channel: 'browser', ok: false, detail: 'UNSUPPORTED' };
  try {
    let perm = Notification.permission;
    if (perm === 'default') perm = await Notification.requestPermission();
    if (perm !== 'granted') return { channel: 'browser', ok: false, detail: 'PERMISSION_DENIED' };
    new Notification(title, { body, tag: 'az-factory-alert' });
    return { channel: 'browser', ok: true, detail: 'SHOWN' };
  } catch (e) {
    return { channel: 'browser', ok: false, detail: e instanceof Error ? e.message.slice(0, 120) : 'ERROR' };
  }
}

/** Deliver one alert through every configured channel; collect results. */
export async function dispatchAlert(
  settings: NotifySettings,
  title: string,
  text: string,
  payload?: unknown,
): Promise<ChannelResult[]> {
  const results: ChannelResult[] = [];
  if (settings.telegramToken && settings.telegramChatId) {
    results.push(await sendTelegram(settings.telegramToken, settings.telegramChatId, `<b>${title}</b>\n${text}`));
  }
  if (settings.webhookUrl) results.push(await sendWebhook(settings.webhookUrl, payload ?? { title, text }));
  if (settings.browserEnabled) results.push(await sendBrowserNotification(title, text));
  return results;
}
