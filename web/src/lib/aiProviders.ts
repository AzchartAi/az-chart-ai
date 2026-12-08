export type ProviderId = 'local' | 'openrouter' | 'groq' | 'requesty' | 'gemini' | 'deepseek' | 'cloudflare';

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface ProviderResult {
  text: string;
  provider: ProviderId;
  model: string;
  latencyMs: number;
  usedFallback?: boolean;
}

export interface ProviderCallOptions {
  messages: ChatMessage[];
  proxyEndpoint?: string;
  byokKeys?: Partial<Record<ProviderId, string>>;
  cfAccountId?: string;
  signal?: AbortSignal;
}

export interface ProviderSpec {
  id: ProviderId;
  label: string;
  model: string;
  baseUrl: string;
  rpm: number;
  daily: number;
  note: string;
}

/** Free-tier facts verified from official docs on 2026-12-02. */
export const PROVIDERS: ProviderSpec[] = [
  { id: 'local', label: 'AZ المحلي', model: 'deterministic-engine', baseUrl: '', rpm: Infinity, daily: Infinity, note: 'حسابات الشارت بدون أي مفتاح' },
  { id: 'openrouter', label: 'OpenRouter', model: 'openrouter/free', baseUrl: 'https://openrouter.ai/api/v1', rpm: 20, daily: 50, note: '50/day، أو 1000/day بعد 10 credits' },
  { id: 'groq', label: 'Groq', model: 'openai/gpt-oss-20b', baseUrl: 'https://api.groq.com/openai/v1', rpm: 30, daily: 1000, note: '30 RPM · 1000 RPD · 8K TPM' },
  { id: 'requesty', label: 'Requesty', model: 'openai/gpt-oss-20b', baseUrl: 'https://router.requesty.ai/v1', rpm: 20, daily: 200, note: '200/day · routing + fallback' },
  { id: 'gemini', label: 'Google Gemini', model: 'gemini-2.5-flash', baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai', rpm: 15, daily: 1500, note: 'طبقة Google AI Studio المجانية' },
  { id: 'deepseek', label: 'DeepSeek', model: 'deepseek-chat', baseUrl: 'https://api.deepseek.com', rpm: 60, daily: 1000, note: 'حسب رصيد الحساب (سحابة DeepSeek)' },
  { id: 'cloudflare', label: 'Cloudflare AI', model: '@cf/openai/gpt-oss-20b', baseUrl: 'https://api.cloudflare.com/client/v4/accounts', rpm: 60, daily: 10000, note: '10,000 Neurons/day' },
];

/** Order by free quota: Cloudflare 10k/day, Groq 1k/day, then smaller fallbacks. */
export const FALLBACK_ORDER: ProviderId[] = ['cloudflare', 'groq', 'openrouter', 'requesty', 'gemini', 'deepseek'];

function systemPrompt(): ChatMessage {
  return {
    role: 'system',
    content: 'أنت AZ Chart.ai، مساعد تحليل فني عربي. اشرح بإيجاز، استخدم مصطلحات مالية عربية. المنصة للبحث والتعليم: لا ترسل أوامر ولا تتخذ قرار تداول عن المستخدم؛ القرار والتنفيذ على مسؤوليته. كل الأرقام من بيانات تاريخية محمّلة. أجب بالعربية.',
  };
}

async function fetchChat(
  provider: ProviderSpec,
  messages: ChatMessage[],
  apiKey: string,
  options: ProviderCallOptions,
): Promise<ProviderResult> {
  const started = Date.now();
  const isGemini = provider.id === 'gemini';

  if (isGemini) {
    const url = `${provider.baseUrl}/chat/completions?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: provider.model, messages: [systemPrompt(), ...messages], temperature: 0.3 }),
      signal: options.signal,
    });
    if (!res.ok) throw new Error(`${provider.id} ${res.status}`);
    const json = await res.json();
    const text = String(json?.choices?.[0]?.message?.content || '').trim();
    if (!text) throw new Error(`${provider.id} empty`);
    return { text, provider: provider.id, model: provider.model, latencyMs: Date.now() - started };
  }

  if (provider.id === 'cloudflare') {
    const account = String(options.cfAccountId || '').trim();
    if (!account) throw new Error('cloudflare account missing');
    const url = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(account)}/ai/run/${encodeURIComponent(provider.model)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [systemPrompt(), ...messages], max_tokens: 600 }),
      signal: options.signal,
    });
    if (!res.ok) throw new Error(`${provider.id} ${res.status}`);
    const json = await res.json();
    const text = String(json?.result?.response || '').trim();
    if (!text) throw new Error(`${provider.id} empty`);
    return { text, provider: provider.id, model: provider.model, latencyMs: Date.now() - started };
  }

  const url = `${provider.baseUrl}/chat/completions`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      ...(provider.id === 'openrouter' ? { 'HTTP-Referer': 'https://azchartai.vercel.app', 'X-Title': 'AZ Chart.ai' } : {}),
    },
    body: JSON.stringify({ model: provider.model, messages: [systemPrompt(), ...messages], temperature: 0.3, max_tokens: 700 }),
    signal: options.signal,
  });
  if (!res.ok) throw new Error(`${provider.id} ${res.status}`);
  const json = await res.json();
  const text = String(json?.choices?.[0]?.message?.content || '').trim();
  if (!text) throw new Error(`${provider.id} empty`);
  return { text, provider: provider.id, model: provider.model, latencyMs: Date.now() - started };
}

async function callProxy(provider: ProviderSpec, messages: ChatMessage[], options: ProviderCallOptions): Promise<ProviderResult> {
  const started = Date.now();
  const res = await fetch(`${String(options.proxyEndpoint).replace(/\/$/, '')}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ provider: provider.id, messages: [systemPrompt(), ...messages] }),
    signal: options.signal,
  });
  if (!res.ok) throw new Error(`proxy ${res.status}`);
  const json = await res.json();
  const text = String(json?.text || json?.choices?.[0]?.message?.content || '').trim();
  if (!text) throw new Error('proxy empty');
  return { text, provider: provider.id, model: String(json?.model || provider.model), latencyMs: Date.now() - started };
}

