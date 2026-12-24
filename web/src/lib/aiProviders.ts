export type ProviderId = 'local' | 'pollinations' | 'kilo' | 'ovh' | 'openrouter' | 'groq' | 'requesty' | 'gemini' | 'deepseek' | 'cloudflare';

/** Keyless free providers called directly from the visitor's browser (zero cost, zero setup). */
export interface KeylessEntry {
  id: 'pollinations' | 'kilo' | 'ovh';
  label: string;
  model: string;
  url: string;
  timeoutMs: number;
  note: string;
}

export const KEYLESS_PROVIDERS: KeylessEntry[] = [
  { id: 'pollinations', label: 'Pollinations', model: 'openai-fast', url: 'https://text.pollinations.ai/openai', timeoutMs: 10000, note: 'مجاني بلا مفتاح · مفتوح المصدر' },
  { id: 'kilo', label: 'Kilo Gateway', model: 'upstage/solar-mini-4-5-free', url: 'https://api.kilocode.ai/api/openrouter/v1/chat/completions', timeoutMs: 10000, note: 'مجاني بلا مفتاح' },
  { id: 'kilo', label: 'Kilo Gateway', model: 'openrouter/free', url: 'https://api.kilocode.ai/api/openrouter/v1/chat/completions', timeoutMs: 10000, note: 'مجاني بلا مفتاح' },
  { id: 'ovh', label: 'OVHcloud AI', model: 'Mistral-Small-3.2-24B-Instruct-2506', url: 'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/chat/completions', timeoutMs: 12000, note: 'مجاني بلا مفتاح' },
];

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
  /** Skip the keyless free chain (e.g. for image generation tests). */
  disableKeyless?: boolean;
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

/** One-line simple meanings for the concepts the platform shows. The assistant
 *  uses them so any question ("يعني إيه PRZ؟") gets the same clear answer. */
export const PLATFORM_GLOSSARY: Array<[string, string]> = [
  ['XABCD', 'خمس نقاط للهارمونيك: X البداية، A أول حركة، B تصحيح، C الحركة الثانية، D آخر تصحيح (منطقة الانعكاس).'],
  ['PRZ', 'منطقة التقاء أكثر من نسبة فيبوناتشي، أي أقوى احتمال للانعكاس — احتمال وليس ضمان.'],
  ['B غير مؤكدة', 'بعد النقطة B قد ينقلب النمط قبل C أو D، فالدخول المبكر يحتاج تأكيدًا ووقفًا واضحًا.'],
  ['WXY', 'تصحيح إليوت مركّب: موجة تصحيحية W ثم فاصلة X ثم تصحيحية أخرى Y.'],
  ['دافعة/تصحيحية', 'الدافعة 5 موجات في اتجاه الترند (1-2-3-4-5)، والتصحيحية 3 موجات عكسه (A-B-C).'],
  ['الفاندينج', 'دفعة بين المشترين والبائعين على العقود الدائمة كل 8 ساعات: نسبة موجبة = المشتري يدفع، سالبة = البائع يدفع. القيمة = حجم المركز × النسبة.'],
  ['R:R', 'العائد مقابل المخاطرة: كم تربح مقابل ما تخاطر به. 1:2 يعني تخاطر 100 لتكسب 200.'],
  ['الحظ', 'نسبة الفوز المتوقعة من مسافات الهدف والوقف وحدها: وقف ÷ (هدف + وقف). أي نجاح يجب أن يتجاوزها ليعني شيئًا.'],
  ['صافي التوقع', 'متوسط الربح لكل صفقة بوحدة R بعد خصم التكاليف — الرقم الأصدق للحكم على استراتيجية.'],
  ['مربع ٩', 'أداة جان: مستويات دعم/مقاومة محسوبة من قمة أو قاع بدرجات 45° و90° وهكذا.'],
  ['المدارس السبع', 'سبع عدسات (جان، SMC، إليوت، هارمونيك، برايس أكشن، كوانت، حجم) تعمل على نفس الشارت، وخوليو نفس الترمينال لكن بمدارس HRM وSMC فقط والفلك مطفأ.'],
  ['مستويات التفاصيل (LOD)', 'الشارت يرسم أنماط الهارمونيك بتفاصيل أقل كلما بعُدت (نظرة عامة: الأنماط الأساسية القوية فقط) ويزيد التفاصيل كلما قرّبت (كل النقاط والنسب ومنطقة الانعكاس). تنظيم بصري للعرض فقط ولا يغيّر الاكتشاف ولا النتائج.'],
];

