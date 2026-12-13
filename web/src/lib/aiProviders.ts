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
    return card
      ? `سؤال عام وإجابته المحلية محدودة. عن الشارت الحالي (${symbol.toUpperCase()} · ${frame}): ${cardHead()}، دخول ${fmtValue(card.entry)} ووقف ${fmtValue(card.sl)}. اسأل عن التحليل أو الأهداف أو R/S لتفاصيل أدق.`
      : noSignal;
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