/**
 * Call the first available provider. Proxy is preferred (secrets stay server-side),
 * then BYOK keys stored only on the user's device, then local deterministic fallback.
 */
export async function askProviders(options: ProviderCallOptions): Promise<ProviderResult> {
  const proxy = String(options.proxyEndpoint || '').trim();
  for (const id of FALLBACK_ORDER) {
    const provider = PROVIDERS.find((item) => item.id === id)!;
    try {
      if (proxy) return await callProxy(provider, options.messages, options);
      const key = String(options.byokKeys?.[id] || '').trim();
      if (!key) continue;
      return await fetchChat(provider, options.messages, key, options);
    } catch {
      // Try next provider silently.
    }
  }
  throw new Error('no provider available');
}

export interface ChatVisiblePattern {
  name: string; direction: string; score: number; passCount?: number; checkCount?: number;
  tier?: string; przMid: number; tp1: number; sl: number; completed?: boolean;
}

export interface ChatAnswerContext {
  level?: { source: string; price: number; equation?: string; detail?: string } | null;
  patterns?: ChatVisiblePattern[];
  livePrice?: number;
  activeSchools?: string;
  statsByName?: Record<string, { samples: number; targetRate: number }>;
}

export function localDeterministicAnswer(question: string, card: { direction: string; school: string; confluence: number; entry: number; sl: number; tp1: number; tp2: number; tp3: number } | null, symbol: string, frame: string, ctx?: ChatAnswerContext): string {
  const lower = String(question || '').toLowerCase();
  const fmtValue = (value: number) => Number.isFinite(value) && value > 0
    ? value.toLocaleString('en-US', { maximumFractionDigits: value < 10 ? 4 : 2 })
    : '—';
  if (!card) return 'تعذّر فحص السوق الآن. جرّب مرة تانية بعد لحظة.';
  if (/r\s*\/\s*s|ما معنى r|مضاعف|risk/.test(lower)) return 'R = مضاعف المخاطرة. لو مسافة الوقف 100 نقطة، فـ 1R = 100 و2R = 200 و5R = 500. مستوى R/S في البطاقة بيوضّح المخاطرة مقابل العائد.';
  if (/tp|هدف|target/.test(lower)) return `أهداف ${symbol.toUpperCase()} على ${frame}: TP1 ${fmtValue(card.tp1)} · TP2 ${fmtValue(card.tp2)} · TP3 ${fmtValue(card.tp3)}. الوقف ${fmtValue(card.sl)}. TP4 وTP5 مضافين في البحث كأهداف ممتدة.`;
  if (/rare|نادرة/.test(lower)) return 'RARE يعني إن النمط أو المستوى ظهر مرة لثلاث مرات بس في البيانات المحمّلة. ده observed مش نسبة فوز موثوقة.';
  if (/غان|gann|فلك|astro|زمن/.test(lower)) return `المدرسة المهيمنة حاليًا: ${card.school}. التقارب ${card.confluence}% — الخطوط الفلكية بتتحسب من الدرجة × وحدة السعر + دورات 360°.`;
  if (ctx?.level && /اشرح|لماذا|مستوى|level|explain|equation|معادلة|هذا الخط/.test(lower)) {
    const lvl = ctx.level;
    const src = String(lvl.source || '');
    const aspectGloss = /conj|اقتران/i.test(src) ? 'اقتران (Conj): جرم وكوكب عند نفس الدرجة تقريبًا، فيُعامل السعر كمرآة لدرجته على مقياس الوحدة.'
      : /opp|مقابلة/i.test(src) ? 'مقابلة (Opp): فرق 180° بين الدرجتين، وهي نقطة انعكاس كلاسيكية في المنهج.'
      : /trine|تثليث/i.test(src) ? 'تثليث (Trine): فرق 120° بين الدرجتين.'
      : /square|تربيع/i.test(src) ? 'تربيع (Square): فرق 90° بين الدرجتين.'
      : /sextile|سداسي/i.test(src) ? 'سداسي (Sextile): فرق 60° بين الدرجتين.'
      : 'مستوى محسوب من درجة فلكية × وحدة السعر مضافًا إليها دورات كاملة.';
    const dist = ctx.livePrice && ctx.livePrice > 0
      ? ` السعر الحالي ${fmtValue(ctx.livePrice)} ويبعد عنه ${Math.abs((lvl.price - ctx.livePrice) / ctx.livePrice * 100).toFixed(2)}% (${lvl.price >= ctx.livePrice ? 'المستوى أعلاه مقاومة محتملة' : 'المستوى أدناه دعم محتمل'}).`
      : '';
    const eq = lvl.equation ? ` المعادلة: ${lvl.equation}.` : '';
    const det = lvl.detail ? ` ${lvl.detail}.` : '';
    return `هذا المستوى (${src} عند ${fmtValue(lvl.price)}) مرسوم لأنه ${aspectGloss}${eq}${det}${dist} كسره/اختراقه بإغلاق شمعة يبطل قراءته.`;
  }
  const patterns = ctx?.patterns ?? [];
  const patternLine = (pt: ChatVisiblePattern) => {
    const stat = ctx?.statsByName?.[pt.name];
    const hist = stat && stat.samples >= 30 ? ` · وصول كامل تاريخي ${stat.targetRate}% (${stat.samples} عينة)` : '';
    const fits = pt.checkCount ? ` (${pt.passCount}/${pt.checkCount} · طبقة ${pt.tier ?? 'C'})` : '';
    return `${pt.direction === 'bull' ? '▲' : '▼'} ${pt.name} مطابقة ${pt.score}%${fits} · PRZ ${fmtValue(pt.przMid)} · TP1 ${fmtValue(pt.tp1)}${hist}`;
  };
  if (/كم نموذج|عدد النماذج|كم نمط|عدد الأنماط|اذكر النماذج|ما النماذج|count.*pattern|patterns.*count|list.*pattern/.test(lower)) {
    if (!patterns.length) return `لا نماذج هارمونيك ظاهرة على ${symbol.toUpperCase()} · ${frame} حاليًا. جرّب فريمًا آخر أو فعّل طبقة الهارمونيك.`;
    const lines = patterns.slice(0, 8).map((pt, i) => `${i + 1}. ${patternLine(pt)}`);
    return `على ${symbol.toUpperCase()} · ${frame} يوجد ${patterns.length} نموذج هارمونيك ظاهر:\n${lines.join('\n')}${patterns.length > 8 ? `\n…و${patterns.length - 8} أخرى. اسأل باسم نمط محدد للتفاصيل.` : ''}`;
  }
  if (/الأقرب|اقرب|أقرب|nearest/.test(lower) && patterns.length) {
    const ref = ctx?.livePrice && ctx.livePrice > 0 ? ctx.livePrice : patterns[0].przMid;
    const nearest = [...patterns].sort((a, b) => Math.abs(a.przMid - ref) - Math.abs(b.przMid - ref))[0];
    const dist = ref > 0 ? (Math.abs(nearest.przMid - ref) / ref) * 100 : 0;
    return `أقرب نموذج للسعر الحالي (${fmtValue(ref)}): ${patternLine(nearest)} — المسافة ${dist.toFixed(2)}% من PRZ.`;
  }
  const namedPattern = patterns.find((pt) => lower.includes(pt.name.toLowerCase()));
  if (namedPattern) {
    return `${patternLine(namedPattern)}. الوقف ${fmtValue(namedPattern.sl)}، ${namedPattern.completed ? 'اكتمل لمس PRZ' : 'لم يلمس PRZ بعد'}.`;
  }
  if (/smc|مال|سيولة|liquidity/.test(lower)) return `قراءة السيولة: ${card.direction} بتقارب ${card.confluence}%، دخول ${fmtValue(card.entry)}. ابحث عن تجمعات السيولة قبل TP1.`;
  if (!/حلل|تحليل|اتجاه|إعداد|سعر|دخول|هدف|قارن|مدرسة|buy|sell|long|short|analysis|setup|trend|price/.test(lower)) {
    return `ده سؤال عام، وإجابته المحلية محدودة. عن الشارت الحالي (${symbol.toUpperCase()} · ${frame}) أقدر أقول: الاتجاه ${card.direction} بتقارب ${card.confluence}% عبر ${card.school}، دخول ${fmtValue(card.entry)} ووقف ${fmtValue(card.sl)}. اسأل عن التحليل أو الهدف أو R/S لتفاصيل أدق.`;
  }
  const weak = card.confluence < 60 ? `لا يوجد إعداد قوي الآن — أعلى تقارب ${card.confluence}% فقط، فالتعليق التالي مرجعي لا تنفيذي. ` : '';
  return `${weak}${symbol.toUpperCase()} · ${frame}: اتجاه ${card.direction} بتقارب ${card.confluence}% عبر ${card.school}. الدخول ${fmtValue(card.entry)} والوقف ${fmtValue(card.sl)}.`;
}

export function loadByokKeys(): Partial<Record<ProviderId, string>> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem('az-ai-byok-v1');
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveByokKeys(keys: Partial<Record<ProviderId, string>>): void {
  if (typeof window === 'undefined') return;
  try { window.localStorage.setItem('az-ai-byok-v1', JSON.stringify(keys)); } catch { /* storage optional */ }
}