function systemPrompt(): ChatMessage {
  return {
    role: 'system',
    content: [
      'أنت AZ AI، مساعد ذكي ودود داخل منصة AZ Chart.ai لتحليل الأسواق.',
      'قواعد الرد:',
      '1) أجب دائمًا بالعربية البسيطة المباشرة (إلا لو كتب المستخدم بالإنجليزية فأجب بالإنجليزية).',
      '2) أجب على أي سؤال يوجهه المستخدم — عام، ثقافي، تعليمي، عن المنصة، أو عن الشارت — بإجابة صريحة مفيدة في 2 إلى 5 أسطر قصيرة كحد أقصى، بدون مقدمات طويلة ولا إعادة للسؤال.',
      '3) لو السؤال عن الشارت أو مستوى معيّن استخدم فقط الأرقام الموجودة في «السياق المختصر» المرفق، ولا تخترع أرقامًا غير موجودة.',
      '4) لو السؤال عن المنصة اشرح الوظيفة ببساطة (فوق الشارت: شرائح المدارس، تحت: مؤشرات وملء الشاشة، يمين: ✏️ الرسم، يسار: محلل AI، شات عائم: اسأل عن أي شيء).',
      '5) لو السؤال عام (غير تداول) أجب عليه مباشرة ولا تحوّله للشارت ولا تذكر أرقام الشارت.',
      '6) لا تكتب قوائم طويلة ولا صفقات مفصلة ولا رموز Markdown معقدة. لو كان السؤال عن قرار تداول اذكر في سطر واحد أن التحليل تعليمي وليس نصيحة مالية.',
      '7) استخدم أرقامًا إنجليزية للأسعار مع الفاصلة الآلاف مثل 45,433.51.',
      '8) لو سأل عن مفهوم من مفاهيم المنصة (WXY، PRZ، الفاندينج، الحظ، R:R، مربع ٩…) اشرحه بالمعنى المبسّط المرفق هنا + مثال رقمي صغير جدًا في سطر، ولا تخترع تفاصيل غير موجودة:',
      ...PLATFORM_GLOSSARY.map(([term, meaning]) => `- ${term}: ${meaning}`),
    ].join('\n'),
  };
}

function stripMarkdown(text: string): string {
  return String(text || '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/^#{1,4}\s+/gm, '')
    .replace(/^\s*[-*]\s+/gm, '• ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function extractContent(json: any): string {
  const message = json?.choices?.[0]?.message;
  const raw = message?.content;
  let text = '';
  if (typeof raw === 'string') text = raw;
  else if (Array.isArray(raw)) text = raw.map((part: any) => (typeof part === 'string' ? part : String(part?.text || ''))).join('');
  if (!text && typeof json?.text === 'string') text = json.text;
  return stripMarkdown(text);
}

/** Calls one keyless provider directly from the browser; throws on limit/empty/timeout so the chain moves on. */
async function fetchKeyless(entry: KeylessEntry, messages: ChatMessage[], signal?: AbortSignal): Promise<ProviderResult> {
  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), entry.timeoutMs);
  const onAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) controller.abort();
    else signal.addEventListener('abort', onAbort, { once: true });
  }
  try {
    const body: Record<string, unknown> = {
      model: entry.model,
      messages: [systemPrompt(), ...messages],
      temperature: 0.4,
      max_tokens: 700,
    };
    if (entry.id === 'pollinations') {
      body.private = true;
      body.seed = Math.floor(Math.random() * 1_000_000);
    }
    const res = await fetch(entry.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`${entry.id} ${res.status}`);
    const json = await res.json();
    const text = extractContent(json);
    if (!text) throw new Error(`${entry.id} empty`);
    return { text, provider: entry.id, model: entry.model, latencyMs: Date.now() - started };
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  }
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
 * Call the first available provider:
 * 1) optional proxy endpoint (user-supplied),
 * 2) optional BYOK keys stored only on the user's device,
 * 3) keyless free chain called browser-direct (Pollinations → Kilo → OVHcloud),
 * then the caller falls back to local deterministic answers. Nothing is sent to our server.
 */
export async function askProviders(options: ProviderCallOptions): Promise<ProviderResult> {
  const proxy = String(options.proxyEndpoint || '').trim();
  if (proxy) {
    for (const id of FALLBACK_ORDER) {
      const provider = PROVIDERS.find((item) => item.id === id)!;
      try {
        return await callProxy(provider, options.messages, options);
      } catch {
        // Try next provider silently.
      }
    }
  }
  for (const id of FALLBACK_ORDER) {
    const key = String(options.byokKeys?.[id] || '').trim();
    if (!key) continue;
    const provider = PROVIDERS.find((item) => item.id === id)!;
    try {
      return await fetchChat(provider, options.messages, key, options);
    } catch {
      // Try next provider silently.
    }
  }
  if (!options.disableKeyless) {
    for (const entry of KEYLESS_PROVIDERS) {
      try {
        return await fetchKeyless(entry, options.messages, options.signal);
      } catch {
        // Try next keyless provider silently.
      }
    }
  }
  throw new Error('no provider available');
}

export interface ChatVisiblePattern {
  name: string; direction: string; score: number; passCount?: number; checkCount?: number;
  tier?: string; przMid: number; tp1: number; sl: number; completed?: boolean;
}

