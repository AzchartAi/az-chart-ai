# AZ AI — إعداد المزودات المجانية (Groq / Cloudflare / OpenRouter)

هذا دليل داخلي لتشغيل AZ AI Chat بمزودات مجانية. **ما تكتب أي مفتاح في الشات أو في ملفات المشروع.**

## الطريقتان

### ١) BYOK — الأسهل، مفاتيحك على جهازك فقط
1. افتح `AZ AI Chat` من الزر الذهبي → تبويب **🔌 مصادر الذكاء**.
   الخيارات مرتّبة: Cloudflare ثم Groq ثم OpenRouter، وبعدها الاحتياطي والـ Proxy.
2. أدخل واحدًا أو أكثر:
   - `cloudflare`: API Token + `Cloudflare Account ID`.
   - `groq`: API key من https://console.groq.com/keys.
   - `openrouter`: API key من https://openrouter.ai/keys.
3. اترك **Proxy Endpoint** فارغًا.
4. اكتب سؤالًا في الشات. المستخدم العادي هيشوف «private · محلي» فقط، والمسؤول يشوف حالة المزود زي `cloudflare:@cf/openai/gpt-oss-20b` داخل Vault.

المفاتيح بتتخزن في `localStorage` على جهازك فقط (`az-ai-byok-v1`, `az-cf-account-v1`). مفيش مفتاح يتبعت للمشروع أو يتحفظ في Git.

### ٢) Proxy — الأنسب لو بتشغّل المنصة لناس تانية
1. انشر `workers/az-ai-proxy.js` على Cloudflare Workers:
   ```bash
   wrangler deploy workers/az-ai-proxy.js --name az-ai-proxy
   wrangler secret put CF_API_TOKEN
   wrangler secret put CF_ACCOUNT_ID
   wrangler secret put GROQ_API_KEY
   wrangler secret put OPENROUTER_API_KEY
   ```
2. في تبويب **Providers** اكتب رابط الـ Worker في **Proxy Endpoint**:
   `https://az-ai-proxy.YOUR_SUBDOMAIN.workers.dev`
3. سيب مفاتيح BYOK فاضية — السر هيبقى في الـ Worker فقط.

## ترتيب الاستخدام المجاني
الترتيب الحالي بيبدأ بالأكبر حصة مجانية:

1. **Cloudflare Workers AI** — 10,000 Neurons/day → `@cf/openai/gpt-oss-20b`
2. **Groq** — 1,000 requests/day → `openai/gpt-oss-20b`
3. **OpenRouter** — 50/day → `openrouter/free`
4. Requesty — 200/day
5. Gemini — 200/day
6. `local:deterministic` — إجابات قواعد ثابتة لو مفيش مفتاح

لو مفيش أي مفتاح أو Proxy، الشات هيشتغل بالوضع المحلي بس.

## توليد الصور
زر «ولّد صورة PNG» يستخدم Cloudflare FLUX:
- BYOK: `CF_API_TOKEN` + `Cloudflare Account ID`.
- أو Proxy: الـ Worker لازم يضيف `/image` (نفس الـ token بتاع Cloudflare).

الصور بس، مفيش فيديو ومفيش إزالة watermark.

## تنبيه أمان
التوكنات اللي انكشفت في الشات قبل كده لازم تتعمل لها **Revoke** من صفحات GitHub وVercel. ما تعملش استخدام لها تاني.
