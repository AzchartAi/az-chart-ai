export interface ImageGenOptions {
  prompt: string;
  proxyEndpoint?: string;
  cfAccountId?: string;
  cfToken?: string;
}

/** Image-only generation. No video, no watermark removal, no third-party logos. */
export async function generateImage(options: ImageGenOptions): Promise<string> {
  const prompt = String(options.prompt || '').trim();
  if (!prompt) throw new Error('prompt required');
  const safePrompt = `${prompt}. No watermark, no copied logo, no trade execution UI, no video. Arabic fintech, gold and dark obsidian, image only.`;
  const proxy = String(options.proxyEndpoint || '').trim();

  if (proxy) {
    const res = await fetch(`${proxy.replace(/\/$/, '')}/image`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: safePrompt }),
    });
    if (!res.ok) throw new Error(`proxy image ${res.status}`);
    const blob = await res.blob();
    return await blobToDataUrl(blob);
  }

  const account = String(options.cfAccountId || '').trim();
  const token = String(options.cfToken || '').trim();
  if (!account || !token) throw new Error('image provider not configured');
  const res = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(account)}/ai/run/@cf/black-forest-labs/flux-1-schnell`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: safePrompt, width: 768, height: 1024, steps: 4 }),
    },
  );
  if (!res.ok) throw new Error(`image ${res.status}`);
  const blob = await res.blob();
  return await blobToDataUrl(blob);
}

async function blobToDataUrl(blob: Blob): Promise<string> {
  return await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('image decode failed'));
    reader.readAsDataURL(blob);
  });
}