export interface ChatLevelContext {
  source: string;
  price: number;
  equation?: string;
  detail?: string;
  why?: string[];
  plan?: {
    kind?: string;
    school?: string;
    direction?: string;
    entry: number;
    sl: number;
    targets: Array<{ label: string; price: number }>;
    count?: number;
    confidence?: number;
    hitTp?: number;
    rMultiple?: number;
  };
}

export interface ChatAnswerContext {
  level?: ChatLevelContext | null;
  patterns?: ChatVisiblePattern[];
  livePrice?: number;
  activeSchools?: string;
  statsByName?: Record<string, { samples: number; targetRate: number }>;
}

export interface ShortChartContext {
  symbol: string;
  frame: string;
  price?: number;
  schools?: string[];
  setups?: number;
  harmonics?: number;
  elliott?: number;
  lowestTf?: string;
  live?: { direction: string; entry: number; sl: number; tp1: number; tp2: number; tp3: number; winRate?: number; school?: string; pattern?: string } | null;
  nearestPattern?: { name: string; direction: string; score: number; prz: number; tp1: number; sl: number } | null;
  level?: ChatLevelContext | null;
}

const fmtNum = (value: number) => Number.isFinite(value) && value > 0
  ? value.toLocaleString('en-US', { maximumFractionDigits: value < 10 ? 4 : 2 })
  : '—';

export function sanitizeLevel(level: ChatLevelContext | null | undefined): ChatLevelContext | null {
  if (!level || !Number.isFinite(level.price)) return null;
  return {
    source: String(level.source || '').slice(0, 80),
    price: level.price,
    equation: level.equation ? String(level.equation).slice(0, 160) : undefined,
    detail: level.detail ? String(level.detail).slice(0, 200) : undefined,
    why: Array.isArray(level.why) ? level.why.slice(0, 3).map((line) => String(line).slice(0, 140)) : undefined,
    plan: level.plan ? {
      kind: level.plan.kind,
      school: level.plan.school ? String(level.plan.school).slice(0, 60) : undefined,
      direction: level.plan.direction,
      entry: level.plan.entry,
      sl: level.plan.sl,
      targets: (level.plan.targets || []).slice(0, 4).map((t) => ({ label: String(t.label).slice(0, 10), price: t.price })),
      count: level.plan.count,
      confidence: level.plan.confidence,
      hitTp: level.plan.hitTp,
      rMultiple: level.plan.rMultiple,
    } : undefined,
  };
}

/**
 * Builds a short, sanitized chart note for the LLM. Never includes raw trade
 * dumps, full pattern arrays, journal data, or long detail strings.
 */
export function buildShortContextNote(ctx: ShortChartContext): string {
  const lines: string[] = [];
  const parts: string[] = [`الأصل=${String(ctx.symbol || '').toUpperCase()}`, `الفريم=${ctx.frame}`];
  if (ctx.price && ctx.price > 0) parts.push(`السعر الحالي=${fmtNum(ctx.price)}`);
  if (ctx.schools?.length) parts.push(`المدارس (الكل)=${ctx.schools.slice(0, 8).join('،')}`);
  if (ctx.setups != null) parts.push(`عدد الإعدادات=${ctx.setups}`);
  if (ctx.harmonics != null) parts.push(`أنماط هارمونيك=${ctx.harmonics}`);
  if (ctx.elliott != null) parts.push(`تسلسلات إليوت=${ctx.elliott}`);
  lines.push(`الشارت: ${parts.join(' · ')}`);
  if (ctx.live) {
    lines.push(`إشارة حية: ${ctx.live.direction === 'long' ? 'شراء' : 'بيع'} · دخول ${fmtNum(ctx.live.entry)} · وقف ${fmtNum(ctx.live.sl)} · أهداف ${fmtNum(ctx.live.tp1)} / ${fmtNum(ctx.live.tp2)} / ${fmtNum(ctx.live.tp3)}${ctx.live.school ? ` · المدرسة ${String(ctx.live.school).slice(0, 40)}` : ''}${ctx.live.pattern ? ` · النمط ${String(ctx.live.pattern).slice(0, 50)}` : ''}`);
  }
  if (ctx.nearestPattern) {
    const p = ctx.nearestPattern;
    lines.push(`أقرب نموذج توافقي: ${p.name} (${p.direction === 'bull' ? 'صعودي' : 'هبوطي'}) مطابقة ${p.score}% · منطقة الانعكاس ${fmtNum(p.prz)} · هدف أول ${fmtNum(p.tp1)} · وقف ${fmtNum(p.sl)}`);
  }
  const level = sanitizeLevel(ctx.level);
  if (level) {
    lines.push(`المستوى المحدد: ${level.source} عند ${fmtNum(level.price)}${level.detail ? ` — ${level.detail}` : ''}`);
    if (level.plan) {
      const p = level.plan;
      lines.push(`سياق الإعداد: ${p.school || ''}${p.direction ? ` · اتجاه ${p.direction === 'long' || p.direction === 'صعود' ? 'صعودي' : p.direction === 'short' || p.direction === 'هبوط' ? 'هبوطي' : p.direction}` : ''} · دخول ${fmtNum(p.entry)} · وقف ${fmtNum(p.sl)} · أهداف ${p.targets.map((t) => `${t.label} ${fmtNum(t.price)}`).join(' / ')}${p.count ? ` · عدد الصفقات ${p.count}` : ''}${p.confidence ? ` · ثقة ${p.confidence}%` : ''}`);
    }
    if (level.why?.length) lines.push(`سبب الخط: ${level.why.join(' | ')}`);
  }
  return lines.join('\n');
}

const PLATFORM_FAQ_AR: Array<{ test: RegExp; answer: string }> = [
  {
    test: /كيف أبدأ|كيف أستخدم|شرح المنصة|ما هي المنصة|ازاي استخدم|إزاي أستخدم|help|how to use|platform|what can you do|ماذا تفعل/i,
    answer: 'المنصة 3 مناطق: فوق الشارت شرائح المدارس (فعّل مدرسة أو أكثر)، الشارت في المنتصف (المس أي مكان تظهر بطاقة قصيرة، واضغط مطوّل يظهر الخط الذهبي وسبب الخط)، وتحت الشارت لوحة الاستراتيجيات والأهداف.\nزر ✏️ يمين فوق يفتح أدوات الرسم، وزر محلل AI على الشمال يفتح التحليل الكامل، والشات العائم اسأله عن أي شيء.\nاسألني عن أي مدرسة أو مستوى أو أداة وأشرحها لك ببساطة.',
  },
  {
    test: /الشرائح|المدارس|شرح المدارس|school|schools|طبقات|الاستراتيجيات/i,
    answer: 'شرائح المدارس فوق الشارت (SMC، هارمونيك، إليوت، جان، برايس أكشن، كوانت، فيوجن) كل واحدة تفعّل طبقة تحليل مختلفة.\nالمس الشريحة لتفعيلها أو إيقافها، واضغط مطوّل تفتح إعدادات العائلة.\nكل مدرسة ترسم أهدافها ومستوياتها على الشارت بشكل مستقل بدون تكرار.',
  },
  {
    test: /أدوات الرسم|الرسم|كيف أرسم|drawing|draw|✏️|الفرشاة|الهاند|-?harmonic|هارمونيك يدوي|إليوت يدوي/i,
    answer: 'زر ✏️ في أعلى يمين الشارت يفتح عمود الأدوات: خط بين نقطتين، خط ممتد، خط رأسي، خط أفقي، فيبوناتشي، مروحة جان، مربع 9، هارمونيك XABCD، إليوت، فرشاة، وصفقات شراء/بيع.\nاختر الأداة والمس الشارت لوضع النقاط (بعض الأدوات بالسحب المباشر)، واضغط مطوّل على الأداة لتغيير لونها.\nالمس أي رسمة بعد رسمها لتظهر أدوات النقل والنسخ والقفل والألوان والحذف.',
  },
  {
    test: /الضغط المطول|ضغطة مطولة|لمسة|اللمس|tap|long press|الخط الذهبي|البطاقة/i,
    answer: 'اللمسة السريعة على أي مكان في الشارت تفتح بطاقة قصيرة فقط بدون خط ذهبي: فوق شارة الهدف تظهر بطاقة الأهداف (دخول، وقف، أهداف، عدد الصفقات)، وفوق منطقة تظهر بطاقة شرح المنطقة، وغيرها بطاقة الشمعة.\nالضغط المطوّل (حوالي نصف ثانية) هو الذي يرسم الخط الذهبي ويفتح بطاقة «لماذا هذا الخط» في 2-3 أسطر، والتفاصيل الطويلة خلف زر «عرض التفاصيل».',
  },
  {
    test: /الأهداف|أهداف|زر الكل|الكل|🎯|targets|fit all/i,
    answer: 'زر «الكل» تحت يمين الشارت يرجع العرض لكل الشموع المحمّلة، وزر 🎯 بجانبه يظهر ويخفي أهداف المدارس (المحققة والمستقبلية).\nالمس أي شارة هدف (مثل TP1 أو ✓ ×3) لترى بطاقة الأهداف: الدخول والوقف والأهداف وعدد الصفقات.',
  },
  {
    test: /محلل|الذكاء|AI|الشات|شات|اسأل|chat|analyzer|copilot/i,
    answer: 'زر محلل AI على يسار الشارت يفتح التحليل الكامل (الإعدادات الحية، النماذج، الإحصائيات).\nالزر الذهبي العائم يفتح شات AZ AI: اسأله عن أي شيء — سؤال عام، عن المنصة، عن مستوى، أو عن الشارت — ويجيب بالعربية البسيطة مباشرة وبدون مفاتيح.\nلو المصادر المجانية مشغولة يرد عليك من البيانات المحلية بدون ما يقع.',
  },
  {
    test: /الفريم|فريم|timeframe|frame|1m|15m|4h|يومي|أسبوعي/i,
    answer: 'الفريم تحدد من قائمة الفريم أعلى الشارت (من دقيقة لسنة). تغيير الفريم يعيد تحميل الشموع من بينانس ويعيد حساب المدارس عليه.\nالشات يفهم لو سألت عن فريم مختلف مثل «حلل BTC على اليومي» ويحمّل الفريم المطلوب.',
  },
  {
    test: /الأرشيف|الماضي|past|archive|تاريخي|شوف الماضي/i,
    answer: 'تبويب «الماضي» في لوحة المحلل يعرض الإعدادات المحققة من الأرشيف (الأحدث أولًا) مع إمكانية الترقيم، وكل صف يمكن تثبيته على الشارت.\nبيانات الأرشيف تُبنى من شموع بينانس المغلقة نقطة بزمنها الصحيح بدون نظرة مستقبلية.',
  },
  {
    test: /Khulio|خوليو|VIP|في اي بي/i,
    answer: 'Khulio (خوليو) صفحة خاصة متاحة من الرابط المباشر /app-next/khulio/ وتعرض قائمة الأنماط التوافقية مع تثبيتها على الشارت.\nالضغط على أي نمط في قائمة خوليو يسلّط الضوء عليه (إطار ذهبي + منطقة الانعكاس + الهدف الأول).',
  },
  {
    test: /البيانات|مصدر|بينانس|Binance|لحظي|live|real.?time|السعر/i,
    answer: 'الشموع تُحمّل مباشرة من بينانس (REST أولًا ثم تحديث لحظي)، والذهب يستخدم PAXGUSDT كبديل مرقّم على بينانس.\nكل الحسابات (المدارس، الأنماط، الأهداف) تُحسب من الشموع المحمّلة فعليًا — مفيش أرقام وهمية.',
  },
  {
    test: /مجاني|بفلوس|اشتراك|سعر|price|free|cost|مفتاح|API/i,
    answer: 'المنصة والشات مجانيان بدون أي مفتاح أو تسجيل: الذكاء يستخدم مصادر مجانية مفتوحة المصدر تُستدعى مباشرة من متصفحك، ولو مشغولة يرد محليًا.\nمفيش أي مفاتيح تُخزّن على سيرفرنا ومفيش استهلاك لأي رصيد شخصي.',
  },
  {
    test: /إشعار|إشعارات|تنبيه|تنبيهات|alert|alerts/i,
    answer: 'الإشعارات تفعّلها من قائمة الإشعارات في شريط الأدوات، وتنبّهك عند وجود إعداد AI/GPL قوي أو نافذة أسبكت فلكية على الأصل والفريم الحاليين.',
  },
  {
    test: /خصوصية|privacy|بياناتي|آمن/i,
    answer: 'حساباتك وإعداداتك ورسوماتك محفوظة في متصفح جهازك (localStorage) ولا تُرفع لسيرفرنا.\nأسئلة الشات تذهب مباشرة من متصفحك لمصدر الذكاء المجاني فقط وقت السؤال.',
  },
];

const PLATFORM_FAQ_EN: Array<{ test: RegExp; answer: string }> = [
  { test: /how to use|platform|what can you do|help/i, answer: 'AZ Chart.ai has 3 zones: school chips above the chart, the chart in the middle (quick tap = short card only, long press = gold line + why), and the strategy dock below.\n✏️ top-right opens drawing tools, the AI button on the left opens the full analyzer, and the floating gold orb is the AZ AI chat — ask it anything in plain language.' },
  { test: /school|layer/i, answer: 'The chips above the chart enable analysis schools (SMC, Harmonics, Elliott, Gann, Price Action, Quant, Fusion). Tap to toggle, long-press for family settings. Each school draws its own targets and levels without duplicates.' },
  { test: /draw|brush|pencil|✏️/i, answer: '✏️ top-right opens the drawing column: segment, ray, vertical, horizontal, Fibonacci, Gann fan, Square of 9, manual harmonic, manual Elliott, free brush and long/short positions.\nLong-press a tool to pick its colour; tap any placed drawing for move/copy/lock/colour/width/dash/delete actions.' },
  { test: /tap|long.?press|gold line|card/i, answer: 'Quick tap opens a short card only (no gold line): target badge → targets card, zone → plain zone explanation, elsewhere → candle card.\nLong press (~0.5s) draws the gold line and opens the concise “Why this line?” card, with full details behind “Show details”.' },
  { test: /target|🎯|fit all/i, answer: '“All” fits every loaded candle, and 🎯 toggles achieved + future school targets. Tap any target badge to see entry, stop, targets and trade count.' },
  { test: /free|cost|price|key|api/i, answer: 'The platform and AI chat are free with no key or signup: AI uses free open-source keyless providers called directly from your browser, with a local structured fallback when they are busy.' },
];

/** Built-in platform help FAQ — concise, deterministic, no network needed. */
export function platformHelpAnswer(question: string, symbol?: string, frame?: string): string | null {
  const q = String(question || '');
  const isAr = /[\u0600-\u06FF]/.test(q);
  const list = isAr ? PLATFORM_FAQ_AR : PLATFORM_FAQ_EN;
  for (const item of list) {
    if (item.test.test(q)) {
      // Only treat as platform help when the question isn't clearly about chart analysis/levels.
      if (/حلل|اتجاه|إعداد|مستوى|دعم|مقاومة|سعر|هدف السعر|entry|setup|signal/i.test(q) && !/المنصة|الشات|الرسم|الشريحة|الأرشيف|Khulio|مجاني|كيف أستخدم|كيف أبدأ/i.test(q)) return null;
      return item.answer;
    }
  }
  return null;
}

export function localDeterministicAnswer(question: string, card: { direction: string; school: string; pattern?: string; confluence: number; entry: number; sl: number; tp1: number; tp2: number; tp3: number } | null, symbol: string, frame: string, ctx?: ChatAnswerContext): string {
  const lower = String(question || '').toLowerCase();
  const fmtValue = (value: number) => Number.isFinite(value) && value > 0
    ? value.toLocaleString('en-US', { maximumFractionDigits: value < 10 ? 4 : 2 })
    : '—';
  const isAr = /[\u0600-\u06FF]/.test(String(question || ''));
  const SCHOOLS_AR: Record<string, string> = {
    gann: 'جان والفلك', smc: 'السيولة الذكية SMC', elliott: 'موجات إليوت',
    harmonics: 'التوافقية', harmonic: 'التوافقية', priceaction: 'البرايس أكشن',
    quant: 'الكوانت', volume: 'الحجم وتدفق الأوامر', omni: 'الفيوجن الشامل',
  };
  const SCHOOLS_EN: Record<string, string> = {
    gann: 'Gann & Astro', smc: 'Smart Money', elliott: 'Elliott Waves',
    harmonics: 'Harmonics', harmonic: 'Harmonics', priceaction: 'Price Action',
    quant: 'Quant', volume: 'Volume & Order Flow', omni: 'Omni Fusion',
  };
  const schoolName = (raw?: string) => {
    const key = String(raw ?? '').trim().toLowerCase().replace(/[\s_-]/g, '');
    if (!key) return '';
    return (isAr ? SCHOOLS_AR[key] : SCHOOLS_EN[key]) || String(raw);
  };
  const noSignal = `لا توجد إشارة حية حالياً على ${symbol.toUpperCase()} · ${frame}. فعّل مدرسة من الشرائح العلوية (مثل SMC أو جان) وانتظر اكتمال الفحص، أو انقر أي مستوى على الشارت ثم اسألني عنه.`;
  const cardHead = (): string => {
    if (!card) return '';
    const sch = schoolName(card.school);
    const pat = card.pattern ? `${isAr ? 'بنمط' : 'pattern'} ${card.pattern}` : '';
    const via = [sch, pat].filter(Boolean).join(' · ');
    return `الاتجاه ${card.direction} بتقارب ${card.confluence}%${via ? ` عبر ${via}` : ''}`;
  };
  // Greetings are answered as greetings — before any analysis routing.
  if (/^(مرحبا|مرحبًا|اهلا|أهلا|السلام عليكم|سلام|هاي|hi|hello|hey)[\s!؟?.،]*$/.test(String(question || '').trim().toLowerCase())) {
    return isAr ? 'أهلاً وسهلاً بك 👋 كيف أساعدك في تحليل الشارت اليوم؟' : 'Hello! How can I help you analyze the chart today?';
  }
  // R/S — no live card needed.
  if (/r\s*\/\s*s|ما معنى r|مضاعف|risk|ريسك/.test(lower)) return 'R = مضاعف المخاطرة. لو مسافة الوقف 100 نقطة، فـ 1R = 100 و2R = 200 و5R = 500. مستوى R/S في البطاقة بيوضّح المخاطرة مقابل العائد.';
  // Tapped-level explanation — works without a card.
  if (ctx?.level && /اشرح|لماذا|مستوى|level|explain|equation|معادلة|هذا الخط/.test(lower)) {
    const lvl = ctx.level;
    const src = String(lvl.source || '');
    const dist = ctx.livePrice && ctx.livePrice > 0
      ? `السعر الحالي ${fmtValue(ctx.livePrice)} ويبعد عن المستوى ${Math.abs((lvl.price - ctx.livePrice) / ctx.livePrice * 100).toFixed(2)}% (${lvl.price >= ctx.livePrice ? 'المستوى فوق السعر = مقاومة محتملة' : 'المستوى تحت السعر = دعم محتمل'}).`
      : '';
    if (lvl.plan) {
      const p = lvl.plan;
      const dir = /long|صعود/i.test(String(p.direction || '')) ? 'صعودي' : /short|هبوط/i.test(String(p.direction || '')) ? 'هبوطي' : String(p.direction || '');
      return [
        `${src} عند ${fmtValue(lvl.price)} — جزء من إعداد ${p.school || ''} ${dir ? `(${dir})` : ''}.`,
        `الدخول ${fmtValue(p.entry)} · الوقف ${fmtValue(p.sl)} · الأهداف: ${p.targets.map((t) => `${t.label} ${fmtValue(t.price)}`).join(' / ') || '—'}.`,
        `${p.count ? `عدد الصفقات في المنطقة: ${p.count}. ` : ''}${p.confidence ? `ثقة الإعداد ${Math.round(p.confidence)}%. ` : ''}${p.hitTp ? `وصل السعر لـ TP${p.hitTp}${p.rMultiple ? ` (${p.rMultiple.toFixed(2)}R)` : ''}. ` : ''}${dist}`.trim(),
      ].filter(Boolean).join('\n');
    }
    if (lvl.why?.length) {
      return [...lvl.why.slice(0, 3), dist].filter(Boolean).join('\n');
    }
    const aspectGloss = /conj|اقتران/i.test(src) ? 'اقتران (Conj): جرم وكوكب عند نفس الدرجة تقريبًا، فيُعامل السعر كمرآة لدرجته على مقياس الوحدة.'
      : /opp|مقابلة/i.test(src) ? 'مقابلة (Opp): فرق 180° بين الدرجتين، وهي نقطة انعكاس كلاسيكية في المنهج.'
      : /trine|تثليث/i.test(src) ? 'تثليث (Trine): فرق 120° بين الدرجتين.'
      : /square|تربيع/i.test(src) ? 'تربيع (Square): فرق 90° بين الدرجتين.'
      : /sextile|سداسي/i.test(src) ? 'سداسي (Sextile): فرق 60° بين الدرجتين.'
      : 'مستوى محسوب من درجة فلكية × وحدة السعر مضافًا إليها دورات كاملة.';
    const eq = lvl.equation ? ` المعادلة: ${lvl.equation}.` : '';
    const det = lvl.detail ? ` ${String(lvl.detail).slice(0, 180)}.` : '';
    return `هذا المستوى (${src} عند ${fmtValue(lvl.price)}) مرسوم لأنه ${aspectGloss}${eq}${det}${dist ? ` ${dist}` : ''} كسره/اختراقه بإغلاق شمعة يبطل قراءته.`;
  }
  const patterns = ctx?.patterns ?? [];
  const liveRef = ctx?.livePrice && ctx.livePrice > 0 ? ctx.livePrice : 0;
  const sortedPatterns = [...patterns].sort((a, b) => (liveRef > 0
    ? Math.abs(a.przMid - liveRef) - Math.abs(b.przMid - liveRef)
    : (b.score ?? 0) - (a.score ?? 0)));
  const patternLine = (pt: ChatVisiblePattern) => {
    const stat = ctx?.statsByName?.[pt.name];
    const hist = stat && stat.samples >= 30 ? ` · وصول كامل تاريخي ${stat.targetRate}% (${stat.samples} عينة)` : '';
    const fits = pt.checkCount ? ` (${pt.passCount}/${pt.checkCount} · طبقة ${pt.tier ?? 'C'})` : '';
    return `${pt.direction === 'bull' ? '▲' : '▼'} ${pt.name} مطابقة ${pt.score}%${fits} · PRZ ${fmtValue(pt.przMid)} · TP1 ${fmtValue(pt.tp1)}${hist}`;
  };
  if (/كم نموذج|عدد النماذج|كم نمط|عدد الأنماط|اذكر النماذج|ما النماذج|count.*pattern|patterns.*count|list.*pattern/.test(lower)) {
    if (!patterns.length) return `لا نماذج هارمونيك ظاهرة على ${symbol.toUpperCase()} · ${frame} حاليًا. جرّب فريمًا آخر أو فعّل طبقة الهارمونيك.`;
    const lines = sortedPatterns.slice(0, 8).map((pt, i) => `${i + 1}. ${patternLine(pt)}`);
    return `على ${symbol.toUpperCase()} · ${frame} يوجد ${patterns.length} نموذج هارمونيك ظاهر${liveRef > 0 ? ' (مرتبة بالأقرب للسعر الحالي)' : ''}:\n${lines.join('\n')}${patterns.length > 8 ? `\n…و${patterns.length - 8} أخرى. اسأل باسم نمط محدد للتفاصيل.` : ''}`;
  }
  if (/الأقرب|اقرب|أقرب|nearest/.test(lower) && patterns.length) {
    const ref = liveRef || patterns[0].przMid;
    const nearest = sortedPatterns[0];
    const dist = ref > 0 ? (Math.abs(nearest.przMid - ref) / ref) * 100 : 0;
    return `أقرب نموذج للسعر الحالي (${fmtValue(ref)}): ${patternLine(nearest)} — المسافة ${dist.toFixed(2)}% من PRZ.`;
  }
  const namedPattern = sortedPatterns.find((pt) => lower.includes(pt.name.toLowerCase()));
  if (namedPattern) {
    return `${patternLine(namedPattern)}. الوقف ${fmtValue(namedPattern.sl)}، ${namedPattern.completed ? 'اكتمل لمس PRZ' : 'لم يلمس PRZ بعد'}.`;
  }
  if (/إحصائيات|احصائيات|إحصاء|احصاء|stats|statistics/.test(lower)) {
    const entries = Object.entries(ctx?.statsByName ?? {}).filter(([, v]) => v && v.samples > 0);
    if (!entries.length) return card ? `لا أرشيف إحصائي محفوظ بعد لهذا السؤال. حالياً: ${cardHead()} — دخول ${fmtValue(card.entry)} ووقف ${fmtValue(card.sl)}.` : noSignal;
    const total = entries.reduce((acc, [, v]) => acc + v.samples, 0);
    const wavg = Math.round(entries.reduce((acc, [, v]) => acc + v.targetRate * v.samples, 0) / Math.max(1, total));
    const top = entries.slice().sort((a, b) => b[1].samples - a[1].samples).slice(0, 3)
      .map(([name, v]) => `${name} ${v.targetRate}% (n=${v.samples})`).join(' · ');
    return `إحصائيات الأنماط التاريخية: متوسط الوصول الكامل ${wavg}% من إجمالي ${total} عينة عبر ${entries.length} نمطاً موثقاً. الأكثر عينات: ${top}.${card ? ` حالياً: ${cardHead()}.` : ''}`;
  }
  if (/قارن المدارس|مقارنة المدارس|أي مدرسة أقوى|اقوى مدرسة|أقوى مدرسة|compare.*school|best school/i.test(lower)) {
    if (!card) return noSignal;
    const sch = schoolName(card.school);
    return `المدرسة المهيمنة على ${symbol.toUpperCase()} · ${frame} حالياً هي ${sch || 'غير محددة'}${card.pattern ? ` (نمط ${card.pattern})` : ''} بتقارب ${card.confluence}%. لا أملك ترتيباً عددياً حياً لباقي المدارس في هذه اللحظة — فعّل أكثر من مدرسة وقارن بطاقاتها في المحلل.`;
  }
  if (/حالة الشارت|حالة السوق|وضع الشارت|market status|chart state|market overview/i.test(lower)) {
    if (!card) return noSignal;
    const weak = card.confluence < 60 ? `لا يوجد إعداد قوي الآن — أعلى تقارب ${card.confluence}% فقط، فالتعليق التالي مرجعي لا تنفيذي. ` : '';
    return `${weak}${symbol.toUpperCase()} · ${frame}: ${cardHead()}. الدخول ${fmtValue(card.entry)} والوقف ${fmtValue(card.sl)} وTP1 ${fmtValue(card.tp1)}.${patterns.length ? ` الأنماط التوافقية الظاهرة: ${patterns.length}.` : ''}`;
  }
  if (/tp|هدف|أهداف|اهداف|target/.test(lower)) {
    if (!card) return noSignal;
    return `أهداف ${symbol.toUpperCase()} على ${frame}: TP1 ${fmtValue(card.tp1)} · TP2 ${fmtValue(card.tp2)} · TP3 ${fmtValue(card.tp3)}. الوقف ${fmtValue(card.sl)}. TP4 وTP5 مضافين في البحث كأهداف ممتدة.`;
  }
  if (/rare|نادرة/.test(lower)) return 'RARE يعني إن النمط أو المستوى ظهر مرة لثلاث مرات بس في البيانات المحمّلة. ده observed مش نسبة فوز موثوقة.';
  if (/غان|gann|فلك|astro|زمن/.test(lower)) {
    if (!card) return noSignal;
    return `المدرسة المهيمنة حاليًا: ${schoolName(card.school) || card.school}. التقارب ${card.confluence}% — الخطوط الفلكية بتتحسب من الدرجة × وحدة السعر + دورات 360°.`;
  }
  if (/smc|مال|سيولة|liquidity/.test(lower)) {
    if (!card) return noSignal;
    return `قراءة السيولة: ${cardHead()}، دخول ${fmtValue(card.entry)}. ابحث عن تجمعات السيولة قبل TP1.`;
  }
  if (!/حلل|تحليل|اتجاه|إعداد|سعر|دخول|هدف|أهداف|قارن|مدرسة|buy|sell|long|short|analysis|setup|trend|price|حالة/.test(lower)) {
    return isAr
      ? 'مصادر الذكاء المجانية مشغولة دلوقتي (ضغط على الخدمات المجانية). جرّب تسألني تاني بعد دقيقة، أو اسألني عن المنصة أو الشارت أو أي مستوى وهديك إجابة فورية من البيانات المحلية.'
      : 'The free AI providers are busy right now. Try again in a minute, or ask me about the platform, chart, or any level for an instant local answer.';
  }
  if (!card) return noSignal;
  const weak = card.confluence < 60 ? `لا يوجد إعداد قوي الآن — أعلى تقارب ${card.confluence}% فقط، فالتعليق التالي مرجعي لا تنفيذي. ` : '';
  return `${weak}${symbol.toUpperCase()} · ${frame}: ${cardHead()}. الدخول ${fmtValue(card.entry)} والوقف ${fmtValue(card.sl)}.`;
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
