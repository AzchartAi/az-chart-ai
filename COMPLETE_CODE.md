## LINK.txt
````txt
AZ استراتيجي — رابط فتح الشارت من التليفون
https://eco-featured-biodiversity-nitrogen.trycloudflare.com/app-next/

هذا هو الرابط الأساسي. النسخة القديمة ما زالت متاحة على الجذر "/" كـ fallback،
لكن المفضّل فتح /app-next/ لأنها النسخة المحدّثة بالكامل.

الجديد في النسخة /app-next/:
- Next.js 16 + React 19 + Tailwind CSS (static export).
- واجهة Clean Slate: مفيش أي تعليمات أو ملاحظات مطوّرة ظاهرة في الواجهة.
- موبايل edge-to-edge: الشارت بعرض 100% وارتفاع ≈86.7% من الشاشة،
  وكل اللوحات العريضة بقت slide-over drawers.
- Y-axis أرقام فقط؛ كل التسميات (BOS / FVG / Supply OB / CHoCH / Venus…)
  floating badges داخل الشارت بتباعد رأسي 18px.
- محرك SMC لايف: Swings (افتراضي 5)، BOS/CHoCH، Order Blocks، FVG،
  EQH/EQL بتسامح 0.1%، ومستويات Strong/Weak — مع تحديث Binance WebSocket.
- ستة pills أعلى الشارت مع toggle + gear + × لك طبقات الاستراتيجية.
- درجات إعدادات مستقلة: GPL (11×5 + وحدة/دورات/نمط)، SMC (swing/mitigation/ألوان)،
  وSQ9/Gann Fan (pivot تلقائي أو يدوي + زوايا + مستويات).
  وGPL: تحديد الدورة النشطة تلقائيًا من السعر الحي + تكرار الدورات أعلى/أسفل السعر.
- تبديل عربي/إنجليزي فوري من الهيدر أو شريط الموبايل.
- Binance فقط: BTC / ETH / SOL.

3 أوضاع شارت: AZ (طبقات + AI + رسم + لايف) / تريدفيو Widget / برو المقفول بترخيص.
الرابط تم التحقق منه 200، و npm run verify نجح بكل السuites بدون أخطاء.

ملاحظة: الرابط ده من localhost.run ومفيش شاشة تأكيد قبل الشارت. شغّال معاه
keep-alive كل 45 ثانية عشان الدومين ما ينامش. لو توقف، قولي وأعمل لك واحد جديد.
````

## README.md
````md
# AZ استراتيجي — AZ Strategy

شارت **AZ استراتيجي** المحلي فيه **أزرار تبديل** زي المنصة: كل زر يرسم الاستراتيجية المختارة، ونفس الزر يلغيها. النسخة دي فيها إعدادات يدوية لكل أداة، وإطارات زمنية من الدقيقة للأسبوع، وشكل أقرب للمنصة.

## النسخة المحدّثة (Next.js / React / Tailwind)

النسخة المفضّلة دلوقتي هي `web/` (Next.js 16 + React 19 + Tailwind CSS)، والـ static export اتولّد في `app-next/`.

**الرابط العام:** https://eco-featured-biodiversity-nitrogen.trycloudflare.com/app-next/

النسخة القديمة (`index.html` في الجذر) لسه شغّالة كـ fallback، بكل المزايا القديمة.

### تحسينات النسخة الجديدة
1. **قواعد Clean Slate:** مفيش أي تعليمات أو ملاحظات مطوّرة ظاهرة في HTML. اللوحة الإعلامية القديمة وحوار الـ 60fps اتشالوا، وفيه اختبار Playwright يفشل لو رجعوا.
2. **Mobile edge-to-edge:** على شاشات `<768px` الشارت بعرض **100%** وارتفاع **≈86.7%** من Viewport. كل اللوحات العريضة (Analysis / Watchlist / Settings) بقت slide-over drawers، والشريط العلوي صف واحد قابل للتمرير + bottom nav ثابت.
3. **Clean Y-axis + Badges:** محور Y أرقام فقط. كل الأسماء (`Venus`, `BOS`, `FVG`, `Supply OB`, `Demand OB`, `CHoCH`, `EQH`, `Strong High`) تترسم كـ floating pills داخل canvas مع تباعد رأسي إلزامي **18px** وأولوية hiding عند الزحام.
4. **محرك SMC حقيقي:** `web/src/lib/smc.ts` يحسب Swings (افتراضي 5)، BOS/CHoCH، Order Blocks (عرض/طلب + mitigation Wick/Close)، Fair Value Gaps، EQH/EQL بتسامح 0.1%، ومستويات Strong/Weak. النتيجة تُحدَّث لحظيًا مع WebSocket بينانس.
5. **أدوات على الشارت:** ستة pills أعلى يسار الشارت: `GPL Lines`, `BOS / CHoCH`, `Order Blocks`, `Fair Value Gaps`, `Equal Levels`, `Strong / Weak`. كل pill فيه toggle + gear + ×.
6. **Modals لكل استراتيجية:**
   - **GPL:** مصفوفة 11 كوكب × 5 أسبكتات، Geocentric/Heliocentric باتجاهات Fwd/Mirror/Average، وحدة سعر `0.10/1/10/100/1000/Auto` + قيمة مخصصة، دورات `[1..5]` افتراضي 1، نمط/سماكة، وتاريخ كامل OFF.
   - **SMC:** Swing Length 3–20، mitigation، Max Active OBs، FVG threshold، tolerance، و6 color pickers.
   - **SQ9 + Gann Fan:** pivot تلقائي (أعلى قمة/أدنى قاع) أو يدوي بالنقر على الشارت، زوايا `1x1/2x1/1x2/4x1/1x4`، ومستويات `45/90/180/270/360°`.
   - **GPL cycle anchoring:** الدورة النشطة بتتحدد من السعر الحي، والدورات تتكرر أعلى وأسفل السعر لتغطية كل النافذة المرئية.
7. **i18n AR/EN:** قاموسان hardcoded (`ar.json` / `en.json`) مع زر تبديل في الهيدر وشريط الموبايل، و`translate="no"` + `meta notranslate`.

### هيكل الكود الموديولر
```
web/src/app/page.tsx                     # التخطيط + الحالة + الربط + اللغة
web/src/components/GannamoChart.tsx      # lightweight-charts + overlay + GPL/SMC/Gann
web/src/components/StrategyPills.tsx     # أدوات الشارت الستة
web/src/components/SettingsDrawer.tsx    # شيل درج موحّد
web/src/components/GplDrawer.tsx         # إعدادات الكواكب
web/src/components/SmcSettingsDrawer.tsx # إعدادات SMC
web/src/components/GannSettingsDrawer.tsx# إعدادات SQ9 + Fan
web/src/components/MobileToolbar.tsx     # شريط الموبايل
web/src/components/BottomNav.tsx         # التنقل + Watchlist
web/src/lib/smc.ts                       # محرك SMC
web/src/lib/gannTools.ts                 # Pivot / Fan / SQ9
web/src/lib/useBinanceLive.ts            # WebSocket لايف
web/src/lib/gann.ts                      # محرك الأسبكتات
web/src/lib/badges.ts                    # منع التداخل 18px
web/src/lib/data.ts                      # تحميل البيانات
web/src/i18n/ar.json · en.json           # القاموسان
web/scripts/prepare-data.mjs             # تجهيز البيانات
web/scripts/copy-export.mjs              # نسخ الـ export
```

## التشغيل

لازم تشغّل سيرفر (ملفات الإطارات السريعة JSON بتُقرأ عبر HTTP):

```
cd /root/workspace/gann-strategy-chart
npm run serve        # http://localhost:8080
```

من التليفون: استخدم رابط Cloudflare اللي بعتولك، أو شغّل السيرفر على الشبكة:

```
python3 -m http.server 8080 --bind 0.0.0.0
```

> فتح `index.html` مباشرة من لوحة الملفات مش هيشغّل الإطارات السريعة (fetch محجوز على `file://`) — استخدم المتصفح/السيرفر.

## محركات الشارت الثلاثة (Smart Router)
في شريط أعلى الصفحة تقدر تبدّل بين 3 أوضاع، وكل واحد بيتفوق في حاجة:

| الوضع | المحرك | بيتفوق في | لايف | أدوات الرسم | طبقات AZ + AI |
|---|---|---|---|---|---|
| 🧠 **AZ** (الافتراضي) | `lightweight-charts` v5 | التحليل الفلكي/الزمني/السعري/الموجي + الرسم الذكي | Binance WebSocket | أفقي، رأسي، ترند، فيبوناتشي، ممحاة | ✅ كامل |
| 📈 **تريدفيو** | TradingView Widget (`tv.js`) | تجربة TradingView Advanced Chart وشريط رسم أصلي | من TradingView | ✅ أصلي | ❌ (iframe منفصل) |
| 🔒 **برو** | TradingView Charting Library | بياناتنا عبر Datafeed + كل أدوات المنصة | Binance Datafeed | ✅ | ✅ عبر adapter |

- زر **✨ اختر تلقائيًا** بيقرر المحرك حسب الحالة: لو عندك رسوم يدوية وطبقات AZ مطفية → يفتح تريدفيو؛ لو فيه طبقات/ذكاء → يفتح AZ؛ ولو adapter برو متاح → يفتح برو.
- الحالة (الوضع + السوق + الإطار) بتتخزن في الرابط `#mode=...&symbol=...&frame=...` وفي `localStorage`، فالرجوع للصفحة يرجّعك لنفس المشهد.
- الضغط على أي أداة استراتيجية أو زر الذكاء وهو في وضع تريدفيو/برو بيرجّعك تلقائيًا لوضع AZ.
- **وضع برو مقفول افتراضيًا** لأن Charting Library مش open-source ومحتاجة ترخيص. المحرك جهّز `Datafeed` من Binance؛ لو عندك المكتبة المرخّصة عرّف `window.GHANNAMO_TV_PRO_ADAPTER = { create(opts) { ... } }` قبل `app.js` وهيتفعّل لوحده.

## مطابقة تسجيل جان تشارت + الربط الذكي
- **لوحة الألوان** اتعدّلت زي الفيديو: شمس صفراء، زحل سماوي، مريخ أحمر، زهرة بنفسجية، المشتري برتقالي.
- **أسبكتات لكل كوكب على حدة**: `Sun Square` / `Mars Trine` / `Venus Sextile`… مع السعر الدقيق والزاوية وعدد الدورات. الاتجاه `Fwd (+)` أو `Rev (−)` قابل للتبديل.
- **7 قوالب جاهزة** في شريط جديد: `Conj Fwd`, `Square Fwd`, `Square Rev`, `Trine Fwd`, `Trine Rev`, `R: Lines`, `Full Map`.
- **امتداد المستقبل**: `0 / 1 / 2 سنة` يوسّع المساحة الزمنية على اليمين (من غير شموع وهمية) وتمدّ خطوط الكواكب والأسبكتات عليها.
- **أداة قياس الزاوية `∠`**: اضغط على أي خط أفقي فتظهر نافذة فيها السعر، الزاوية، الاتجاه، الدورات الفلكية. كمان فيه تراجع `℞` وأطوار قمر ومضاعف زاوية (Yeksel) ومرآة.
- **ربط ذكي AZ ↔ تريدفيو**: في وضع Widget فيه لوحة جسر بتعرض نفس السوق/الإطار/السعر لايف + رسوم AZ، مع زر «طبّق تحليل AZ» (يرجّعك ويشغّل الرسم الذكي) وزر «افتح نفس الإطار في TradingView».
- `window.GHANNAMO_BUS.snapshot()` بيرجّع حالة مشتركة (symbol/frame/layers/drawings/aspects/lastPrice) لأي تكامل خارجي.

## الرسم اليدوي والتحديث اللحظي (وضع AZ)
- شريط الرسم فوق الشارت: `╱` ترند، `━` أفقي، `┃` رأسي، `≡` فيبوناتشي، `∠` قياس زاوية، `🧽` ممحاة.
- اسحب من نقطة لنقطة لرسم أداة؛ الخطوط تمتد لليمين زي المنصة. الرسوم بتتحفظ لكل سوق/إطار في `localStorage` وتظهر في لوحة «رسومي اليدوية».
- الشارت الحقيقي بيسمح zoom/pan/crosshair ولمس الموبايل. مفيش أي صورة PNG/SVG أوmockup — كل الرسوم على canvas فوق مكتبة شارت فعلية.
- لايف Binance شغّال على `wss://stream.binance.com:9443/ws/<symbol>@kline_<interval>` ويحدّث آخر شمعة مباشرة (شارة «لايف» جنب العنوان). لو الاتصال انقطع، الشارت يفضل شغال على البيانات المحلية. السوكيت بيفضل شغال في الخلفية كمان في وضع تريدفيو عشان السعر والجسر المشترك يفضلوا لايف.

## الأسواق والمصدر

- **العملات الرقمية فقط**: BTCUSDT / ETHUSDT / SOLUSDT.
- **المصدر الحصري: Binance klines** — مفيش ياهو ولا مصادر تانية للكريبتو.
- اليومي والأسبوعي متولّدين من شموع Binance 1h (`data/binance.js` عبر `npm run data:binance`).
- الإفيميرس الفلكي من `astronomy-engine` (12:00 UTC).

## الإطارات الزمنية
`1m · 5m · 15m · 30m · 1H · 4H · 1D · 1W` (تسميات قياسية بنمط TradingView، مع الحفاظ على قيم `data-frame` القديمة في النسخة الأساسية).

- شموع الإطارات السريعة محفوظة في `data/tf/<سوق>/<إطار>.json`، فالتحميل من السيرفر المحلي فوري ومفيش انتظار شبكة وقت التحليل.
- خطوط الكواكب على الإطارات السريعة بتتعمل بـ **استيفاء ساعي** من الإفيميرس اليومي، فالخط بيتحرك مع الزمن بدل ما يثبت على قيمة اليوم.

## 🤖 الرسم الذكي التلقائي
زر واحد **«رسم ذكي تلقائي»** بيحلل السوق ويختار ويرسم أنسب تركيبة من الأدوات فورًا، كأنه متداول محترف بيعرف المدارس الأربع:

| المدرسة | اللي بيحلله النموذج |
|---|---|
| فلكية | الأسبكتات النشطة (Conj / Sextile / Square / Trine / Opposition) ومحطات الكواكب |
| زمنية | مربع التسعة SQ9، مربعات الزمن، التربيع والزمن، زوايا المروحة |
| سعرية | هيكل السوق SMC، BOS / CHoCH، Order Blocks و FVG |
| موجية | الأنماط الهارمونية (Gartley / Butterfly / Bat / Cypher) ومنطقة PRZ |

- النموذج **محلي بالكامل** (قواعد خبير + إحصاء) — مش محتاج API key أو إنترنت.
- بيضبط الإعدادات تلقائيًا حسب الاتجاه والتقلب، ويعرض سبب الاختيار في لوحة «تحليل النموذج الذكي».
- الضغطة التانية بتلغي الرسم الذكي، والمسح اليدوي بيوقفه كمان.
- تغيير السوق أو الإطار الزمني while الذكي مفعّل بيعيد التحليل والرسم تلقائيًا.

## الأدوات والإعدادات اليدوية
اضغط **⚙** بجانب أي أداة أو فعّلها، وهتظهر لوحة إعداداتها في العمود الأيمن. الإعدادات بتتحفظ تلقائيًا في `localStorage` وبتأثر فورًا على الرسم.

| الأداة | الإعدادات المتاحة |
|---|---|
| خطوط الكواكب GPL | خطوط الأطوال + أسبكتات كل كوكب (Conj/Sextile/Square/Trine/Opp)، Fwd/Rev، تسميات R:، مضاعف الزاوية، المرآة، امتداد المستقبل، التراجع ℞، أطوار القمر، الكواكب، السماكة، نقاط الالتقاء |
| مربع التسعة SQ9 | زاوية الخطوة (15/30/45/90/180)، عدد المستويات، مربعات الزمن |
| التربيع والزمن | نافذة البحث، محطات SD/SR، خط ميل الزمن |
| هيكل السوق SMC | عرض السوينج، مدى BOS، إظهار OB/FVG، عدد FVG |
| مروحة AZ | اختيار الزوايا (8×1 … 1×8)، السماكة |
| الأنماط الهارمونية | الأنماط المسموحة، نسبة الخطأ، منطقة PRZ |

- **انقر على الشارت** يحدد نقطة المحور (SQ9 والمروحة والتربيع).
- **مسح الطبقات** يطفئ كل الأدوات ويرجّع المحور للوضع الافتراضي.
- كل زر له حالة `aria-pressed`، فالضغطة الأولى ترسم والتانية تمسح.

## البيانات
- 3 أسواق كريبتو: بيتكوين، إيثيريوم، سولانا (من Binance فقط).
- يومي/أسبوعي: `data/binance.js` (مُجمّع من Binance 1h) + `data/planets.js`.
- الإطارات السريعة: 24 ملفًا تحت `data/tf/` تُحمّل عند الطلب فقط.

## القواعد المطبّقة
- وحدة السعر = أقرب قوة 10 لـ `السعر ÷ 360` (قابلة للتعديل).
- خط الكوكب = `خط الطول × الوحدة`.
- الالتقاء = فرق أقل من `0.1 × ATR(14)`.
- SQ9 = `(√المحور + n × الزاوية/360)²`.

## الاختبار
```
npm test            # أزرار Toggle + منطق التطبيق (jsdom)
npm run test:visual # متصفح headless: كل الأدوات + 1h + إلغاء/إعادة
npm run test:pixels # مقارنة بكسلات الشارت قبل/بعد الرسم
npm run test:settings # ⚙ + حفظ الإعدادات + إطار 1m
npm run test:router   # الأوضاع الثلاثة + أدوات الرسم + جسر تريدفيو + القوالب + نافذة الزاوية + fallback برو
npm run test:next     # Playwright: النسخة الجديدة (badges/Y-axis/الدرج/موبايل/i18n)
npm run verify      # كل الاختبارات (شامل test:next)
npm run data:tf     # إعادة توليد بيانات الإطارات
npm run data:binance # إعادة توليد اليومي من Binance 1h
```

## القيود
- الأنماط الهارمونية وSMC كشفٌ تقريبي مش مطابق لحسابات المنصة الداخلية.
- النموذج الذكي قائم على قواعد محلية، مش LLM خارجي ومش نصيحة تداول.
- الأسعار من Binance وقد تختلف قليلًا عن أرقام المنصة.
- وضع برو محتاج ترخيص TradingView Charting Library؛ بدونه بيظهر بطاقة توضيح ويفتح وضع تريدفيو كبديل.
- في نسخة `app-next/` وضعا `tv-widget` و`tv-pro` شاشة سياق + رابط TradingView فقط؛ الرسم الأصلي داخل iframe محتاج Charting Library مرخّصة (نفس قيد الجسر في النسخة الأساسية).
- الجسر بين غнамو وWidget ينقل السياق والتحليل مش الرسم نفسه؛ التزامن ثنائي الاتجاه inside الـ iframe محتاج Charting Library مرخّصة.
- لايف Binance مش مضمون في كل الشبكات/المناطق؛ البيانات المحلية بتفضل متاحة كـ fallback.
- **للدراسة فقط — مش نصيحة تداول.**
````

## ops/cloudflared-supervisor.sh
````bash
#!/usr/bin/env bash
set -u
LOG=/tmp/opencode/cf-tunnel.log
URLFILE=/tmp/opencode/current-url.txt
DOCS="/root/workspace/gann-strategy-chart/LINK.txt /root/workspace/gann-strategy-chart/README.md"
while true; do
  : > "$LOG"
  /usr/local/bin/cloudflared.bin tunnel --protocol http2 --edge-ip-version 4 --no-prechecks --no-autoupdate --url http://127.0.0.1:8080 > "$LOG" 2>&1 &
  pid=$!
  url=""
  for _ in $(seq 1 45); do
    url=$(grep -oE 'https://[a-z0-9-]+\.trycloudflare\.com' "$LOG" | head -n 1 || true)
    [ -n "$url" ] && break
    sleep 1
  done
  if [ -n "$url" ]; then
    printf '%s/app-next/\n' "$url" > "$URLFILE"
    sed -i -E "s|https://[a-z0-9-]+\.trycloudflare\.com/app-next/|$url/app-next/|g; s|https://[a-z0-9]+\.app\.lhr\.life/app-next/|$url/app-next/|g" $DOCS
  fi
  while kill -0 "$pid" 2>/dev/null; do
    if [ -n "$url" ]; then curl -sS -o /dev/null --max-time 10 "$url/app-next/" || true; fi
    sleep 30
  done
  wait "$pid" 2>/dev/null || true
  sleep 2
done
````

## ops/threaded_static_server.py
````python
#!/usr/bin/env python3
"""Threaded static file server for the exported app-next site.

Serves files from ROOT with HTTP/1.1, deterministic gzip for compressible
web assets, and containment checks for URL-decoded paths.
"""
import gzip
import mimetypes
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import unquote, urlsplit

ROOT = os.path.realpath("/root/workspace/gann-strategy-chart")
GZIP_EXTENSIONS = {".html", ".js", ".css", ".json", ".svg"}


class Handler(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def _accepts_gzip(self):
        header = self.headers.get("Accept-Encoding", "")
        return any(
            token.split(";", 1)[0].strip().lower() == "gzip"
            for token in header.split(",")
        )

    def _resolve_path(self):
        """Resolve a decoded URL path to a contained file, or None if unsafe."""
        raw_path = urlsplit(self.path).path
        decoded = unquote(raw_path, encoding="utf-8", errors="replace")
        if "\x00" in decoded:
            return None

        parts = []
        for segment in decoded.split("/"):
            if segment in ("", "."):
                continue
            if segment == ".." or "\x00" in segment:
                return None
            parts.append(segment)

        candidate = os.path.realpath(os.path.join(ROOT, *parts))
        if candidate != ROOT and not candidate.startswith(ROOT + os.path.sep):
            return None
        if os.path.isdir(candidate):
            candidate = os.path.realpath(os.path.join(candidate, "index.html"))
            if candidate != ROOT and not candidate.startswith(ROOT + os.path.sep):
                return None
        return candidate

    def _serve(self, include_body):
        path = self._resolve_path()
        if path is None:
            self.send_error(403, "Forbidden")
            return

        try:
            with open(path, "rb") as handle:
                data = handle.read()
        except OSError:
            self.send_error(404, "File not found")
            return

        content_type = mimetypes.guess_type(path)[0] or "application/octet-stream"
        extension = os.path.splitext(path)[1].lower()
        compressed = self._accepts_gzip() and extension in GZIP_EXTENSIONS
        payload = gzip.compress(data, mtime=0) if compressed else data

        self.send_response(200)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(payload)))
        self.send_header("Cache-Control", "public, max-age=3600")
        self.send_header("Vary", "Accept-Encoding")
        if compressed:
            self.send_header("Content-Encoding", "gzip")
        self.end_headers()
        if include_body:
            self.wfile.write(payload)

    def do_GET(self):
        self._serve(True)

    def do_HEAD(self):
        self._serve(False)


if __name__ == "__main__":
    handler = partial(Handler, directory=ROOT)
    server = ThreadingHTTPServer(("127.0.0.1", 8080), handler)
    server.daemon_threads = True
    server.serve_forever()
````

## package.json
````json
{
  "name": "ghannamo-strategy-lab",
  "version": "1.2.0",
  "description": "AZ استراتيجي — three-engine crypto chart (Lightweight + TradingView Widget + gated Pro) with AI drawing and Binance live data",
  "scripts": {
    "data": "node scripts/generate-data.mjs && node scripts/generate-timeframes.mjs",
    "data:daily": "node scripts/generate-data.mjs",
    "data:binance": "node scripts/generate-binance-daily.mjs",
    "data:tf": "node scripts/generate-timeframes.mjs",
    "test": "node scripts/smoke.mjs",
    "test:visual": "node scripts/visual-test.mjs",
    "test:pixels": "node scripts/pixel-check.mjs",
    "test:settings": "node scripts/settings-test.mjs",
    "test:router": "node scripts/router-test.mjs",
    "test:next": "node scripts/next-test.mjs",
    "verify": "npm test && npm run test:visual && npm run test:pixels && npm run test:settings && npm run test:router && npm run test:next",
    "serve": "python3 -m http.server 8080"
  },
  "keywords": [
    "ghannamo",
    "trading",
    "chart",
    "astronomy"
  ],
  "license": "ISC",
  "dependencies": {
    "astronomy-engine": "^2.1.19",
    "lightweight-charts": "^5.3.0"
  },
  "devDependencies": {
    "jsdom": "^31.0.1",
    "playwright": "^1.65.1",
    "pngjs": "^7.0.0"
  }
}
````

## scripts/generate-binance-daily.mjs
````js
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const SYMBOLS = [
  { key: 'btc', symbol: 'BTCUSDT', label: 'بيتكوين', code: 'BTCUSDT', unit: 100 },
  { key: 'eth', symbol: 'ETHUSDT', label: 'إيثيريوم', code: 'ETHUSDT', unit: 10 },
  { key: 'sol', symbol: 'SOLUSDT', label: 'سولانا', code: 'SOLUSDT', unit: 0.1 },
];

const prices = {};
const meta = {};

for (const s of SYMBOLS) {
  const file = path.join(ROOT, 'data', 'tf', s.key, '1h.json');
  const json = JSON.parse(fs.readFileSync(file, 'utf8'));
  const byDay = new Map();
  for (const b of json.bars) {
    const day = String(b.t).slice(0, 10);
    const row = byDay.get(day) || { t: day, ts: b.ts, o: b.o, h: b.h, l: b.l, c: b.c, v: b.v };
    row.h = Math.max(row.h, b.h);
    row.l = Math.min(row.l, b.l);
    row.c = b.c;
    row.v += b.v;
    byDay.set(day, row);
  }
  const bars = [...byDay.values()].sort((a, b) => a.t.localeCompare(b.t));
  const last = bars[bars.length - 1];
  prices[s.key] = bars;
  meta[s.key] = {
    symbol: s.symbol,
    label: s.label,
    code: s.code,
    last: last.c,
    unit: s.unit,
    count: bars.length,
    from: bars[0].t,
    to: last.t,
    source: 'Binance',
  };
  console.log(`${s.key}: ${bars.length} daily bars (${bars[0].t} → ${last.t})`);
}

const out = `// Generated from Binance 1h klines — crypto-only daily series.\nwindow.GC_BINANCE_DAILY = ${JSON.stringify(prices)};\nwindow.GC_BINANCE_META = ${JSON.stringify(meta)};\n`;
fs.writeFileSync(path.join(ROOT, 'data', 'binance.js'), out);
console.log('Wrote data/binance.js');
````

## scripts/generate-data.mjs
````js
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as Astro from 'astronomy-engine';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DATA = path.join(ROOT, 'data');
fs.mkdirSync(DATA, { recursive: true });

const SYMBOLS = [
  ['gold', 'GC=F', 'الذهب', 'XAUUSD'],
  ['silver', 'SI=F', 'الفضة', 'XAGUSD'],
  ['oil', 'CL=F', 'النفط', 'WTI'],
  ['sp500', '^GSPC', 'S&P 500', 'SPX'],
  ['nasdaq', '^NDX', 'ناسداك 100', 'NDX'],
  ['dow', '^DJI', 'داو جونز', 'DJI'],
  ['eurusd', 'EURUSD=X', 'يورو/دولار', 'EURUSD'],
  ['gbpusd', 'GBPUSD=X', 'جنيه/دولار', 'GBPUSD'],
  ['usdjpy', 'USDJPY=X', 'دولار/ين', 'USDJPY'],
  ['btc', 'BTC-USD', 'بيتكوين', 'BTCUSD'],
  ['eth', 'ETH-USD', 'إيثيريوم', 'ETHUSD'],
  ['sol', 'SOL-USD', 'سولانا', 'SOLUSD'],
  ['tsla', 'TSLA', 'تسلا', 'TSLA'],
];

const BODIES = {
  Mercury: Astro.Body.Mercury,
  Venus: Astro.Body.Venus,
  Mars: Astro.Body.Mars,
  Jupiter: Astro.Body.Jupiter,
  Saturn: Astro.Body.Saturn,
  Sun: Astro.Body.Sun,
};

function priceUnit(price) {
  if (!(price > 0)) return 1;
  const raw = price / 360;
  return Math.pow(10, Math.round(Math.log10(raw)));
}

async function fetchYahoo(symbol) {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=2y&interval=1d`;
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!res.ok) throw new Error(`${res.status} ${symbol}`);
  const j = await res.json();
  const r = j?.chart?.result?.[0];
  if (!r) throw new Error(`no result ${symbol}`);
  const q = r.indicators.quote[0];
  const bars = [];
  for (let i = 0; i < r.timestamp.length; i++) {
    const o = q.open[i], h = q.high[i], l = q.low[i], c = q.close[i];
    if ([o, h, l, c].some((v) => v == null || !isFinite(v))) continue;
    bars.push({
      t: new Date(r.timestamp[i] * 1000).toISOString().slice(0, 10),
      o: +o.toFixed(5), h: +h.toFixed(5), l: +l.toFixed(5), c: +c.toFixed(5),
      v: Math.round(q.volume?.[i] || 0),
    });
  }
  return bars;
}

function planetSnapshot(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const t = Astro.MakeTime(new Date(Date.UTC(y, m - 1, d, 12, 0, 0)));
  const out = { geo: {}, helio: {} };
  for (const [name, body] of Object.entries(BODIES)) {
    const gv = Astro.GeoVector(body, t, true);
    out.geo[name] = +Astro.Ecliptic(gv).elon.toFixed(3);
    if (name !== 'Sun') out.helio[name] = +Astro.EclipticLongitude(body, t).toFixed(3);
  }
  out.geo.Moon = +Astro.Ecliptic(Astro.GeoMoon(t)).elon.toFixed(3);
  return out;
}

async function main() {
  const prices = {};
  const meta = {};
  for (const [key, symbol, label, code] of SYMBOLS) {
    try {
      const bars = await fetchYahoo(symbol);
      if (!bars.length) throw new Error('empty');
      const last = bars[bars.length - 1];
      prices[key] = bars;
      meta[key] = { symbol, label, code, last: last.c, unit: priceUnit(last.c), count: bars.length, from: bars[0].t, to: last.t };
      console.log(`OK ${key.padEnd(8)} ${bars.length} bars  last=${last.c}  unit=${meta[key].unit}`);
    } catch (e) {
      console.log(`FAIL ${key} :: ${e.message}`);
    }
  }

  // one shared date axis for the ephemeris (union of all price dates)
  const dates = [...new Set(Object.values(prices).flatMap((b) => b.map((x) => x.t)))].sort();
  console.log(`Ephemeris dates: ${dates.length}`);
  const planets = {};
  for (const date of dates) planets[date] = planetSnapshot(date);

  const pricesJs = `window.GC_PRICES = ${JSON.stringify(prices)};\nwindow.GC_META = ${JSON.stringify(meta)};\n`;
  const planetsJs = `window.GC_PLANETS = ${JSON.stringify(planets)};\n`;
  fs.writeFileSync(path.join(DATA, 'prices.js'), pricesJs);
  fs.writeFileSync(path.join(DATA, 'planets.js'), planetsJs);
  fs.writeFileSync(path.join(DATA, 'prices.json'), JSON.stringify({ meta, prices }, null, 2));
  fs.writeFileSync(path.join(DATA, 'planets.json'), JSON.stringify(planets, null, 2));
  console.log('Wrote data files');
}

main().catch((e) => { console.error(e); process.exit(1); });
````

## scripts/generate-timeframes.mjs
````js
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as Astro from 'astronomy-engine';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DATA = path.join(ROOT, 'data');
const TF_DIR = path.join(DATA, 'tf');
fs.mkdirSync(TF_DIR, { recursive: true });

const SYMBOLS = [
  ['gold', 'GC=F', 'GC=F'], ['silver', 'SI=F', 'SI=F'], ['oil', 'CL=F', 'CL=F'],
  ['sp500', '^GSPC', '^GSPC'], ['nasdaq', '^NDX', '^NDX'], ['dow', '^DJI', '^DJI'],
  ['eurusd', 'EURUSD=X', 'EURUSD=X'], ['gbpusd', 'GBPUSD=X', 'GBPUSD=X'], ['usdjpy', 'USDJPY=X', 'USDJPY=X'],
  ['btc', 'BTC-USD', 'BTCUSDT'], ['eth', 'ETH-USD', 'ETHUSDT'], ['sol', 'SOL-USD', 'SOLUSDT'],
  ['tsla', 'TSLA', 'TSLA'],
];
const BINANCE = new Set(['btc', 'eth', 'sol']);

// timeframe -> { yahooInterval, yahooRange, binanceInterval, days }
const TFS = {
  '1m': { yahoo: '1m', range: '3d', binance: '1m', days: 3 },
  '5m': { yahoo: '5m', range: '30d', binance: '5m', days: 30 },
  '15m': { yahoo: '15m', range: '60d', binance: '15m', days: 60 },
  '30m': { yahoo: '30m', range: '60d', binance: '30m', days: 60 },
  '1h': { yahoo: '60m', range: '730d', binance: '1h', days: 365 },
  '4h': { yahoo: '60m', range: '730d', binance: '1h', days: 365, from: '1h' },
};

const iso = (ts) => new Date(ts * 1000).toISOString().slice(0, 16);
const clean = (v) => (v == null || !isFinite(v) ? null : +Number(v).toFixed(6));

async function fetchYahoo(symbol, interval, range) {
  const url = `https://query2.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=${interval}&range=${range}`;
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!res.ok) throw new Error(`yahoo ${res.status}`);
  const j = await res.json();
  const r = j?.chart?.result?.[0];
  if (!r || !r.timestamp?.length) throw new Error('yahoo empty');
  const q = r.indicators.quote[0];
  const out = [];
  for (let i = 0; i < r.timestamp.length; i++) {
    const ts = r.timestamp[i];
    const o = clean(q.open?.[i]), h = clean(q.high?.[i]), l = clean(q.low?.[i]), c = clean(q.close?.[i]);
    if ([o, h, l, c].some((v) => v == null)) continue;
    out.push({ t: iso(ts), ts, o, h, l, c, v: Math.round(q.volume?.[i] || 0) });
  }
  return out;
}

async function fetchBinance(symbol, interval, days) {
  const end = Date.now();
  const start = end - days * 86400000;
  const out = [];
  let cursor = start;
  for (let page = 0; page < 30 && cursor < end; page++) {
    const url = `https://api.binance.com/api/v3/klines?symbol=${symbol}&interval=${interval}&startTime=${cursor}&limit=1000`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`binance ${res.status}`);
    const rows = await res.json();
    if (!rows.length) break;
    for (const k of rows) {
      const ts = Math.floor(k[0] / 1000);
      out.push({ t: iso(ts), ts, o: clean(k[1]), h: clean(k[2]), l: clean(k[3]), c: clean(k[4]), v: Math.round(k[5]) });
    }
    cursor = rows[rows.length - 1][0] + 1;
  }
  return out;
}

function aggregate(bars, minutes) {
  const span = minutes * 60;
  const out = [];
  let cur = null;
  for (const b of bars) {
    const bucket = Math.floor(b.ts / span) * span;
    if (!cur || cur.ts !== bucket) {
      cur = { t: iso(bucket), ts: bucket, o: b.o, h: b.h, l: b.l, c: b.c, v: b.v };
      out.push(cur);
    } else {
      cur.h = Math.max(cur.h, b.h); cur.l = Math.min(cur.l, b.l);
      cur.c = b.c; cur.v += b.v;
    }
  }
  return out;
}

async function mapLimit(items, limit, worker) {
  const out = new Array(items.length);
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (i < items.length) {
      const idx = i++;
      try { out[idx] = await worker(items[idx], idx); }
      catch (e) { out[idx] = { error: e.message }; }
    }
  }));
  return out;
}

const BODIES = {
  Mercury: Astro.Body.Mercury, Venus: Astro.Body.Venus, Mars: Astro.Body.Mars,
  Jupiter: Astro.Body.Jupiter, Saturn: Astro.Body.Saturn, Sun: Astro.Body.Sun,
};
function snapshot(date) {
  const d = date.length === 16 ? date + ':00' : date;
  const t = Astro.MakeTime(new Date(d + 'Z'));
  const out = { geo: {}, helio: {} };
  for (const [name, body] of Object.entries(BODIES)) {
    try { out.geo[name] = +Astro.Ecliptic(Astro.GeoVector(body, t, true)).elon.toFixed(3); }
    catch (e) { out.geo[name] = null; }
    if (name !== 'Sun') {
      try { out.helio[name] = +Astro.EclipticLongitude(body, t).toFixed(3); }
      catch (e) { out.helio[name] = null; }
    }
  }
  try { out.geo.Moon = +Astro.Ecliptic(Astro.GeoMoon(t)).elon.toFixed(3); }
  catch (e) { out.geo.Moon = null; }
  return out;
}

async function main() {
  // Intraday planet longitudes are interpolated from the daily ephemeris in the browser.
  console.log('Using daily ephemeris interpolation for intraday frames.');

  const jobs = [];
  for (const [key, yahooSymbol, binanceSymbol] of SYMBOLS) {
    for (const [frame, cfg] of Object.entries(TFS)) {
      jobs.push({ key, frame, yahooSymbol, binanceSymbol, cfg });
    }
  }
  console.log(`Fetching ${jobs.length} timeframe files...`);
  const results = await mapLimit(jobs, 6, async (job) => {
    const { key, frame, yahooSymbol, binanceSymbol, cfg } = job;
    let bars;
    let source;
    if (BINANCE.has(key)) {
      bars = await fetchBinance(binanceSymbol, cfg.binance, cfg.days);
      source = 'Binance';
    } else {
      bars = await fetchYahoo(yahooSymbol, cfg.yahoo, cfg.range);
      source = 'Yahoo';
    }
    if (!bars.length) throw new Error('empty');
    if (frame === '4h') bars = aggregate(bars, 240);
    const dir = path.join(TF_DIR, key);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, `${frame}.json`), JSON.stringify({
      source, frame, count: bars.length, from: bars[0].t, to: bars[bars.length - 1].t, bars,
    }));
    return `${key}/${frame}:${bars.length}`;
  });
  const failed = results.filter((r) => r && r.error);
  console.log(`Done. ${results.length - failed.length}/${results.length} files.`);
  if (failed.length) console.log('Failed:', failed.slice(0, 12));
}

main().catch((e) => { console.error(e); process.exit(1); });
````

## scripts/next-test.mjs
````js
import { chromium } from 'playwright';

const url = 'http://127.0.0.1:8080/app-next/';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
await page.addInitScript(() => { window.GHANNAMO_LIVE = false; });
const errors = [];
page.on('pageerror', (e) => errors.push('PAGE: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()); });

await page.goto(url, { waitUntil: 'load' });
await page.waitForTimeout(3500);

const result = {};
result.title = await page.title();
result.notranslate = await page.locator('html').getAttribute('translate');
result.timeframes = await page.locator('.md\\:flex button[translate="no"]').allInnerTexts();
result.hasArabicNav = (await page.locator('body').innerText()).includes('الشارت');

const bodyText = await page.locator('body').innerText();
const forbidden = ['Institutional rules', 'OFF = visible', '60fps', 'اضغط رسم ذكي', 'Charting Library requires', 'native drawing tools'];
result.forbiddenText = forbidden.filter((s) => bodyText.includes(s));

const chartRoot = page.locator('#chart-canvas > div').first();
result.priceLines = Number(await chartRoot.getAttribute('data-price-lines') || 0);
result.badges = Number(await chartRoot.getAttribute('data-badges') || 0);
result.badgeCandidates = Number(await chartRoot.getAttribute('data-badge-candidates') || 0);
result.axisSample = (await chartRoot.getAttribute('data-axis-sample') || '').trim();
result.axisNumericOnly = /^[\d,.]+$/.test(result.axisSample);
result.smcEvents = Number(await chartRoot.getAttribute('data-smc-events') || 0);
result.smcObs = Number(await chartRoot.getAttribute('data-smc-obs') || 0);
result.smcFvgs = Number(await chartRoot.getAttribute('data-smc-fvgs') || 0);
result.gannPivot = (await chartRoot.getAttribute('data-gann-pivot') || '').trim();
result.cycleSpan = Number(await chartRoot.getAttribute('data-cycle-span') || 0);
result.activeCycle = Number(await chartRoot.getAttribute('data-active-cycle') || 0);
result.unit = Number(await chartRoot.getAttribute('data-unit') || 0);
result.duplicateBadges = Number(await chartRoot.getAttribute('data-duplicate-badges') || 0);
result.showSq9 = await chartRoot.getAttribute('data-show-sq9');

result.strategyPills = await page.locator('button[aria-pressed]').filter({ hasText: /خطوط الكواكب|كسر الهيكل|مناطق العرض والطلب|فجوات القيمة العادلة|المستويات المتساوية|القوي والضعيف/ }).count();
result.pillGears = await page.locator('button[aria-label^="إعدادات خطوط الكواكب ·"]').count();
const gplPill = page.locator('button[aria-pressed]').filter({ hasText: 'خطوط الكواكب' }).first();
result.pillInitial = await gplPill.getAttribute('aria-pressed');
await gplPill.click();
result.pillAfterFirst = await gplPill.getAttribute('aria-pressed');
await gplPill.click();
result.pillAfterSecond = await gplPill.getAttribute('aria-pressed');

// GPL modal
await page.locator('button[aria-label="إعدادات خطوط الكواكب"]').first().click();
await page.waitForSelector('[role="dialog"]');
result.drawerPlanetRows = await page.locator('[role="dialog"] tbody tr').count();
result.drawerAspectColumns = await page.locator('[role="dialog"] thead th').count() - 1;
result.unitPresets = await page.locator('[role="dialog"] [data-group="unit"] button[aria-pressed]').filter({ hasText: /^(0\.10|1|10|100|1000|Auto)$/ }).count();
result.cyclePills = await page.locator('[role="dialog"] [data-group="cycles"] button[aria-pressed]').filter({ hasText: /^[1-5]$/ }).count();
result.historyToggle = await page.locator('[role="dialog"] button:has-text("ارسم على كل التاريخ المحمّل")').getAttribute('aria-pressed');
await page.locator('[role="dialog"] button:has-text("إغلاق ✕")').click();

// SMC modal
await page.locator('button[aria-label="هيكل السوق"]').first().click();
await page.waitForSelector('[role="dialog"]');
result.swingDefault = await page.locator('[role="dialog"] input[type="number"]').first().inputValue();
result.maxObsPills = await page.locator('[role="dialog"] button[aria-pressed]').filter({ hasText: /^(10|[1-9])$/ }).count();
result.colorPickers = await page.locator('[role="dialog"] input[type="color"]').count();
result.mitigationToggle = (await page.locator('[role="dialog"]').innerText()).includes('طريقة التعويض') ? 1 : 0;
await page.locator('[role="dialog"] button:has-text("إغلاق ✕")').click();

// Gann modal
await page.locator('button[aria-label="مربع التسعة"]').first().click();
await page.waitForSelector('[role="dialog"]');
result.gannPivotModes = await page.locator('[role="dialog"] [data-group="pivot"] button[aria-pressed]').count();
result.gannCheckboxes = await page.locator('[role="dialog"] [data-group="fan"] input[type="checkbox"]').count();
result.sq9Cycles = await page.locator('[role="dialog"] [data-group="sq9"] button[aria-pressed]').filter({ hasText: /^[1-4]$/ }).count();
await page.locator('[role="dialog"] button:has-text("إغلاق ✕")').click();
result.gannFanRays = Number(await chartRoot.getAttribute('data-gann-fan-rays') || 0);
result.sq9Levels = Number(await chartRoot.getAttribute('data-sq9-levels') || 0);

// Language switcher
await page.locator('button[aria-label="language"]').first().click();
result.englishNav = (await page.locator('body').innerText()).includes('Chart');
await page.locator('button[aria-label="language"]').first().click();
result.arabicRestored = (await page.locator('body').innerText()).includes('الشارت');

// Mobile layout
await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(1200);
const canvas = page.locator('#chart-canvas');
result.mobileToolbarScrollable = await page.locator('.no-scrollbar').first().evaluate((el) => el.scrollWidth > el.clientWidth);
result.bottomNavVisible = await page.locator('nav.fixed').isVisible();
result.chartWidth = Math.round(await canvas.evaluate((el) => el.getBoundingClientRect().width));
result.chartHeight = Math.round(await canvas.evaluate((el) => el.getBoundingClientRect().height));
result.chartWidthRatio = +(result.chartWidth / 390).toFixed(3);
result.chartViewportRatio = +(result.chartHeight / 844).toFixed(3);
await page.locator('nav.fixed button').filter({ hasText: 'القائمة' }).click();
result.watchlistMarkets = await page.locator('.fixed.bottom-14 .grid button').count();
await page.locator('.fixed.bottom-14 .grid button').filter({ hasText: 'SOLUSDT' }).click();
await page.waitForTimeout(1200);
result.solUnit = Number(await chartRoot.getAttribute('data-unit') || 0);
result.solCycleSpan = Number(await chartRoot.getAttribute('data-cycle-span') || 0);
result.solActiveCycle = Number(await chartRoot.getAttribute('data-active-cycle') || 0);
const solCycleCounts = JSON.parse(await chartRoot.getAttribute('data-cycle-counts') || '{}');
result.solCycle0 = solCycleCounts['0'] || 0;
result.solCycle1 = solCycleCounts['1'] || 0;
result.solCycle2 = solCycleCounts['2'] || 0;

result.errors = errors;
console.log(JSON.stringify(result, null, 2));
await browser.close();

const ok = !errors.length &&
  result.notranslate === 'no' && result.hasArabicNav && result.forbiddenText.length === 0 &&
  result.priceLines > 0 && result.badges > 0 && result.badgeCandidates >= result.badges && result.axisNumericOnly &&
  result.smcEvents > 0 && result.smcFvgs > 0 && result.gannPivot.length > 0 &&
  result.strategyPills === 6 && result.pillGears === 6 && result.pillInitial === 'true' && result.pillAfterFirst === 'false' && result.pillAfterSecond === 'true' &&
  result.drawerPlanetRows === 11 && result.drawerAspectColumns === 5 && result.unitPresets === 6 &&
  result.cyclePills === 5 && result.historyToggle === 'false' &&
  result.swingDefault === '5' && result.maxObsPills === 10 && result.colorPickers === 6 && result.mitigationToggle === 1 &&
  result.gannPivotModes === 3 && result.gannCheckboxes === 9 && result.sq9Cycles === 4 && result.gannFanRays === 9 && result.sq9Levels === 0 &&
  result.cycleSpan > 0 && result.activeCycle >= 1 && result.unit > 0 && result.duplicateBadges === 0 && result.showSq9 === 'false' &&
  result.solUnit === 0.1 && result.solCycleSpan === 36 && result.solActiveCycle === 1 && result.solCycle1 > 0 && result.solCycle2 > 0 &&
  result.englishNav && result.arabicRestored &&
  result.mobileToolbarScrollable && result.bottomNavVisible &&
  result.chartWidthRatio >= 0.99 && result.chartViewportRatio >= 0.8 &&
  result.watchlistMarkets === 3 &&
  result.timeframes.includes('1m') && result.timeframes.includes('1W');
if (!ok) process.exit(1);
````

## scripts/pixel-check.mjs
````js
import { chromium } from 'playwright';
import { PNG } from 'pngjs';

const url = 'http://127.0.0.1:8080/index.html';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
await page.addInitScript(() => { window.GHANNAMO_LIVE = false; });
await page.goto(url, { waitUntil: 'load' });
await page.waitForTimeout(1000);
const before = PNG.sync.read(await page.screenshot());
for (const tool of ['gpl', 'sq9', 'squaring', 'smc', 'fan', 'harmonic']) {
  await page.locator(`.tool-toggle[data-tool="${tool}"]`).click();
}
await page.waitForTimeout(800);
const after = PNG.sync.read(await page.screenshot());
await browser.close();

let changed = 0, chartChanged = 0;
for (let y = 0; y < Math.min(before.height, after.height); y++) {
  for (let x = 0; x < Math.min(before.width, after.width); x++) {
    const i = (y * before.width + x) * 4;
    const d = Math.abs(before.data[i] - after.data[i]) + Math.abs(before.data[i + 1] - after.data[i + 1]) + Math.abs(before.data[i + 2] - after.data[i + 2]);
    if (d > 30) { changed++; if (x > 320 && x < 1140 && y > 230 && y < 880) chartChanged++; }
  }
}
console.log(JSON.stringify({ changed, chartChanged }));
if (chartChanged < 500) process.exit(1);
````

## scripts/router-test.mjs
````js
import { chromium } from 'playwright';

const url = 'http://127.0.0.1:8080/index.html';
const browser = await chromium.launch({ headless: true });

const fakeTv = `window.TradingView={widget:function(cfg){
  var el=document.getElementById(cfg.container_id);
  el.innerHTML='<div id="tv-fake">TV '+cfg.symbol+' | '+cfg.interval+'</div>';
}};`;

async function newPage(extra = {}) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push('PAGE: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()); });
  await page.addInitScript(() => { window.GHANNAMO_LIVE = false; });
  if (extra.adapter) {
    await page.addInitScript(() => {
      window.GHANNAMO_TV_PRO_ADAPTER = {
        create: (o) => {
          document.getElementById(o.container).innerHTML = '<div id="tv-pro-fake">PRO ' + o.symbol + '</div>';
        },
      };
    });
  }
  await page.route('**/tv.js', (route) => route.fulfill({ contentType: 'application/javascript', body: fakeTv }));
  await page.goto(url, { waitUntil: 'load' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(900);
  return { page, errors };
}

const { page, errors } = await newPage();
const result = {};

result.modeButtons = await page.locator('#mode-switch button').count();
result.defaultMode = await page.locator('#mode-switch button.active').getAttribute('data-mode');

// TradingView widget mode
await page.locator('#mode-switch button[data-mode="tv-widget"]').click();
await page.waitForSelector('#tv-fake', { timeout: 8000 });
result.widgetText = (await page.locator('#tv-fake').innerText()).trim();
result.widgetHash = await page.evaluate(() => location.hash.includes('mode=tv-widget'));
result.chartHiddenInWidget = await page.locator('#chart').evaluate((e) => e.hidden);

// Pro mode fallback when no license
await page.locator('#mode-switch button[data-mode="tv-pro"]').click();
await page.waitForSelector('.pro-lock');
result.proLocked = (await page.locator('.pro-lock').innerText()).includes('Charting Library');
await page.locator('#pro-fallback').click();
await page.waitForSelector('#tv-fake', { timeout: 8000 });
result.proFallbackWorks = await page.locator('#mode-switch button.active').getAttribute('data-mode') === 'tv-widget';

// Back to AZ and draw a real trendline
await page.locator('#mode-switch button[data-mode="ghannamo"]').click();
await page.waitForTimeout(300);
result.chartVisibleAgain = !(await page.locator('#chart').evaluate((e) => e.hidden));
const box = await page.locator('#chart-wrap').boundingBox();
const offsets = { trendline: [180, 180, 420, 300], horizontal: [200, 220, 380, 225], vertical: [260, 160, 266, 320], fib: [220, 260, 460, 340] };
for (const [tool, [x1, y1, x2, y2]] of Object.entries(offsets)) {
  await page.locator(`#drawing-tools button[data-draw="${tool}"]`).click();
  await page.mouse.move(box.x + x1, box.y + y1);
  await page.mouse.down();
  await page.mouse.move(box.x + x2, box.y + y2, { steps: 5 });
  await page.mouse.up();
  await page.waitForTimeout(120);
}
result.manualDrawings = await page.locator('#drawings-list .drawing-item').count();
result.drawingLabels = (await page.locator('#drawings-list .drawing-item span').allInnerTexts()).map((s) => s.trim());

// Smart auto mode: manual drawings + no layers -> TradingView
await page.locator('#auto-mode').click();
await page.waitForTimeout(200);
result.autoPicked = await page.locator('#mode-switch button.active').getAttribute('data-mode');

// Smart link: widget mode keeps a AZ context bridge and live header.
result.bridgeVisible = !(await page.locator('#widget-bridge').evaluate((e) => e.hidden));
result.bridgeContext = (await page.locator('#bridge-context').innerText()).trim();
result.bridgeOpenUrl = await page.locator('#bridge-open-tv').getAttribute('data-url');
result.busSnapshot = await page.evaluate(() => {
  const s = window.GHANNAMO_BUS.snapshot();
  return { mode: s.mode, symbol: s.symbol, frame: s.frame, drawings: s.drawings.length };
});
await page.locator('#bridge-apply').click();
await page.waitForTimeout(300);
result.applyBackMode = await page.locator('#mode-switch button.active').getAttribute('data-mode');
result.aiAfterBridge = await page.locator('#ai-draw').getAttribute('aria-pressed');

// Named Gann templates + absolute per-planet aspect engine.
result.templateCount = await page.locator('#template-pills button').count();
await page.locator('#template-pills button[data-template="square-rev"]').click();
await page.waitForTimeout(250);
result.templateCfg = await page.evaluate(() => {
  const g = JSON.parse(localStorage.getItem('ghannamo-cfg-v1') || '{}').gpl || {};
  return { template: g.template, direction: g.direction, aspects: g.aspects };
});
result.aspectCount = await page.evaluate(() => window.GHANNAMO_BUS.snapshot().aspects.length);
result.firstAspectLabel = await page.evaluate(() => (window.GHANNAMO_BUS.snapshot().aspects[0] || {}).label || '');
await page.evaluate(() => window.GHANNAMO_BUS.showAspect(0));
result.aspectPopup = await page.locator('#angle-info').isVisible();
result.aspectPopupText = (await page.locator('#angle-info').innerText()).includes('الزاوية');

result.errors = errors;
await page.close();

// Pro adapter path when a licensed adapter is injected
const pro = await newPage({ adapter: true });
await pro.page.locator('#mode-switch button[data-mode="tv-pro"]').click();
await pro.page.waitForSelector('#tv-pro-fake', { timeout: 5000 });
result.proAdapterWorks = (await pro.page.locator('#tv-pro-fake').innerText()).includes('PRO');
result.proErrors = pro.errors;
await pro.page.close();

console.log(JSON.stringify(result, null, 2));
await browser.close();
if (errors.length || pro.errors.length || result.templateCount < 5 || !result.bridgeVisible ||
    result.applyBackMode !== 'ghannamo' || !result.aspectPopup || result.aspectCount < 1) process.exit(1);
````

## scripts/settings-test.mjs
````js
import { chromium } from 'playwright';

const url = 'http://127.0.0.1:8080/index.html';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
const errors = [];
page.on('pageerror', (e) => errors.push('PAGE: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()); });
await page.addInitScript(() => { window.GHANNAMO_LIVE = false; });
await page.goto(url, { waitUntil: 'load' });
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: 'load' });
await page.waitForTimeout(900);

// gear opens settings and activates its tool
await page.locator('.tool-gear[data-gear="sq9"]').click();
await page.waitForTimeout(400);
const gearPressed = await page.locator('.tool-toggle[data-tool="sq9"]').getAttribute('aria-pressed');
const settingsVisible = await page.locator('#tool-settings input[type="range"]').count();

// change SQ9 step away from the new default and confirm saved config
await page.locator('#tool-settings select[data-cfg-key="step"]').selectOption('45');
await page.waitForTimeout(400);
const stored = await page.evaluate(() => localStorage.getItem('ghannamo-cfg-v1'));
const cfg = JSON.parse(stored || '{}');

// 1-minute timeframe from local generated data
await page.locator('[data-frame="1m"]').click();
await page.waitForTimeout(1500);
const minuteStatus = await page.locator('#status').textContent();
const source = await page.locator('#source-pill').textContent();

// reload to verify persistence
await page.reload({ waitUntil: 'load' });
await page.waitForTimeout(800);
const persistedStep = await page.evaluate(() => JSON.parse(localStorage.getItem('ghannamo-cfg-v1') || '{}').sq9?.step);

// restore defaults
await page.locator('#reset-settings').click();
await page.waitForTimeout(300);
const restored = await page.evaluate(() => JSON.parse(localStorage.getItem('ghannamo-cfg-v1') || '{}').sq9?.step);

console.log(JSON.stringify({ gearPressed, settingsVisible, savedStep: cfg.sq9?.step, minuteStatus, source, persistedStep, restored, errors }, null, 2));
await browser.close();
if (errors.length || gearPressed !== 'true' || cfg.sq9?.step !== 45 || persistedStep !== 45 || restored !== 90) process.exit(1);
````

## scripts/smoke-real.mjs
````js
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { JSDOM } from 'jsdom';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const dom = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true });
const w = dom.window;
w.GHANNAMO_LIVE = false;
const errs = [];
w.addEventListener('error', (e) => errs.push(String(e.error || e.message)));
for (const f of ['data/prices.js', 'data/binance.js', 'data/planets.js']) w.eval(fs.readFileSync(path.join(root, f), 'utf8'));
const ctx = new Proxy({}, { get(t, k) { if (k === 'canvas') return {}; if (!(k in t)) t[k] = () => {}; return t[k]; }, set(t, k, v) { t[k] = v; return true; } });
w.HTMLCanvasElement.prototype.getContext = () => ctx;
Object.defineProperty(w.HTMLElement.prototype, 'clientWidth', { get: () => 800, configurable: true });
Object.defineProperty(w.HTMLElement.prototype, 'clientHeight', { get: () => 600, configurable: true });
w.HTMLElement.prototype.getBoundingClientRect = () => ({ width: 800, height: 600, left: 0, top: 0, right: 800, bottom: 600, x: 0, y: 0 });
w.ResizeObserver = class { observe() {} };
w.eval(fs.readFileSync(path.join(root, 'vendor/lightweight-charts.standalone.production.js'), 'utf8'));
w.eval(fs.readFileSync(path.join(root, 'app.js'), 'utf8'));
const tools = [...w.document.querySelectorAll('.tool-btn')];
for (const b of tools) b.click();
for (const b of tools) b.click();
console.log(JSON.stringify({ tools: tools.length, errors: errs }, null, 2));
if (errs.length) process.exit(1);
````

## scripts/smoke.mjs
````js
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { JSDOM } from 'jsdom';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const dom = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/' });
const { window } = dom;
window.GHANNAMO_LIVE = false;
const errors = [];
window.addEventListener('error', (e) => errors.push(String(e.error || e.message)));

for (const f of ['data/prices.js', 'data/binance.js', 'data/planets.js']) window.eval(fs.readFileSync(path.join(root, f), 'utf8'));

const ctx = new Proxy({}, {
  get(t, k) {
    if (k === 'canvas') return {};
    if (!(k in t)) t[k] = () => {};
    return t[k];
  },
  set(t, k, v) { t[k] = v; return true; },
});
window.HTMLCanvasElement.prototype.getContext = () => ctx;

const series = () => ({
  setData() {}, priceToCoordinate: () => 200, coordinateToPrice: () => 3500,
  priceScale: () => ({ applyOptions() {} }), applyOptions() {},
  createPriceLine: (o) => o, removePriceLine() {},
});
const chart = {
  addSeries: series,
  timeScale: () => ({
    timeToCoordinate: () => 300, coordinateToTime: () => '2026-11-20',
    subscribeVisibleLogicalRangeChange() {}, subscribeVisibleTimeRangeChange() {},
    fitContent() {}, applyOptions() {},
  }),
  applyOptions() {},
};
window.LightweightCharts = {
  ColorType: { Solid: 0 }, CrosshairMode: { Normal: 0 }, LineStyle: { Solid: 0, Dashed: 2 },
  CandlestickSeries: {}, HistogramSeries: {},
  createChart: () => chart,
};
window.ResizeObserver = class { observe() {} };

try {
  window.eval(fs.readFileSync(path.join(root, 'app.js'), 'utf8'));
} catch (e) { errors.push('BOOT: ' + e.message); }

const tools = [...window.document.querySelectorAll('.tool-toggle')];
const btnCount = tools.length;
for (const b of tools) b.click();
const allOn = tools.every((b) => b.getAttribute('aria-pressed') === 'true');
for (const b of tools) b.click();
const allOff = tools.every((b) => b.getAttribute('aria-pressed') === 'false');

// one more round with drawing active, plus timeframe and settings changes
for (const b of tools) b.click();
const wf = window.document.querySelector('[data-frame="1W"]');
if (wf) wf.click();
const mode = window.document.getElementById('frame-mode');
if (mode) { mode.value = 'helio'; mode.dispatchEvent(new window.Event('change')); }
const range = window.document.querySelector('#tool-settings input[type="range"]');
if (range) { range.value = String(Number(range.max)); range.dispatchEvent(new window.Event('input', { bubbles: true })); }

console.log(JSON.stringify({ btnCount, allOn, allOff, errors }, null, 2));
if (errors.length || !allOn || !allOff || btnCount !== 6) process.exit(1);
````

## scripts/visual-test.mjs
````js
import { chromium } from 'playwright';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const url = 'http://127.0.0.1:8080/index.html';

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
const errors = [];
page.on('pageerror', (e) => errors.push('PAGE: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()); });
await page.addInitScript(() => { window.GHANNAMO_LIVE = false; });

await page.goto(url, { waitUntil: 'load' });
await page.waitForTimeout(1200);

const before = await page.locator('#debug-info').textContent();
for (const tool of ['gpl', 'sq9', 'squaring', 'smc', 'fan', 'harmonic']) {
  await page.locator(`.tool-toggle[data-tool="${tool}"]`).click();
}
await page.waitForTimeout(800);
const after = await page.locator('#debug-info').textContent();
const pressed = await page.locator('.tool-toggle[aria-pressed="true"]').count();
await page.screenshot({ path: path.join(root, 'screenshot-all-tools.png'), fullPage: true });

// hourly timeframe from local generated data
await page.locator('[data-frame="1h"]').click();
await page.waitForTimeout(1500);
const hourlyStatus = await page.locator('#status').textContent();
const hourlyDebug = await page.locator('#debug-info').textContent();
const source = await page.locator('#source-pill').textContent();
await page.screenshot({ path: path.join(root, 'screenshot-hourly.png'), fullPage: true });

// toggle off and back on
for (const tool of ['gpl', 'sq9', 'squaring', 'smc', 'fan', 'harmonic']) {
  await page.locator(`.tool-toggle[data-tool="${tool}"]`).click();
}
await page.waitForTimeout(400);
const offText = await page.locator('#debug-info').textContent();
for (const tool of ['gpl', 'sq9', 'squaring', 'smc', 'fan', 'harmonic']) {
  await page.locator(`.tool-toggle[data-tool="${tool}"]`).click();
}
await page.waitForTimeout(400);
const onText = await page.locator('#debug-info').textContent();

console.log(JSON.stringify({ before, after, pressed, hourlyStatus, hourlyDebug, source, offText, onText, errors }, null, 2));
await browser.close();
if (errors.length || pressed !== 6) process.exit(1);
````

## web/next.config.mjs
````js
/** @type {import('next').NextConfig} */
const basePath = '/app-next';

const nextConfig = {
  output: 'export',
  basePath,
  assetPrefix: basePath,
  images: { unoptimized: true },
  reactStrictMode: true,
  trailingSlash: true,
  turbopack: { root: process.cwd() },
};

export default nextConfig;
````

## web/package.json
````json
{
  "name": "gannamo-strategy-next",
  "version": "2.0.0",
  "private": true,
  "scripts": {
    "data": "node scripts/prepare-data.mjs",
    "dev": "next dev -p 3000",
    "build": "next build",
    "export": "next build && node scripts/copy-export.mjs"
  },
  "dependencies": {
    "astronomy-engine": "^2.1.19",
    "lightweight-charts": "^5.3.0",
    "next": "^16.4.6",
    "react": "^19.2.0",
    "react-dom": "^19.2.0"
  },
  "devDependencies": {
    "@types/node": "^22.15.0",
    "@types/react": "^19.2.0",
    "@types/react-dom": "^19.2.0",
    "autoprefixer": "^10.4.21",
    "postcss": "^8.5.6",
    "tailwindcss": "^3.4.17",
    "typescript": "^5.8.3"
  }
}
````

## web/postcss.config.mjs
````js
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
````

## web/scripts/copy-export.mjs
````js
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WEB = path.resolve(HERE, '..');
const OUT = path.join(WEB, 'out');
const DEST = path.resolve(WEB, '..', 'app-next');

if (!fs.existsSync(OUT)) throw new Error('Run `npm run build` first');
fs.rmSync(DEST, { recursive: true, force: true });
fs.mkdirSync(DEST, { recursive: true });
fs.cpSync(OUT, DEST, { recursive: true });
console.log(`Copied static export to ${DEST}`);
````

## web/scripts/prepare-data.mjs
````js
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as Astro from 'astronomy-engine';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WEB = path.resolve(HERE, '..');
const LEGACY = path.resolve(WEB, '..');
const PUBLIC = path.join(WEB, 'public', 'data');

fs.mkdirSync(PUBLIC, { recursive: true });

function readWindowGlobal(file, name) {
  const src = fs.readFileSync(path.join(LEGACY, 'data', file), 'utf8');
  const match = src.match(new RegExp(`window\\.${name}\\s*=\\s*([\\s\\S]*?);(?:\\s*window\\.|\\s*$)`));
  if (!match) throw new Error(`Cannot parse ${name} from ${file}`);
  return JSON.parse(match[1]);
}

const daily = readWindowGlobal('binance.js', 'GC_BINANCE_DAILY');
const meta = readWindowGlobal('binance.js', 'GC_BINANCE_META');

fs.writeFileSync(path.join(PUBLIC, 'binance.json'), JSON.stringify(daily));
fs.writeFileSync(path.join(PUBLIC, 'meta.json'), JSON.stringify(meta));

for (const symbol of Object.keys(daily)) {
  for (const frame of ['1m', '5m', '15m', '30m', '1h', '4h']) {
    const src = path.join(LEGACY, 'data', 'tf', symbol, `${frame}.json`);
    if (!fs.existsSync(src)) continue;
    const dst = path.join(PUBLIC, 'tf', symbol);
    fs.mkdirSync(dst, { recursive: true });
    fs.copyFileSync(src, path.join(dst, `${frame}.json`));
  }
}

const BODY = {
  Sun: Astro.Body.Sun,
  Earth: Astro.Body.Earth,
  Mercury: Astro.Body.Mercury,
  Venus: Astro.Body.Venus,
  Mars: Astro.Body.Mars,
  Jupiter: Astro.Body.Jupiter,
  Saturn: Astro.Body.Saturn,
  Uranus: Astro.Body.Uranus,
  Neptune: Astro.Body.Neptune,
  Pluto: Astro.Body.Pluto,
};

function lon(v) {
  const e = Astro.Ecliptic(v);
  return +((e.elon % 360) + 360) % 360;
}

function snapshot(date) {
  const [y, m, d] = date.split('-').map(Number);
  const t = Astro.MakeTime(new Date(Date.UTC(y, m - 1, d, 12, 0, 0)));
  const geo = {};
  const helio = {};
  for (const [name, body] of Object.entries(BODY)) {
    try {
      geo[name] = name === 'Moon' ? +lon(Astro.GeoMoon(t)).toFixed(3) : +lon(Astro.GeoVector(body, t, true)).toFixed(3);
    } catch { geo[name] = null; }
    try {
      const h = Astro.EclipticLongitude(body, t);
      helio[name] = Number.isFinite(h) ? +((h % 360) + 360) % 360 : null;
    } catch { helio[name] = null; }
  }
  helio.Sun = 0;
  // GeoVector(Earth) is degenerate from Earth; geocentric Earth is opposite the Sun.
  geo.Earth = +((geo.Sun + 180) % 360).toFixed(3);
  return { geo, helio };
}

const dates = [];
const start = Date.UTC(2024, 0, 1);
const end = Date.UTC(2027, 11, 31);
for (let ms = start; ms <= end; ms += 86400000) dates.push(new Date(ms).toISOString().slice(0, 10));

const planets = {};
for (const date of dates) planets[date] = snapshot(date);
fs.writeFileSync(path.join(PUBLIC, 'planets.json'), JSON.stringify(planets));

console.log(`Prepared ${Object.keys(daily).length} markets, ${dates.length} ephemeris days`);
````

## web/src/app/globals.css
````css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root { color-scheme: dark; }
html, body { background: #070a16; }
body { margin: 0; font-family: Tahoma, Arial, sans-serif; }
.no-scrollbar::-webkit-scrollbar { display: none; }
.no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
canvas { display: block; }
````

## web/src/app/layout.tsx
````tsx
import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AZ استراتيجي — AZ Strategy',
  description: 'Gann & planetary lines crypto chart with institutional UI',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#070a16',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" translate="no" suppressHydrationWarning>
      <head><meta name="google" content="notranslate" /></head>
      <body className="bg-ink text-slate-100 antialiased">{children}</body>
    </html>
  );
}
````

## web/src/app/page.tsx
````tsx
'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import ar from '@/i18n/ar.json';
import en from '@/i18n/en.json';
import BottomNav from '@/components/BottomNav';
import GannamoChart from '@/components/GannamoChart';
import GannSettingsDrawer, { type GannSection } from '@/components/GannSettingsDrawer';
import GplDrawer from '@/components/GplDrawer';
import MobileToolbar from '@/components/MobileToolbar';
import SmcSettingsDrawer from '@/components/SmcSettingsDrawer';
import type { StrategyKind, StrategyLayers } from '@/components/StrategyPills';
import type { DailyMap, MarketMeta, MetaMap } from '@/lib/data';
import { loadDaily, loadMeta, loadPlanets } from '@/lib/data';
import { DEFAULT_GPL, effectiveUnit, PLANETS, TEMPLATES, type Ephemeris, type GplConfig, type PlanetName } from '@/lib/gann';
import { DEFAULT_GANN, type GannConfig, type ManualPivot } from '@/lib/gannTools';
import { DEFAULT_SMC, type SmcConfig } from '@/lib/smc';

type Tab = 'chart' | 'strategies' | 'watchlists' | 'analysis';
type Lang = 'ar' | 'en';

const FRAMES = ['1m', '5m', '15m', '30m', '1h', '4h', '1D', '1W'];
const MODES = [
  { id: 'ghannamo', label: '🧠' },
  { id: 'tv-widget', label: '📈' },
  { id: 'tv-pro', label: '🔒' },
];

const ALL_LAYERS: StrategyLayers = {
  gpl: true, structure: true, orderBlocks: true, fvg: true, equal: true, strength: true,
};

function readStored<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } as T : fallback;
  } catch {
    return fallback;
  }
}

export default function Page() {
  const [meta, setMeta] = useState<MetaMap>({});
  const [daily, setDaily] = useState<DailyMap>({});
  const [ephemeris, setEphemeris] = useState<Ephemeris>({});
  const [symbol, setSymbol] = useState('btc');
  const [frame, setFrame] = useState('1D');
  const [mode, setMode] = useState('ghannamo');
  const [lang, setLang] = useState<Lang>('ar');
  const [cfg, setCfg] = useState<GplConfig>(DEFAULT_GPL);
  const [smcCfg, setSmcCfg] = useState<SmcConfig>(DEFAULT_SMC);
  const [gannCfg, setGannCfg] = useState<GannConfig>(DEFAULT_GANN);
  const [layers, setLayers] = useState<StrategyLayers>(ALL_LAYERS);
  const [manualPivot, setManualPivot] = useState<ManualPivot | null>(null);
  const [pivotPicker, setPivotPicker] = useState(false);
  const [gannSection, setGannSection] = useState<GannSection>('pivot');
  const [status, setStatus] = useState('');
  const [modal, setModal] = useState<StrategyKind | null>(null);
  const [watchlistOpen, setWatchlistOpen] = useState(false);
  const [analysisOpen, setAnalysisOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>('chart');
  const [insight, setInsight] = useState('—');

  const dict = useMemo(() => (lang === 'ar' ? ar : en) as Record<string, string>, [lang]);
  const t = useCallback((key: string) => dict[key] ?? key, [dict]);

  useEffect(() => {
    Promise.all([loadMeta(), loadDaily(), loadPlanets()])
      .then(([m, d, p]) => { setMeta(m); setDaily(d); setEphemeris(p); })
      .catch((e) => setStatus(String(e.message || e)));
  }, []);

  useEffect(() => {
    setCfg(readStored<GplConfig>('ghannamo-cfg-v1', DEFAULT_GPL));
    setSmcCfg(readStored<SmcConfig>('ghannamo-smc-v1', DEFAULT_SMC));
    const storedGann = readStored<Partial<GannConfig>>('ghannamo-gann-v2', {});
    setGannCfg({ ...DEFAULT_GANN, ...storedGann, manualPivot: storedGann.manualPivot ? { ...storedGann.manualPivot, ts: storedGann.manualPivot.ts || Math.floor(Date.parse(storedGann.manualPivot.time) / 1000) || 0 } : null });
    setLang((window.localStorage.getItem('ghannamo-lang-v1') as Lang) || 'ar');
  }, []);

  useEffect(() => {
    window.localStorage.setItem('ghannamo-cfg-v1', JSON.stringify(cfg));
    window.localStorage.setItem('ghannamo-smc-v1', JSON.stringify(smcCfg));
    window.localStorage.setItem('ghannamo-gann-v2', JSON.stringify(gannCfg));
    window.localStorage.setItem('ghannamo-lang-v1', lang);
  }, [cfg, smcCfg, gannCfg, lang]);

  useEffect(() => { setManualPivot(null); setPivotPicker(false); }, [symbol, frame]);

  const currentMeta: MarketMeta | undefined = meta[symbol];
  const unit = effectiveUnit(cfg, currentMeta?.unit || 10, currentMeta?.last);
  const pivot = manualPivot || gannCfg.manualPivot;

  const applyTemplate = useCallback((id: string) => {
    const template = TEMPLATES.find((x) => x.id === id);
    if (!template) return;
    setCfg((c) => ({ ...c, template: id, aspects: [...template.aspects] as GplConfig['aspects'], direction: template.direction }));
  }, []);

  const toggleLang = useCallback(() => setLang((l) => l === 'ar' ? 'en' : 'ar'), []);

  const toggleLayer = useCallback((layer: keyof StrategyLayers) => {
    setLayers((current) => ({ ...current, [layer]: !current[layer] }));
  }, []);

  const handleManualPivot = useCallback((next: ManualPivot) => {
    setManualPivot(next);
    setGannCfg((c) => ({ ...c, manualPivot: next, pivotMode: 'manual' }));
    setPivotPicker(false);
  }, []);

  const openGann = useCallback((section: GannSection) => {
    setGannSection(section);
    setModal('gann');
  }, []);

  const togglePivotPicker = useCallback(() => {
    setPivotPicker((active) => {
      if (!active) setGannCfg((c) => ({ ...c, pivotMode: 'manual' }));
      return !active;
    });
  }, []);

  const navigate = useCallback((tab: Tab) => {
    setActiveTab(tab);
    if (tab === 'strategies') setModal('smc');
    if (tab === 'watchlists') setWatchlistOpen((v) => !v);
    if (tab === 'analysis') {
      if (window.innerWidth < 768) setAnalysisOpen(true);
      else document.getElementById('analysis-panel')?.scrollIntoView({ behavior: 'smooth' });
    }
    if (tab === 'chart') window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const runAi = () => {
    const allOn = Object.values(layers).every(Boolean);
    setCfg((c) => ({
      ...c,
      planets: [...PLANETS] as PlanetName[],
      aspects: ['Conjunction', 'Sextile', 'Square', 'Trine', 'Opposition'],
      visibleCycles: 1,
      template: 'full-map',
    }));
    setSmcCfg({ ...DEFAULT_SMC });
    setGannCfg({ ...DEFAULT_GANN, manualPivot: gannCfg.manualPivot });
    setLayers(allOn ? {
      gpl: false, structure: false, orderBlocks: false, fvg: false, equal: false, strength: false,
    } : { ...ALL_LAYERS });
    setInsight(allOn ? '—' : `${currentMeta?.code || '—'} · ${frame.toUpperCase()} · ${t('chart.live')}`);
  };

  const templates = useMemo(() => TEMPLATES.map((x) => x.id), []);

  return (
    <div className="min-h-screen bg-ink pb-14 md:pb-0">
      <header className="hidden h-14 items-center justify-between border-b border-line bg-panel px-5 md:flex" dir="rtl">
        <div className="flex items-center gap-3">
          <div className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-gold to-amber-500 text-sm font-black text-ink" translate="no">G</div>
          <div>
            <h1 className="text-sm font-bold text-gold">{t('app.title')}</h1>
            <p className="text-[9px] text-slate-500">{t('app.subtitle')}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-[11px]" dir="ltr">
          <button onClick={toggleLang} className="rounded-lg border border-line px-2 py-1.5 text-[10px] text-slate-300" aria-label="language" translate="no">{lang === 'ar' ? 'EN' : 'AR'}</button>
          <span className="rounded-lg border border-line px-3 py-1.5 text-slate-200">{currentMeta?.code || '—'} {currentMeta ? currentMeta.last.toLocaleString('en-US') : '—'}</span>
          <span className="rounded-lg border border-line px-3 py-1.5 text-slate-400" dir="ltr">{unit.toLocaleString('en-US')} $/°</span>
          <span className="rounded-lg border border-green-500/40 bg-green-500/10 px-3 py-1.5 text-green-400">● Binance</span>
        </div>
      </header>

      <div className="hidden items-center gap-3 border-b border-line bg-panel/60 px-5 py-2 md:flex" dir="ltr">
        {MODES.map((m) => (
          <button key={m.id} onClick={() => setMode(m.id)} aria-pressed={mode === m.id}
            className={`rounded-lg border px-3 py-1.5 text-[10px] ${mode === m.id ? 'border-gold bg-gold/15 text-gold' : 'border-line text-slate-400'}`} translate="no">{m.label}</button>
        ))}
        <span className="h-6 w-px bg-line" />
        {FRAMES.map((f) => (
          <button key={f} onClick={() => setFrame(f)} aria-pressed={frame === f}
            className={`rounded-md border px-2 py-1 text-[10px] ${frame === f ? 'border-gold bg-gold/15 font-bold text-gold' : 'border-line text-slate-400'}`} translate="no">{f}</button>
        ))}
        <span className="h-6 w-px bg-line" />
        {templates.map((id) => (
          <button key={id} onClick={() => applyTemplate(id)} aria-pressed={cfg.template === id}
            className={`rounded-md border px-2 py-1 text-[9px] ${cfg.template === id ? 'border-gold bg-gold/15 text-gold' : 'border-line text-slate-500'}`} translate="no">{id}</button>
        ))}
        <span className="mr-auto flex items-center gap-2">
          <button onClick={() => setModal('gpl')} aria-label={t('settings.title')} className="rounded-lg border border-line px-3 py-1.5 text-xs text-slate-300 hover:border-gold">⚙ {t('settings.gpl')}</button>
          <button onClick={() => setModal('smc')} aria-label={t('settings.smc')} className="rounded-lg border border-line px-3 py-1.5 text-xs text-slate-300 hover:border-gold">⚙ {t('settings.smc')}</button>
          <button onClick={() => openGann('sq9')} aria-label={t('settings.sq9')} className="rounded-lg border border-line px-3 py-1.5 text-xs text-slate-300 hover:border-gold" translate="no">⚙ SQ9</button>
          <button onClick={() => openGann('fan')} aria-label={t('settings.angles')} className="rounded-lg border border-line px-3 py-1.5 text-xs text-slate-300 hover:border-gold" translate="no">⚙ Fan</button>
          <button onClick={togglePivotPicker} aria-pressed={pivotPicker} aria-label={t('settings.pickPivot')} title={t('settings.pickPivot')} className={`rounded-lg border px-2.5 py-1.5 text-xs ${pivotPicker ? 'border-gold bg-gold/15 text-gold' : 'border-line text-slate-300'}`} translate="no">🎯</button>
        </span>
      </div>

      <MobileToolbar
        mode={mode} frame={frame} template={cfg.template} lang={lang}
        onMode={setMode} onFrame={setFrame} onTemplate={applyTemplate}
        onToggleLang={toggleLang} onOpenSettings={setModal}
        onOpenGann={openGann} pivotPicker={pivotPicker} onTogglePivotPicker={togglePivotPicker} t={t}
      />

      <main className="grid gap-0 p-0 md:grid-cols-[minmax(0,1fr)_320px] md:gap-3 md:p-4">
        <section className="overflow-hidden bg-panel shadow-2xl md:rounded-xl md:border md:border-line">
          <div className="hidden items-center justify-between border-b border-line px-4 py-2 md:flex" dir="rtl">
            <div className="flex items-center gap-2 text-xs">
              <strong className="text-slate-100">{currentMeta?.label || '—'}</strong>
              <span className="rounded border border-line px-1.5 py-0.5 text-[9px] text-gold" translate="no">{frame}</span>
              <span className="rounded border border-green-500/40 px-1.5 py-0.5 text-[9px] text-green-400">{t('chart.live')}</span>
            </div>
            <span className="text-[10px] text-slate-500" translate="no">{status}</span>
          </div>

          <div id="chart-canvas" className="relative h-[calc(100dvh-7rem)] min-h-[420px] w-full bg-ink md:h-[620px]">
            <GannamoChart
              symbol={symbol} frame={frame} mode={mode}
              cfg={cfg} smcCfg={smcCfg} gannCfg={gannCfg}
              layers={layers} manualPivot={manualPivot} pivotPicker={pivotPicker}
              meta={meta} daily={daily} ephemeris={ephemeris}
              onToggleLayer={toggleLayer} onOpenSettings={setModal}
              onManualPivot={handleManualPivot} onStatus={setStatus} t={t}
            />
          </div>

          <div className="hidden items-center justify-between border-t border-line px-4 py-2 text-[10px] text-slate-500 md:flex" dir="ltr">
            <span translate="no">{status}</span>
            <span>Binance</span>
          </div>
        </section>

        <aside className="hidden space-y-3 md:block" id="analysis-panel">
          <div className="rounded-xl border border-line bg-panel p-4">
            <h2 className="mb-2 text-[11px] font-bold text-gold">{t('analysis.title')}</h2>
            <p className="min-h-[54px] text-[10px] leading-5 text-slate-400" translate="no">{insight}</p>
            <button onClick={runAi} className="mt-3 w-full rounded-lg border border-blue/60 bg-blue/10 py-2 text-[11px] font-bold text-blue">✦ {t('ai.draw')}</button>
          </div>
        </aside>
      </main>

      {analysisOpen && (
        <div className="fixed inset-0 z-40 md:hidden" role="dialog" aria-label={t('nav.analysis')}>
          <button className="absolute inset-0 bg-black/70 backdrop-blur-sm" aria-label={t('common.close')} onClick={() => setAnalysisOpen(false)} />
          <div className="absolute inset-x-0 bottom-14 top-11 overflow-y-auto border-t border-line bg-panel p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-bold text-gold">{t('analysis.title')}</h2>
              <button onClick={() => setAnalysisOpen(false)} className="rounded-lg border border-line px-3 py-1 text-xs text-slate-300">{t('common.close')} ✕</button>
            </div>
            <p className="text-[11px] text-slate-400" translate="no">{insight}</p>
            <button onClick={runAi} className="mt-4 w-full rounded-lg border border-blue/60 bg-blue/10 py-2 text-[11px] font-bold text-blue">✦ {t('ai.draw')}</button>
          </div>
        </div>
      )}

      <BottomNav
        active={activeTab} onNavigate={navigate}
        symbol={symbol} meta={meta}
        watchlistOpen={watchlistOpen} onToggleWatchlist={() => setWatchlistOpen((v) => !v)}
        onSelectSymbol={setSymbol} t={t}
      />

      <GplDrawer open={modal === 'gpl'} onClose={() => setModal(null)} cfg={cfg} unit={unit} onChange={setCfg} t={t} />
      <SmcSettingsDrawer open={modal === 'smc'} onClose={() => setModal(null)} cfg={smcCfg} onChange={setSmcCfg} t={t} />
      <GannSettingsDrawer open={modal === 'gann'} onClose={() => setModal(null)} cfg={gannCfg} pivot={pivot} section={gannSection} onChange={setGannCfg} t={t} />
    </div>
  );
}
````

## web/src/components/BottomNav.tsx
````tsx
'use client';

import type { MarketMeta } from '@/lib/data';

type Tab = 'chart' | 'strategies' | 'watchlists' | 'analysis';
type Translator = (key: string) => string;

interface Props {
  active: Tab;
  onNavigate: (tab: Tab) => void;
  symbol: string;
  meta: Record<string, MarketMeta>;
  watchlistOpen: boolean;
  onToggleWatchlist: () => void;
  onSelectSymbol: (symbol: string) => void;
  t: Translator;
}

const TABS: { id: Tab; icon: string; key: string }[] = [
  { id: 'chart', icon: '▥', key: 'nav.chart' },
  { id: 'strategies', icon: '⚙', key: 'nav.strategies' },
  { id: 'watchlists', icon: '★', key: 'nav.watchlists' },
  { id: 'analysis', icon: '✦', key: 'nav.analysis' },
];

export default function BottomNav({ active, onNavigate, symbol, meta, watchlistOpen, onToggleWatchlist, onSelectSymbol, t }: Props) {
  return (
    <>
      {watchlistOpen && (
        <div className="fixed bottom-14 left-2 right-2 z-40 rounded-xl border border-line bg-panel/95 p-3 shadow-2xl backdrop-blur">
          <div className="mb-2 flex items-center justify-between text-[10px] text-slate-400">
            <span>{t('nav.watchlists')}</span>
            <button onClick={onToggleWatchlist} className="text-gold">✕</button>
          </div>
          <div className="grid grid-cols-3 gap-2" dir="ltr">
            {Object.entries(meta).map(([key, m]) => (
              <button
                key={key}
                onClick={() => { onSelectSymbol(key); onToggleWatchlist(); }}
                className={`rounded-lg border px-2 py-2 text-left ${key === symbol ? 'border-gold bg-gold/10' : 'border-line bg-card'}`}
              >
                <div className="text-[11px] font-bold text-slate-100">{m.code}</div>
                <div className="text-[9px] text-slate-500">{m.last.toLocaleString('en-US')}</div>
              </button>
            ))}
          </div>
        </div>
      )}
      <nav className="fixed bottom-0 left-0 right-0 z-50 grid h-14 grid-cols-4 border-t border-line bg-panel/95 backdrop-blur" aria-label="bottom navigation">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onNavigate(tab.id)}
            aria-current={active === tab.id ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-0.5 text-[9px] ${active === tab.id ? 'text-gold' : 'text-slate-500'}`}
          >
            <span className="text-base leading-none">{tab.icon}</span>
            <span>{t(tab.key)}</span>
          </button>
        ))}
      </nav>
    </>
  );
}
````

## web/src/components/GannSettingsDrawer.tsx
````tsx
'use client';

import { useEffect, useRef } from 'react';
import type { FanDirection, FanScaleMode, GannConfig, ManualPivot, PivotMode, Sq9Direction } from '@/lib/gannTools';
import { GANN_FAN_ANGLES, SQ9_STEPS } from '@/lib/gannTools';
import SettingsDrawer, { Group, Pill } from './SettingsDrawer';

type Translator = (key: string) => string;
export type GannSection = 'pivot' | 'sq9' | 'fan';

interface Props {
  open: boolean;
  onClose: () => void;
  cfg: GannConfig;
  pivot: ManualPivot | null;
  section?: GannSection;
  onChange: (next: GannConfig) => void;
  t: Translator;
}

const PIVOTS: { value: PivotMode; label: string }[] = [
  { value: 'auto-high', label: 'settings.pivotHigh' },
  { value: 'auto-low', label: 'settings.pivotLow' },
  { value: 'manual', label: 'settings.pivotManual' },
];

const SQ9_DIRECTIONS: { value: Sq9Direction; label: string }[] = [
  { value: 'both', label: 'settings.both' },
  { value: 'support', label: 'settings.supportOnly' },
  { value: 'resistance', label: 'settings.resistanceOnly' },
];

const FAN_DIRECTIONS: { value: FanDirection; label: string }[] = [
  { value: 'auto', label: 'common.auto' },
  { value: 'up', label: 'settings.upFromLow' },
  { value: 'down', label: 'settings.downFromHigh' },
];

const FAN_SCALES: { value: FanScaleMode; label: string }[] = [
  { value: 'auto', label: 'settings.autoAtr' },
  { value: 'custom', label: 'settings.customScale' },
];

export default function GannSettingsDrawer({ open, onClose, cfg, pivot, section = 'pivot', onChange, t }: Props) {
  const pivotRef = useRef<HTMLDivElement>(null);
  const sq9Ref = useRef<HTMLDivElement>(null);
  const fanRef = useRef<HTMLDivElement>(null);
  const patch = (p: Partial<GannConfig>) => onChange({ ...cfg, ...p });

  useEffect(() => {
    if (!open) return;
    const target = section === 'sq9' ? sq9Ref.current : section === 'fan' ? fanRef.current : pivotRef.current;
    target?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, [open, section]);

  const toggleAngle = (angle: string) => patch({
    angles: cfg.angles.includes(angle) ? cfg.angles.filter((a) => a !== angle) : [...cfg.angles, angle],
  });

  return (
    <SettingsDrawer open={open} onClose={onClose} title={t('settings.gann')} subtitle={t('gann')} t={t}>
      <div ref={pivotRef}>
        <Group title={t('settings.pivot')} dataKey="pivot">
          <div className="grid grid-cols-3 gap-2">
            {PIVOTS.map((p) => (
              <Pill key={p.value} active={cfg.pivotMode === p.value} onClick={() => patch({ pivotMode: p.value })}>{t(p.label)}</Pill>
            ))}
          </div>
          {cfg.pivotMode === 'manual' && (
            <div className="mt-3 rounded-lg border border-line bg-card p-3 text-[10px] text-slate-300" dir="ltr">
              {pivot
                ? <span>{pivot.time} · {pivot.price.toLocaleString('en-US')}</span>
                : <span>{t('chart.noData')}</span>}
            </div>
          )}
        </Group>
      </div>

      <div ref={sq9Ref}>
        <Group title={t('settings.sq9')} dataKey="sq9">
          <div className="mb-2 text-[10px] text-slate-400">{t('settings.showSq9')}</div>
          <div className="mb-3 grid grid-cols-2 gap-2">
            <Pill active={cfg.showSq9} onClick={() => patch({ showSq9: true })}>{t('common.on')}</Pill>
            <Pill active={!cfg.showSq9} onClick={() => patch({ showSq9: false })}>{t('common.off')}</Pill>
          </div>
          <div className="mb-3 grid grid-cols-4 gap-2" dir="ltr">
            {[1, 2, 3, 4].map((n) => (
              <Pill key={n} active={cfg.sq9Cycles === n} onClick={() => patch({ sq9Cycles: n })}>{n}</Pill>
            ))}
          </div>
          <div className="mb-3 grid grid-cols-3 gap-2" dir="ltr">
            {SQ9_STEPS.map((degree) => (
              <Pill key={degree} active={cfg.sq9Step === degree} onClick={() => patch({ sq9Step: degree })}>{degree}°</Pill>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {SQ9_DIRECTIONS.map((d) => (
              <Pill key={d.value} active={cfg.sq9Direction === d.value} onClick={() => patch({ sq9Direction: d.value })}>{t(d.label)}</Pill>
            ))}
          </div>
        </Group>
      </div>

      <div ref={fanRef}>
        <Group title={t('settings.angles')} dataKey="fan">
          <div className="mb-3 grid grid-cols-3 gap-2">
            {FAN_DIRECTIONS.map((d) => (
              <Pill key={d.value} active={cfg.fanDirection === d.value} onClick={() => patch({ fanDirection: d.value })}>{t(d.label)}</Pill>
            ))}
          </div>
          <div className="mb-3 grid grid-cols-2 gap-2">
            {FAN_SCALES.map((s) => (
              <Pill key={s.value} active={cfg.fanScaleMode === s.value} onClick={() => patch({ fanScaleMode: s.value })}>{t(s.label)}</Pill>
            ))}
          </div>
          {cfg.fanScaleMode === 'custom' && (
            <div className="mb-3 flex items-center gap-2 rounded-lg border border-line bg-card px-3 py-2" dir="ltr">
              <span className="text-[10px] text-slate-400">$/bar</span>
              <input
                type="number"
                min="0.0001"
                step="0.0001"
                value={cfg.fanCustomScale}
                onChange={(e) => patch({ fanCustomScale: Number(e.target.value) || 0.0001 })}
                className="w-full rounded border border-line bg-ink px-2 py-1 text-[11px] text-slate-100"
                aria-label={t('settings.customScale')}
              />
            </div>
          )}
          <div className="grid grid-cols-3 gap-2" dir="ltr">
            {GANN_FAN_ANGLES.map((angle) => (
              <label key={angle.ratio} className="flex items-center gap-2 rounded-lg border border-line bg-card px-2 py-2 text-[10px] text-slate-300">
                <input
                  aria-label={`${t('settings.angles')} ${angle.ratio}`}
                  type="checkbox"
                  checked={cfg.angles.includes(angle.ratio)}
                  onChange={() => toggleAngle(angle.ratio)}
                  className="accent-gold"
                />
                <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: angle.color }} />
                <span translate="no">{angle.ratio}</span>
              </label>
            ))}
          </div>
        </Group>
      </div>
    </SettingsDrawer>
  );
}
````

## web/src/components/GannamoChart.tsx
````tsx
'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { UTCTimestamp } from 'lightweight-charts';
import type { Bar, Ephemeris, GplConfig } from '@/lib/gann';
import { activeCycle, anchorPrice, buildAspectLines, COLORS, cycleSpan, effectiveUnit, longitudeAt, planetValues } from '@/lib/gann';
import type { DailyMap, MetaMap } from '@/lib/data';
import { loadBars } from '@/lib/data';
import { placeBadges, type BadgeItem } from '@/lib/badges';
import { computeSmc, type SmcConfig } from '@/lib/smc';
import { buildFanSeries, normalizeManualPivot, resolvePivot, sq9Levels, type GannConfig, type ManualPivot } from '@/lib/gannTools';
import { mergeLiveBar, useBinanceLive } from '@/lib/useBinanceLive';
import StrategyPills, { type StrategyKind, type StrategyLayers } from './StrategyPills';

const intraday = (f: string) => !['1D', '1W'].includes(f);
const chartTime = (b: Bar, _f: string) => b.ts as UTCTimestamp;
const decimals = (u: number) => (u >= 1 ? 2 : u >= 0.1 ? 3 : u >= 0.01 ? 4 : 5);
const fmt = (n: number | null | undefined, u = 1) => n == null || !Number.isFinite(n) ? '—' : Number(n).toLocaleString('en-US', { minimumFractionDigits: decimals(u), maximumFractionDigits: decimals(u) });

interface Props {
  symbol: string;
  frame: string;
  mode: string;
  cfg: GplConfig;
  smcCfg: SmcConfig;
  gannCfg: GannConfig;
  layers: StrategyLayers;
  manualPivot: ManualPivot | null;
  pivotPicker: boolean;
  meta: MetaMap;
  daily: DailyMap;
  ephemeris: Ephemeris;
  onToggleLayer: (layer: keyof StrategyLayers) => void;
  onOpenSettings: (kind: StrategyKind) => void;
  onManualPivot: (pivot: ManualPivot) => void;
  onStatus?: (status: string) => void;
  t: (key: string) => string;
}

export default function GannamoChart({
  symbol, frame, mode, cfg, smcCfg, gannCfg, layers, manualPivot, pivotPicker,
  meta, daily, ephemeris, onToggleLayer, onOpenSettings, onManualPivot, onStatus, t,
}: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<any>(null);
  const candleRef = useRef<any>(null);
  const volumeRef = useRef<any>(null);
  const lwcRef = useRef<any>(null);
  const priceLinesRef = useRef<any[]>([]);
  const fanSeriesRef = useRef<Record<string, any>>({});
  const drawRef = useRef<() => void>(() => {});

  const [bars, setBars] = useState<Bar[]>([]);
  const [status, setStatus] = useState(t('chart.loading'));
  const [ready, setReady] = useState(false);
  const [visibleRange, setVisibleRange] = useState<{ from: number; to: number } | null>(null);

  const last = bars[bars.length - 1];
  const unit = effectiveUnit(cfg, meta[symbol]?.unit || 10, last?.c);
  const aspectLines = useMemo(() => last
    ? buildAspectLines({ ephemeris, time: last.t, unit, cfg, price: last.c })
    : [], [ephemeris, last?.t, last?.c, unit, cfg]);
  const smc = useMemo(() => computeSmc(bars, smcCfg), [bars, smcCfg]);
  const pivot = useMemo(() => {
    if (mode !== 'ghannamo') return null;
    if (gannCfg.pivotMode === 'manual') return normalizeManualPivot(manualPivot || gannCfg.manualPivot || null);
    return resolvePivot(bars, gannCfg, visibleRange);
  }, [bars, gannCfg, manualPivot, mode, visibleRange]);

  const fanSeries = useMemo(() => {
    if (mode !== 'ghannamo' || !pivot || !layers.gpl) return [];
    return buildFanSeries(bars, pivot, gannCfg, frame);
  }, [bars, pivot, gannCfg, frame, layers.gpl, mode]);

  const applyLive = useCallback((bar: Bar & { ts: number }) => {
    setBars((prev) => mergeLiveBar(prev, bar, frame));
  }, [frame]);
  useBinanceLive(symbol, frame, applyLive);

  useEffect(() => {
    let cancelled = false;
    if (!Object.keys(daily).length) return;
    loadBars(symbol, frame, daily).then(({ bars: next, source }) => {
      if (cancelled) return;
      setBars(next);
      const text = `${next.length} · ${source}`;
      setStatus(text);
      onStatus?.(text);
    }).catch(() => setStatus(t('chart.noData')));
    return () => { cancelled = true; };
  }, [symbol, frame, daily, onStatus, t]);

  useEffect(() => {
    let disposed = false;
    let observer: ResizeObserver | null = null;
    (async () => {
      const LWC = await import('lightweight-charts');
      if (disposed || !boxRef.current || !canvasRef.current) return;
      lwcRef.current = LWC;
      const chart = LWC.createChart(boxRef.current, {
        autoSize: true,
        layout: { background: { type: LWC.ColorType.Solid, color: '#070a16' }, textColor: '#8b95b8', fontFamily: 'Tahoma, Arial', fontSize: 11 },
        grid: { vertLines: { color: '#131b33' }, horzLines: { color: '#131b33' } },
        rightPriceScale: { borderColor: '#202a4a', scaleMargins: { top: 0.12, bottom: 0.2 } },
        timeScale: { borderColor: '#202a4a', timeVisible: intraday(frame), rightOffset: 12, barSpacing: 7 },
        crosshair: { vertLine: { color: '#4a5a8a', labelBackgroundColor: '#202a4a' }, horzLine: { color: '#4a5a8a', labelBackgroundColor: '#202a4a' } },
        localization: { locale: 'ar-EG', priceFormatter: (p: number) => fmt(p, unit) },
      });
      const candle = chart.addSeries(LWC.CandlestickSeries, {
        upColor: '#26a69a', downColor: '#ef5350', borderVisible: false,
        wickUpColor: '#26a69a', wickDownColor: '#ef5350', priceLineVisible: false,
      });
      const volume = chart.addSeries(LWC.HistogramSeries, {
        priceScaleId: '', priceFormat: { type: 'volume' }, lastValueVisible: false, priceLineVisible: false,
      });
      volume.priceScale().applyOptions({ scaleMargins: { top: 0.84, bottom: 0 } });
      chartRef.current = chart;
      candleRef.current = candle;
      volumeRef.current = volume;
      chart.timeScale().subscribeVisibleLogicalRangeChange((r: any) => {
        drawRef.current();
        if (!disposed && r) setVisibleRange({ from: r.from, to: r.to });
      });
      chart.timeScale().subscribeVisibleTimeRangeChange(() => drawRef.current());
      observer = new ResizeObserver(() => drawRef.current());
      observer.observe(boxRef.current);
      setReady(true);
    })();
    return () => {
      disposed = true;
      observer?.disconnect();
      fanSeriesRef.current = {};
      try { chartRef.current?.remove(); } catch { return; }
      chartRef.current = null;
    };
  }, []);

  useEffect(() => {
    const chart = chartRef.current, candle = candleRef.current, volume = volumeRef.current;
    if (!ready || !chart || !candle || !bars.length) return;
    try {
      chart.timeScale().applyOptions({ timeVisible: intraday(frame) });
      candle.setData(bars.map((b) => ({ time: chartTime(b, frame), open: b.o, high: b.h, low: b.l, close: b.c })));
      volume.setData(bars.map((b) => ({ time: chartTime(b, frame), value: b.v, color: b.c >= b.o ? 'rgba(38,166,154,.35)' : 'rgba(239,83,80,.35)' })));
      chart.timeScale().fitContent();
      chart.timeScale().applyOptions({ rightOffset: 12 + cfg.projectionYears * 252 });
      const visible = chart.timeScale().getVisibleLogicalRange();
      if (visible) setVisibleRange({ from: visible.from, to: visible.to });
    } catch { return; }
    requestAnimationFrame(() => drawRef.current());
  }, [ready, bars, frame, cfg.projectionYears, pivot?.ts]);

  useEffect(() => {
    const chart = chartRef.current, LWC = lwcRef.current;
    if (!ready || !chart || !LWC || !fanSeries.length) {
      for (const series of Object.values(fanSeriesRef.current)) {
        try { chart?.removeSeries(series); } catch { /* noop */ }
      }
      fanSeriesRef.current = {};
      return;
    }
    const active = new Set(fanSeries.map((ray) => ray.ratio));
    for (const [ratio, series] of Object.entries(fanSeriesRef.current)) {
      if (active.has(ratio)) continue;
      try { chart.removeSeries(series); } catch { /* noop */ }
      delete fanSeriesRef.current[ratio];
    }
    for (const ray of fanSeries) {
      let series = fanSeriesRef.current[ray.ratio];
      if (!series) {
        series = chart.addSeries(LWC.LineSeries, {
          lineColor: ray.color,
          lineWidth: ray.isMain ? 3 : 1,
          lineStyle: LWC.LineStyle.Solid,
          priceLineVisible: false,
          lastValueVisible: false,
          crosshairMarkerVisible: false,
        });
        fanSeriesRef.current[ray.ratio] = series;
      }
      series.applyOptions({ lineColor: ray.color, lineWidth: ray.isMain ? 3 : 1 });
      series.setData(ray.data.map((p) => ({ time: p.time as UTCTimestamp, value: p.value })));
    }
  }, [ready, fanSeries]);

  useEffect(() => {
    const candle = candleRef.current, LWC = lwcRef.current;
    if (!ready || !candle || !LWC) return;
    for (const line of priceLinesRef.current) {
      try { candle.removePriceLine(line); } catch { return; }
    }
    priceLinesRef.current = [];
    const styles = LWC.LineStyle || {};
    const style = cfg.lineStyle === 'dotted'
      ? (styles.Dotted ?? styles.Dashed ?? 2)
      : cfg.lineStyle === 'dashed' ? (styles.Dashed ?? 2) : (styles.Solid ?? 0);
    for (const line of aspectLines) {
      try {
        priceLinesRef.current.push(candle.createPriceLine({
          price: line.price,
          color: line.color,
          lineWidth: cfg.thickness,
          lineStyle: style,
          axisLabelVisible: false,
          title: fmt(line.price, unit),
        }));
      } catch { return; }
    }
    const cycleCounts: Record<string, number> = {};
    for (const line of aspectLines) cycleCounts[line.cycles] = (cycleCounts[line.cycles] || 0) + 1;
    const root = canvasRef.current?.parentElement;
    root?.setAttribute('data-price-lines', String(priceLinesRef.current.length));
    root?.setAttribute('data-cycle-counts', JSON.stringify(cycleCounts));
    root?.setAttribute('data-aspect-min', aspectLines.length ? String(Math.min(...aspectLines.map((l) => l.price))) : '');
    root?.setAttribute('data-aspect-max', aspectLines.length ? String(Math.max(...aspectLines.map((l) => l.price))) : '');
    requestAnimationFrame(() => drawRef.current());
  }, [ready, aspectLines, cfg.lineStyle, cfg.thickness, unit]);

  const draw = useCallback(() => {
    const chart = chartRef.current, canvas = canvasRef.current;
    if (!chart || !canvas || !bars.length || mode !== 'ghannamo') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.parentElement!.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const w = rect.width, h = rect.height;
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip();

    const ts = chart.timeScale();
    const xOf = (i: number) => ts.timeToCoordinate(chartTime(bars[i], frame));
    const yOf = (p: number) => candleRef.current.priceToCoordinate(p);
    const axisWidth = (() => { try { return candleRef.current.priceScale().width() || 68; } catch { return 68; } })();
    const inView = (x: number | null) => x != null && x > -60 && x < w + 60;

    let from = 0, to = bars.length - 1;
    if (!cfg.allHistory) {
      try {
        const vr = ts.getVisibleLogicalRange();
        if (vr) { from = Math.max(0, Math.floor(vr.from) - 8); to = Math.min(bars.length - 1, Math.ceil(vr.to) + 8); }
        else from = Math.max(0, bars.length - 500);
      } catch { from = Math.max(0, bars.length - 500); }
    }

    const badges: BadgeItem[] = [];
    const cycleOffset = last ? activeCycle(last.c, unit) : 0;

    if (layers.gpl && cfg.showPlanetLines) {
      for (const planet of cfg.planets) {
        ctx.beginPath();
        let started = false;
        for (let i = from; i <= to; i++) {
          const lon = longitudeAt(ephemeris, bars[i].t, planet, cfg.coord, cfg.direction);
          if (lon == null) { started = false; continue; }
          const x = xOf(i), y = yOf(anchorPrice(lon, unit, cycleOffset));
          if (x == null || y == null || x < -20 || x > w + 20) { started = false; continue; }
          if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = COLORS[planet];
        ctx.lineWidth = cfg.thickness;
        ctx.setLineDash(cfg.lineStyle === 'solid' ? [] : cfg.lineStyle === 'dotted' ? [2, 3] : [7, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      const aspectBadges = new Map<string, BadgeItem>();
      for (const line of aspectLines) {
        const key = `${line.planet}-${Math.round(line.price * 100)}`;
        if (aspectBadges.has(key)) continue;
        aspectBadges.set(key, {
          id: line.id,
          text: line.name.replace('Conj', '☌').replace('Sex', '⚹').replace('Sq', '□').replace('Tri', '△').replace('Opp', '☍'),
          color: line.color,
          y: yOf(line.price) ?? -999,
          priority: 6,
        });
      }
      badges.push(...aspectBadges.values());
      if (last) {
        for (const p of planetValues(ephemeris, last.t, cfg.planets, cfg.coord, cfg.direction)) badges.push({
          id: `planet-${p.name}`,
          text: `${p.name} ${fmt(p.longitude, 1)}°`,
          color: COLORS[p.name],
          y: yOf(anchorPrice(p.longitude, unit, cycleOffset)) ?? -999,
          priority: 3,
        });
      }
    }

    if (layers.gpl && pivot) {
      const px = xOf(pivot.index);
      const py = yOf(pivot.price);
      if (inView(px) && py != null) {
        if (gannCfg.showSq9) {
          const levels = sq9Levels(pivot.price, gannCfg);
          for (const level of levels) {
            const y = yOf(level.price);
            if (y == null || y < 0 || y > h) continue;
            ctx.beginPath();
            ctx.moveTo(Math.max(0, px), y);
            ctx.lineTo(w - axisWidth - 4, y);
            ctx.strokeStyle = level.type === 'SUPPORT'
              ? 'rgba(74,222,128,.42)'
              : 'rgba(167,139,250,.45)';
            ctx.lineWidth = level.isCardinal ? 1.4 : 1;
            ctx.setLineDash(level.isCardinal ? [] : [2, 4]);
            ctx.stroke();
            ctx.setLineDash([]);
            if (level.type !== 'PIVOT') {
              badges.push({
                id: level.label,
                text: level.label,
                color: level.type === 'SUPPORT' ? '#4ade80' : '#a78bfa',
                y,
                priority: 4,
              });
            }
          }
        }

        for (const ray of fanSeries) {
          const point = ray.data[ray.data.length - 1];
          if (!point) continue;
          const y = yOf(point.value);
          if (y == null || y < 0 || y > h) continue;
          badges.push({
            id: `fan-${ray.ratio}`,
            text: ray.ratio,
            color: ray.color,
            y,
            priority: ray.isMain ? 7 : 5,
          });
        }
      }
    }

    if (layers.structure) {
      for (const event of smc.events) {
        const x1 = xOf(event.fromIndex), x2 = xOf(event.toIndex), y = yOf(event.price);
        if (!inView(x1) && !inView(x2)) continue;
        if (y == null) continue;
        ctx.beginPath();
        ctx.moveTo(x1, y); ctx.lineTo(x2, y);
        ctx.strokeStyle = event.direction === 'bull' ? smcCfg.colors.bull : smcCfg.colors.bear;
        ctx.lineWidth = event.type === 'BOS' ? 2 : 1;
        ctx.setLineDash(event.type === 'CHoCH' ? [6, 4] : []);
        ctx.stroke();
        ctx.setLineDash([]);
        badges.push({
          id: event.id,
          text: event.type,
          color: event.direction === 'bull' ? smcCfg.colors.bull : smcCfg.colors.bear,
          y,
          priority: 10,
        });
      }
    }

    if (layers.orderBlocks) {
      for (const ob of smc.orderBlocks) {
        const x1 = xOf(ob.startIndex), x2 = xOf(ob.endIndex);
        const top = yOf(ob.top), bottom = yOf(ob.bottom);
        if (!inView(x1) && !inView(x2)) continue;
        if (top == null || bottom == null) continue;
        const color = ob.type === 'demand' ? smcCfg.colors.demand : smcCfg.colors.supply;
        ctx.fillStyle = ob.type === 'demand' ? 'rgba(16,185,129,.15)' : 'rgba(239,68,68,.15)';
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        ctx.fillRect(x1, top, Math.max(3, x2 - x1), bottom - top);
        ctx.strokeRect(x1, top, Math.max(3, x2 - x1), bottom - top);
        badges.push({
          id: ob.id,
          text: ob.label,
          color,
          y: ob.type === 'demand' ? bottom : top,
          priority: 8,
        });
      }
    }

    if (layers.fvg) {
      for (const gap of smc.fvgs) {
        const x1 = xOf(gap.startIndex), x2 = xOf(gap.endIndex);
        const top = yOf(gap.top), bottom = yOf(gap.bottom);
        if (!inView(x1) && !inView(x2)) continue;
        if (top == null || bottom == null) continue;
        ctx.fillStyle = 'rgba(56,189,248,.10)';
        ctx.strokeStyle = smcCfg.colors.fvg;
        ctx.lineWidth = 1;
        ctx.fillRect(x1, top, Math.max(3, x2 - x1), bottom - top);
        ctx.strokeRect(x1, top, Math.max(3, x2 - x1), bottom - top);
        badges.push({ id: gap.id, text: gap.label, color: smcCfg.colors.fvg, y: (top + bottom) / 2, priority: 7 });
      }
    }

    if (layers.equal) {
      for (const level of smc.equalLevels) {
        const x1 = xOf(level.aIndex), x2 = xOf(level.bIndex), y = yOf(level.price);
        if (!inView(x1) && !inView(x2)) continue;
        if (y == null) continue;
        ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2, y);
        ctx.strokeStyle = smcCfg.colors.equal;
        ctx.lineWidth = 1;
        ctx.setLineDash([1, 3]);
        ctx.stroke();
        ctx.setLineDash([]);
        badges.push({ id: level.id, text: level.type, color: smcCfg.colors.equal, y, priority: 6 });
      }
    }

    if (layers.strength) {
      for (const level of smc.strengthLevels) {
        const y = yOf(level.price);
        if (y == null) continue;
        badges.push({
          id: level.id,
          text: level.label,
          color: level.label.startsWith('Strong') ? smcCfg.colors.bull : smcCfg.colors.bear,
          y,
          priority: 5,
        });
      }
    }

    if (cfg.projectionYears > 0) {
      const lastX = xOf(bars.length - 1);
      if (lastX != null) {
        let spacing = 7;
        try { spacing = ts.options().barSpacing || 7; } catch { spacing = 7; }
        const startX = lastX + spacing;
        const endX = Math.min(w + 40, startX + spacing * cfg.projectionYears * 252);
        ctx.fillStyle = 'rgba(240,185,48,.035)';
        ctx.fillRect(startX, 0, endX - startX, h);
        ctx.strokeStyle = 'rgba(240,185,48,.18)';
        ctx.strokeRect(startX, 0, endX - startX, h);
      }
    }

    const placed = placeBadges(ctx, badges, { width: w, height: h, axisWidth, minGapPx: 18 });
    const root = canvas.parentElement;
    root?.setAttribute('data-badges', String(placed.length));
    root?.setAttribute('data-badge-candidates', String(badges.length));
    root?.setAttribute('data-axis-sample', aspectLines[0] ? fmt(aspectLines[0].price, unit) : '');
    root?.setAttribute('data-smc-events', String(smc.events.length));
    root?.setAttribute('data-smc-obs', String(smc.orderBlocks.length));
    root?.setAttribute('data-smc-fvgs', String(smc.fvgs.length));
    root?.setAttribute('data-smc-badges', String(smc.events.length + smc.orderBlocks.length + smc.fvgs.length + smc.equalLevels.length + smc.strengthLevels.length));
    const aspectKeys = aspectLines.map((line) => `${line.planet}-${Math.round(line.price * 100)}`);
    root?.setAttribute('data-cycle-span', String(cycleSpan(unit)));
    root?.setAttribute('data-active-cycle', String(cycleOffset));
    root?.setAttribute('data-unit', String(unit));
    root?.setAttribute('data-duplicate-badges', String(aspectKeys.length - new Set(aspectKeys).size));
    root?.setAttribute('data-show-sq9', String(gannCfg.showSq9));
    root?.setAttribute('data-gann-pivot', pivot ? fmt(pivot.price, unit) : '');
    root?.setAttribute('data-gann-fan-rays', String(fanSeries.length));
    root?.setAttribute('data-sq9-levels', String(layers.gpl && gannCfg.showSq9 && pivot ? sq9Levels(pivot.price, gannCfg).length : 0));
    root?.setAttribute('data-gann-direction', fanSeries[0]?.direction || '');

    ctx.restore();
  }, [bars, frame, mode, cfg, smcCfg, gannCfg, layers, ephemeris, aspectLines, smc, pivot, fanSeries, unit]);

  drawRef.current = draw;
  useEffect(() => { requestAnimationFrame(draw); }, [draw, ready]);

  const handleCanvasClick = (event: React.MouseEvent<HTMLCanvasElement>) => {
    if (!pivotPicker && gannCfg.pivotMode !== 'manual') return;
    if (!chartRef.current || !candleRef.current || !bars.length) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const logical = chartRef.current.timeScale().coordinateToLogical(x);
    const price = candleRef.current.coordinateToPrice(y);
    if (logical == null || price == null) return;
    const index = Math.max(0, Math.min(bars.length - 1, Math.round(logical)));
    onManualPivot({ index, time: bars[index].t, ts: bars[index].ts, price });
  };

  if (mode !== 'ghannamo') {
    const url = `https://www.tradingview.com/chart/?symbol=BINANCE:${(meta[symbol]?.code || 'BTCUSDT')}&interval=${({ '1m': '1', '5m': '5', '15m': '15', '30m': '30', '1h': '60', '4h': '240', '1D': 'D', '1W': 'W' } as Record<string, string>)[frame] || 'D'}`;
    return (
      <div className="grid h-full place-items-center gap-3 bg-ink p-6 text-center">
        <div className="text-4xl">{mode === 'tv-pro' ? '🔒' : '📈'}</div>
        <p className="text-xs text-slate-400">{t(mode === 'tv-pro' ? 'mode.pro' : 'mode.widget')}</p>
        <a href={url} target="_blank" rel="noreferrer" className="rounded-lg border border-gold px-4 py-2 text-xs text-gold">{t('mode.openTv')} ↗</a>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-ink" dir="ltr">
      <div ref={boxRef} className="absolute inset-0" />
      <canvas
        ref={canvasRef}
        onClick={handleCanvasClick}
        className={`absolute inset-0 z-10 ${pivotPicker || gannCfg.pivotMode === 'manual' ? 'cursor-crosshair' : 'pointer-events-none'}`}
      />
      <div className="absolute left-2 right-2 top-2 z-20">
        <StrategyPills layers={layers} onToggle={onToggleLayer} onOpenSettings={onOpenSettings} t={t} />
      </div>
      <div className="pointer-events-none absolute bottom-2 left-2 z-20 rounded-md border border-line bg-panel/80 px-2 py-1 text-[10px] text-slate-400" translate="no">
        {status}
      </div>
      {!bars.length && <div className="absolute inset-0 z-30 grid place-items-center text-xs text-slate-500">{t('chart.loading')}</div>}
    </div>
  );
}
````

## web/src/components/GplDrawer.tsx
````tsx
'use client';

import type { AspectName, CoordSystem, Direction, GplConfig, LineStyle, PlanetName, UnitPreset } from '@/lib/gann';
import { ASPECTS, PLANETS } from '@/lib/gann';
import SettingsDrawer, { Group, Pill } from './SettingsDrawer';

type Translator = (key: string) => string;

interface Props {
  open: boolean;
  onClose: () => void;
  cfg: GplConfig;
  unit: number;
  onChange: (next: GplConfig) => void;
  t: Translator;
}

const COORDS: CoordSystem[] = ['geo', 'helio'];
const DIRECTIONS: Record<CoordSystem, Direction[]> = {
  geo: ['forward', 'mirror'],
  helio: ['forward', 'mirror', 'average'],
};
const STYLES: LineStyle[] = ['solid', 'dashed', 'dotted'];
const UNITS: { value: UnitPreset; label: string }[] = [
  { value: '0.1', label: '0.10' },
  { value: '1', label: '1' },
  { value: '10', label: '10' },
  { value: '100', label: '100' },
  { value: '1000', label: '1000' },
  { value: 'auto', label: 'Auto' },
];

export default function GplDrawer({ open, onClose, cfg, unit, onChange, t }: Props) {
  const patch = (p: Partial<GplConfig>) => onChange({ ...cfg, ...p });
  const togglePlanet = (planet: PlanetName) => patch({
    planets: cfg.planets.includes(planet) ? cfg.planets.filter((x) => x !== planet) : [...cfg.planets, planet],
  });
  const toggleAspect = (aspect: AspectName) => patch({
    aspects: cfg.aspects.includes(aspect) ? cfg.aspects.filter((x) => x !== aspect) : [...cfg.aspects, aspect],
    template: 'custom',
  });

  return (
    <SettingsDrawer open={open} onClose={onClose} title={t('settings.title')} subtitle={`${t('settings.gpl')} · ${t('gann')}`} t={t}>
      <div>
        <h3 className="mb-2 text-[11px] font-bold text-slate-300">{t('settings.planets')} × {t('settings.aspects')}</h3>
        <div className="overflow-x-auto rounded-xl border border-line" dir="ltr">
          <table className="w-full min-w-[430px] border-collapse text-[11px]">
            <thead>
              <tr className="bg-card text-slate-400">
                <th className="sticky right-0 z-10 bg-card px-2 py-2 text-right">{t('settings.planets')}</th>
                {ASPECTS.map((a) => (
                  <th key={a.name} className="px-1 py-2 text-center" title={`${t(`aspect.${a.name}`)} ${a.deg}°`} translate="no">
                    <span style={{ color: a.color }} className="text-sm">{a.glyph}</span>
                    <span className="mr-1 text-[8px] text-slate-500">{a.deg}°</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PLANETS.map((planet) => (
                <tr key={planet} className="border-t border-line/70 hover:bg-white/[.02]">
                  <td className="sticky right-0 z-10 bg-panel px-2 py-1.5 text-right" translate="no">
                    <button onClick={() => togglePlanet(planet)} className={`rounded px-2 py-1 ${cfg.planets.includes(planet) ? 'bg-gold/20 text-gold' : 'text-slate-500'}`}>
                      {planet}
                      <span className="mr-1 text-[9px] text-slate-500">{t(`planet.${planet}`)}</span>
                    </button>
                  </td>
                  {ASPECTS.map((a) => {
                    const on = cfg.planets.includes(planet) && cfg.aspects.includes(a.name);
                    return (
                      <td key={a.name} className="px-1 py-1.5 text-center">
                        <button
                          aria-label={`${planet} ${t(`aspect.${a.name}`)}`}
                          aria-pressed={on}
                          onClick={() => toggleAspect(a.name)}
                          className={`h-7 w-7 rounded-md border text-xs transition ${on ? 'border-transparent text-ink' : 'border-line text-slate-600 hover:border-slate-500'}`}
                          style={on ? { backgroundColor: a.color } : undefined}
                          translate="no"
                        >{a.glyph}</button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-2 grid grid-cols-3 gap-2">
          <button className="rounded-lg border border-line py-1.5 text-[10px] hover:border-gold" onClick={() => patch({ aspects: ['Conjunction'], template: 'conj-only' })}>{t('settings.conjOnly')}</button>
          <button className="rounded-lg border border-line py-1.5 text-[10px] hover:border-gold" onClick={() => patch({ planets: [...PLANETS], aspects: ASPECTS.map((a) => a.name), template: 'select-all' })}>{t('settings.selectAll')}</button>
          <button className="rounded-lg border border-line py-1.5 text-[10px] hover:border-gold" onClick={() => patch({ planets: [], aspects: [], template: 'clear' })}>{t('settings.clear')}</button>
        </div>
      </div>

      <Group title={`${t('settings.coordinate')} / ${t('settings.direction')}`}>
        <div className="flex flex-wrap gap-2">
          {COORDS.map((c) => (
            <Pill key={c} active={cfg.coord === c} onClick={() => patch({ coord: c })}>
              <span translate="no">{c === 'geo' ? 'Geo' : 'Helio'}</span> · {t(`coord.${c === 'geo' ? 'geocentric' : 'heliocentric'}`)}
            </Pill>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          {DIRECTIONS[cfg.coord].map((d) => (
            <Pill key={d} active={cfg.direction === d} onClick={() => patch({ direction: d, template: 'custom' })}>{t(`dir.${d}`)}</Pill>
          ))}
        </div>
      </Group>

      <Group title={t('settings.unit')} dataKey="unit">
        <div className="flex flex-wrap gap-2" dir="ltr">
          {UNITS.map((u) => (
            <Pill key={u.value} active={cfg.unitPreset === u.value} onClick={() => patch({ unitPreset: u.value })}>{u.label}</Pill>
          ))}
          <Pill active={cfg.unitPreset === 'custom'} onClick={() => patch({ unitPreset: 'custom' })}>{t('settings.customUnit')}</Pill>
        </div>
        {cfg.unitPreset === 'custom' && (
          <input
            aria-label={t('settings.customUnit')}
            type="number"
            min="0.01"
            step="0.01"
            value={cfg.customUnit}
            onChange={(e) => patch({ customUnit: Number(e.target.value) || 1 })}
            className="mt-2 w-full rounded-lg border border-line bg-card px-3 py-2 text-[11px] text-slate-100"
            dir="ltr"
          />
        )}
        <p className="mt-2 text-[10px] text-slate-500" dir="ltr">{unit.toLocaleString('en-US')} $/°</p>
      </Group>

      <Group title={`${t('settings.cycles')} (1 = ±${(360 * unit).toLocaleString('en-US')}$)`} dataKey="cycles">
        <div className="flex gap-2" dir="ltr">
          {[1, 2, 3, 4, 5].map((n) => (
            <Pill key={n} active={cfg.visibleCycles === n} onClick={() => patch({ visibleCycles: n })}>{n}</Pill>
          ))}
        </div>
      </Group>

      <Group title={t('settings.lineStyle')}>
        <div className="flex flex-wrap gap-2">
          {STYLES.map((s) => (
            <Pill key={s} active={cfg.lineStyle === s} onClick={() => patch({ lineStyle: s })}>{t(`line.${s}`)}</Pill>
          ))}
        </div>
        <div className="mt-2 flex items-center gap-2" dir="ltr">
          {[1, 2, 3, 4].map((n) => (
            <Pill key={n} active={cfg.thickness === n} onClick={() => patch({ thickness: n })}>{n}px</Pill>
          ))}
        </div>
      </Group>

      <Group title={t('settings.history')}>
        <button
          onClick={() => patch({ allHistory: !cfg.allHistory })}
          aria-pressed={cfg.allHistory}
          className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-[11px] ${cfg.allHistory ? 'border-blue bg-blue/10 text-blue' : 'border-line text-slate-400'}`}
        >
          <span>{t('settings.historyHint')}</span>
          <span className={`rounded px-2 py-0.5 text-[9px] ${cfg.allHistory ? 'bg-blue text-ink' : 'bg-slate-700 text-slate-300'}`}>
            {cfg.allHistory ? t('common.on') : t('common.off')}
          </span>
        </button>
      </Group>
    </SettingsDrawer>
  );
}
````

## web/src/components/MobileToolbar.tsx
````tsx
'use client';

type Translator = (key: string) => string;

interface Props {
  mode: string;
  frame: string;
  template: string;
  lang: 'ar' | 'en';
  onMode: (mode: string) => void;
  onFrame: (frame: string) => void;
  onTemplate: (template: string) => void;
  onToggleLang: () => void;
  onOpenSettings: (kind: 'gpl' | 'smc' | 'gann') => void;
  onOpenGann: (section: 'pivot' | 'sq9' | 'fan') => void;
  pivotPicker: boolean;
  onTogglePivotPicker: () => void;
  t: Translator;
}

const FRAMES = ['1m', '5m', '15m', '30m', '1h', '4h', '1D', '1W'];
const MODES = [
  { id: 'ghannamo', icon: '🧠' },
  { id: 'tv-widget', icon: '📈' },
  { id: 'tv-pro', icon: '🔒' },
];
const TEMPLATES = ['conj-fwd', 'square-fwd', 'square-rev', 'trine-fwd', 'trine-rev', 'r-lines', 'full-map'];

export default function MobileToolbar({
  mode, frame, template, lang, onMode, onFrame, onTemplate, onToggleLang,
  onOpenSettings, onOpenGann, pivotPicker, onTogglePivotPicker, t,
}: Props) {
  return (
    <div className="no-scrollbar flex h-11 items-center gap-1 overflow-x-auto whitespace-nowrap border-b border-line bg-panel px-2 md:hidden" dir="ltr">
      <div className="mr-1 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-gold to-amber-500 text-xs font-black text-ink" translate="no">G</div>
      <Divider />
      {MODES.map((m) => (
        <ToolPill key={m.id} active={mode === m.id} onClick={() => onMode(m.id)} title={m.id}>
          <span translate="no">{m.icon}</span>
        </ToolPill>
      ))}
      <Divider />
      {FRAMES.map((f) => (
        <ToolPill key={f} active={frame === f} onClick={() => onFrame(f)} title={f}>
          <span translate="no">{f}</span>
        </ToolPill>
      ))}
      <Divider />
      {TEMPLATES.map((id) => (
        <ToolPill key={id} active={template === id} onClick={() => onTemplate(id)} title={id}>
          <span className="text-[9px]" translate="no">{id.replace('-', ' ')}</span>
        </ToolPill>
      ))}
      <Divider />
      <ToolPill active={false} onClick={onToggleLang} title="language">
        <span translate="no">{lang === 'ar' ? 'EN' : 'AR'}</span>
      </ToolPill>
      <Divider />
      <Gear label={t('settings.gpl')} onClick={() => onOpenSettings('gpl')}>G</Gear>
      <Gear label={t('settings.smc')} onClick={() => onOpenSettings('smc')}>S</Gear>
      <Gear label={t('settings.sq9')} onClick={() => onOpenGann('sq9')}>SQ9</Gear>
      <Gear label={t('settings.angles')} onClick={() => onOpenGann('fan')}>FAN</Gear>
      <ToolPill active={pivotPicker} onClick={onTogglePivotPicker} title={t('settings.pickPivot')}>
        <span translate="no">🎯</span>
      </ToolPill>
    </div>
  );
}

const Divider = () => <span className="mx-0.5 h-5 w-px shrink-0 bg-line" />;

function ToolPill({ active, onClick, children, title }: { active: boolean; onClick: () => void; children: React.ReactNode; title: string }) {
  return (
    <button
      onClick={onClick}
      title={title}
      aria-pressed={active}
      className={`shrink-0 rounded-md border px-2 py-1 text-[10px] transition ${active ? 'border-gold bg-gold/15 font-bold text-gold' : 'border-line text-slate-400'}`}
    >{children}</button>
  );
}

function Gear({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      className="shrink-0 rounded-md border border-line px-2 py-1 text-[10px] text-slate-300"
    >
      ⚙<span className="mr-0.5 text-[9px]" translate="no">{children}</span>
    </button>
  );
}
````

## web/src/components/SettingsDrawer.tsx
````tsx
'use client';

type Translator = (key: string) => string;

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  t: Translator;
  children: React.ReactNode;
}

export default function SettingsDrawer({ open, onClose, title, subtitle, t, children }: Props) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={title}>
      <button className="absolute inset-0 bg-black/70 backdrop-blur-sm" aria-label={t('common.close')} onClick={onClose} />
      <aside className="relative z-10 h-full w-full max-w-[460px] overflow-y-auto border-l border-line bg-panel text-slate-100 shadow-2xl">
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-panel/95 px-4 py-3 backdrop-blur">
          <div>
            <h2 className="text-sm font-bold text-gold">{title}</h2>
            {subtitle && <p className="text-[10px] text-slate-500">{subtitle}</p>}
          </div>
          <button onClick={onClose} className="rounded-lg border border-line px-3 py-1 text-xs text-slate-300 hover:border-gold">{t('common.close')} ✕</button>
        </header>
        <section className="space-y-4 p-4">{children}</section>
      </aside>
    </div>
  );
}

export function Group({ title, children, dataKey }: { title: string; children: React.ReactNode; dataKey?: string }) {
  return (
    <div className="rounded-xl border border-line bg-card/60 p-3" data-group={dataKey}>
      <h3 className="mb-2 text-[11px] font-bold text-slate-300">{title}</h3>
      {children}
    </div>
  );
}

export function Pill({ active, onClick, children, title }: { active: boolean; onClick: () => void; children: React.ReactNode; title?: string }) {
  return (
    <button
      onClick={onClick}
      title={title}
      aria-pressed={active}
      className={`rounded-full border px-3 py-1.5 text-[10px] transition ${active ? 'border-gold bg-gold/15 font-bold text-gold' : 'border-line text-slate-400 hover:border-slate-500'}`}
    >
      {children}
    </button>
  );
}
````

## web/src/components/SmcSettingsDrawer.tsx
````tsx
'use client';

import type { SmcConfig } from '@/lib/smc';
import SettingsDrawer, { Group, Pill } from './SettingsDrawer';

type Translator = (key: string) => string;

interface Props {
  open: boolean;
  onClose: () => void;
  cfg: SmcConfig;
  onChange: (next: SmcConfig) => void;
  t: Translator;
}

const COLORS: { key: keyof SmcConfig['colors']; label: string }[] = [
  { key: 'bull', label: 'color.bull' },
  { key: 'bear', label: 'color.bear' },
  { key: 'supply', label: 'color.supply' },
  { key: 'demand', label: 'color.demand' },
  { key: 'fvg', label: 'color.fvg' },
  { key: 'equal', label: 'color.equal' },
];

export default function SmcSettingsDrawer({ open, onClose, cfg, onChange, t }: Props) {
  const patch = (p: Partial<SmcConfig>) => onChange({ ...cfg, ...p });
  const patchColor = (key: keyof SmcConfig['colors'], value: string) => onChange({ ...cfg, colors: { ...cfg.colors, [key]: value } });

  return (
    <SettingsDrawer open={open} onClose={onClose} title={t('settings.smc')} subtitle={t('settings.title')} t={t}>
      <Group title={t('settings.swing')}>
        <div className="flex items-center gap-3" dir="ltr">
          <input
            aria-label={t('settings.swing')}
            type="range"
            min="3"
            max="20"
            value={cfg.swingLength}
            onChange={(e) => patch({ swingLength: Number(e.target.value) })}
            className="w-full accent-gold"
          />
          <input
            aria-label={t('settings.swing')}
            type="number"
            min="3"
            max="20"
            value={cfg.swingLength}
            onChange={(e) => patch({ swingLength: Math.max(3, Math.min(20, Number(e.target.value) || 5)) })}
            className="w-14 rounded-lg border border-line bg-card px-2 py-1 text-center text-[11px] text-slate-100"
          />
        </div>
      </Group>

      <Group title={t('pill.orderBlocks')}>
        <Toggle label={t('settings.showMitigated')} value={cfg.showMitigatedObs} onChange={(v) => patch({ showMitigatedObs: v })} t={t} />
        <div className="mt-3 text-[10px] text-slate-400">{t('settings.maxObs')}</div>
        <div className="mt-2 flex flex-wrap gap-2" dir="ltr">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
            <Pill key={n} active={cfg.maxActiveObs === n} onClick={() => patch({ maxActiveObs: n })}>{n}</Pill>
          ))}
        </div>
        <div className="mt-3 text-[10px] text-slate-400">{t('settings.mitigation')}</div>
        <div className="mt-2 flex gap-2">
          <Pill active={cfg.obMitigation === 'wick'} onClick={() => patch({ obMitigation: 'wick' })}>{t('dir.wick')}</Pill>
          <Pill active={cfg.obMitigation === 'close'} onClick={() => patch({ obMitigation: 'close' })}>{t('dir.close')}</Pill>
        </div>
      </Group>

      <Group title={t('pill.fvg')}>
        <Toggle label={t('settings.hideFilled')} value={cfg.hideFilledFvg} onChange={(v) => patch({ hideFilledFvg: v })} t={t} />
        <label className="mt-3 block text-[10px] text-slate-400">
          {t('settings.minGap')}
          <input
            aria-label={t('settings.minGap')}
            type="number"
            min="0"
            max="10"
            step="0.01"
            value={cfg.minGapPct}
            onChange={(e) => patch({ minGapPct: Math.max(0, Number(e.target.value) || 0) })}
            className="mt-1 w-full rounded-lg border border-line bg-card px-3 py-2 text-[11px] text-slate-100"
            dir="ltr"
          />
        </label>
      </Group>

      <Group title={t('pill.equal')}>
        <label className="block text-[10px] text-slate-400">
          {t('settings.tolerance')}
          <input
            aria-label={t('settings.tolerance')}
            type="range"
            min="0.05"
            max="0.5"
            step="0.05"
            value={cfg.eqTolerancePct}
            onChange={(e) => patch({ eqTolerancePct: Number(e.target.value) })}
            className="mt-1 w-full accent-gold"
          />
          <span className="mt-1 block text-left text-[10px] text-gold" dir="ltr">{cfg.eqTolerancePct.toFixed(2)}%</span>
        </label>
      </Group>

      <Group title={t('settings.colors')}>
        <div className="grid grid-cols-2 gap-2">
          {COLORS.map((c) => (
            <label key={c.key} className="flex items-center gap-2 rounded-lg border border-line bg-card px-2 py-1.5 text-[10px] text-slate-300">
              <input
                aria-label={t(c.label)}
                type="color"
                value={cfg.colors[c.key]}
                onChange={(e) => patchColor(c.key, e.target.value)}
                className="h-6 w-6 cursor-pointer border-0 bg-transparent p-0"
              />
              {t(c.label)}
            </label>
          ))}
        </div>
      </Group>
    </SettingsDrawer>
  );
}

function Toggle({ label, value, onChange, t }: { label: string; value: boolean; onChange: (v: boolean) => void; t: Translator }) {
  return (
    <button
      onClick={() => onChange(!value)}
      aria-pressed={value}
      className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-[11px] ${value ? 'border-blue bg-blue/10 text-blue' : 'border-line text-slate-400'}`}
    >
      <span>{label}</span>
      <span className={`rounded px-2 py-0.5 text-[9px] ${value ? 'bg-blue text-ink' : 'bg-slate-700 text-slate-300'}`}>
        {value ? t('common.on') : t('common.off')}
      </span>
    </button>
  );
}
````

## web/src/components/StrategyPills.tsx
````tsx
'use client';

export interface StrategyLayers {
  gpl: boolean;
  structure: boolean;
  orderBlocks: boolean;
  fvg: boolean;
  equal: boolean;
  strength: boolean;
}

export type StrategyKind = 'gpl' | 'smc' | 'gann';

interface Props {
  layers: StrategyLayers;
  onToggle: (layer: keyof StrategyLayers) => void;
  onOpenSettings: (kind: StrategyKind) => void;
  t: (key: string) => string;
}

const PILLS: { layer: keyof StrategyLayers; label: string; kind: StrategyKind }[] = [
  { layer: 'gpl', label: 'pill.gpl', kind: 'gpl' },
  { layer: 'structure', label: 'pill.structure', kind: 'smc' },
  { layer: 'orderBlocks', label: 'pill.orderBlocks', kind: 'smc' },
  { layer: 'fvg', label: 'pill.fvg', kind: 'smc' },
  { layer: 'equal', label: 'pill.equal', kind: 'smc' },
  { layer: 'strength', label: 'pill.strength', kind: 'smc' },
];

export default function StrategyPills({ layers, onToggle, onOpenSettings, t }: Props) {
  return (
    <div className="no-scrollbar flex max-w-full items-center gap-1 overflow-x-auto whitespace-nowrap" dir="rtl">
      {PILLS.map((pill) => {
        const active = layers[pill.layer];
        return (
          <div key={pill.layer} className={`flex shrink-0 items-center rounded-md border text-[9px] ${active ? 'border-gold/60 bg-panel/90 text-gold' : 'border-line bg-panel/70 text-slate-500'}`}>
            <button
              onClick={() => onToggle(pill.layer)}
              aria-pressed={active}
              className="px-1.5 py-1"
            >{t(pill.label)}</button>
            <button
              onClick={() => onOpenSettings(pill.kind)}
              aria-label={`${t('settings.title')} · ${t(pill.label)}`}
              title={`${t('settings.title')} · ${t(pill.label)}`}
              className="border-l border-line px-1 py-1 text-[10px] text-slate-400"
            >⚙</button>
            <button
              onClick={() => active && onToggle(pill.layer)}
              aria-label={`${t('common.close')} · ${t(pill.label)}`}
              className="px-1 py-1 text-[10px] text-slate-500"
            >×</button>
          </div>
        );
      })}
    </div>
  );
}
````

## web/src/i18n/ar.json
````json
{
  "app.title": "AZ استراتيجي",
  "app.subtitle": "تحليل جان وفلكي",
  "nav.chart": "الشارت",
  "nav.strategies": "الاستراتيجيات",
  "nav.watchlists": "القائمة",
  "nav.analysis": "التحليل",
  "chart.live": "لايف",
  "chart.loading": "جاري تحميل الشموع…",
  "chart.future": "المستقبل",
  "chart.noData": "لا توجد بيانات",
  "settings.title": "إعدادات خطوط الكواكب",
  "settings.gpl": "خطوط الكواكب",
  "settings.smc": "هيكل السوق",
  "settings.gann": "مربع التسعة ومروحة جان",
  "settings.planets": "الكواكب",
  "settings.aspects": "الأسبكتات",
  "settings.coordinate": "نظام الإحداثيات",
  "settings.direction": "الاتجاه",
  "settings.cycles": "الدورات الظاهرة",
  "settings.lineStyle": "نمط الخط",
  "settings.thickness": "السماكة",
  "settings.history": "عمق التاريخ",
  "settings.historyHint": "ارسم على كل التاريخ المحمّل",
  "settings.conjOnly": "الاقترانات",
  "settings.selectAll": "الكل",
  "settings.clear": "مسح",
  "settings.unit": "وحدة السعر ($/°)",
  "settings.customUnit": "قيمة مخصصة",
  "settings.swing": "طول التأرجح",
  "settings.mitigation": "طريقة التعويض",
  "settings.showMitigated": "عرض المناطق المعوّضة",
  "settings.maxObs": "أقصى عدد مناطق طلب وعرض",
  "settings.hideFilled": "إخفاء الفجوات الممتلئة",
  "settings.minGap": "أقل فجوة (%)",
  "settings.tolerance": "تسامح المستويات المتساوية (%)",
  "settings.colors": "الألوان",
  "settings.pivot": "نقطة الارتكاز",
  "settings.pivotHigh": "أعلى قمة تلقائيًا",
  "settings.pivotLow": "أدنى قاع تلقائيًا",
  "settings.pivotManual": "تحديد يدوي",
  "settings.angles": "زوايا مروحة جان",
  "settings.sq9": "مربع التسعة",
  "settings.showSq9": "إظهار مربع التسعة",
  "settings.both": "الاثنان",
  "settings.supportOnly": "الدعم فقط",
  "settings.resistanceOnly": "المقاومة فقط",
  "settings.upFromLow": "صاعد من القاع",
  "settings.downFromHigh": "هابط من القمة",
  "settings.autoAtr": "تلقائي ATR",
  "settings.customScale": "قيمة مخصصة",
  "settings.pickPivot": "اختيار نقطة الارتكاز",
  "coord.geocentric": "مركزية الأرض",
  "coord.heliocentric": "مركزية الشمس",
  "dir.forward": "أمامي",
  "dir.mirror": "مرآة",
  "dir.average": "متوسط",
  "dir.wick": "الفتيل",
  "dir.close": "الإغلاق",
  "line.solid": "صلب",
  "line.dashed": "متقطع",
  "line.dotted": "نقطي",
  "aspect.Conjunction": "اقتران",
  "aspect.Sextile": "تسديس",
  "aspect.Square": "تربيع",
  "aspect.Trine": "تثليث",
  "aspect.Opposition": "تقابل",
  "aspect.Conj": "اقتران",
  "aspect.Sex": "تسديس",
  "aspect.Sq": "تربيع",
  "aspect.Tri": "تثليث",
  "aspect.Opp": "تقابل",
  "planet.Sun": "الشمس",
  "planet.Earth": "الأرض",
  "planet.Mercury": "عطارد",
  "planet.Venus": "الزهرة",
  "planet.Mars": "المريخ",
  "planet.Jupiter": "المشتري",
  "planet.Saturn": "زحل",
  "planet.Uranus": "أورانوس",
  "planet.Neptune": "نبتون",
  "planet.Pluto": "بلوتو",
  "planet.Moon": "القمر",
  "gann": "جان",
  "chartLabel": "الشارت",
  "value.price": "السعر",
  "value.angle": "الزاوية",
  "value.cycles": "دورات",
  "pill.gpl": "خطوط الكواكب",
  "pill.structure": "كسر الهيكل",
  "pill.orderBlocks": "مناطق العرض والطلب",
  "pill.fvg": "فجوات القيمة العادلة",
  "pill.equal": "المستويات المتساوية",
  "pill.strength": "القوي والضعيف",
  "analysis.title": "تحليل النموذج",
  "analysis.empty": "—",
  "ai.draw": "رسم ذكي",
  "common.close": "إغلاق",
  "common.apply": "تطبيق",
  "common.reset": "استعادة",
  "common.on": "مفعّل",
  "common.off": "متوقف",
  "common.auto": "تلقائي",
  "lang.ar": "عربي",
  "lang.en": "EN",
  "mode.ghannamo": "AZ",
  "mode.widget": "تريدفيو",
  "mode.pro": "برو",
  "mode.openTv": "افتح في TradingView",
  "color.bull": "الصاعد",
  "color.bear": "الهابط",
  "color.supply": "العرض",
  "color.demand": "الطلب",
  "color.fvg": "الفجوة",
  "color.equal": "المتساوي"
}
````

## web/src/i18n/en.json
````json
{
  "app.title": "AZ Strategy",
  "app.subtitle": "Gann & Planetary Analysis",
  "nav.chart": "Chart",
  "nav.strategies": "Strategies",
  "nav.watchlists": "Watchlists",
  "nav.analysis": "Analysis",
  "chart.live": "Live",
  "chart.loading": "Loading candles…",
  "chart.future": "Future",
  "chart.noData": "No data",
  "settings.title": "Planetary Lines Settings",
  "settings.gpl": "Planetary Lines",
  "settings.smc": "Market Structure",
  "settings.gann": "Square of 9 & Gann Fan",
  "settings.planets": "Planets",
  "settings.aspects": "Aspects",
  "settings.coordinate": "Coordinate System",
  "settings.direction": "Direction",
  "settings.cycles": "Visible Cycles",
  "settings.lineStyle": "Line Style",
  "settings.thickness": "Thickness",
  "settings.history": "History Depth",
  "settings.historyHint": "Draw across all loaded history",
  "settings.conjOnly": "Conjunctions",
  "settings.selectAll": "All",
  "settings.clear": "Clear",
  "settings.unit": "Price Unit ($/°)",
  "settings.customUnit": "Custom value",
  "settings.swing": "Swing Length",
  "settings.mitigation": "Mitigation Method",
  "settings.showMitigated": "Show Mitigated OBs",
  "settings.maxObs": "Max Active OBs",
  "settings.hideFilled": "Hide Filled FVGs",
  "settings.minGap": "Minimum Gap (%)",
  "settings.tolerance": "EQH / EQL Tolerance (%)",
  "settings.colors": "Colors",
  "settings.pivot": "Pivot Anchor",
  "settings.pivotHigh": "Auto Highest High",
  "settings.pivotLow": "Auto Lowest Low",
  "settings.pivotManual": "Manual",
  "settings.angles": "Gann Fan Angles",
  "settings.sq9": "Square of 9",
  "settings.showSq9": "Show Square of 9",
  "coord.geocentric": "Geocentric",
  "coord.heliocentric": "Heliocentric",
  "dir.forward": "Forward",
  "dir.mirror": "Mirror",
  "dir.average": "Average",
  "dir.wick": "Wick",
  "dir.close": "Close",
  "line.solid": "Solid",
  "line.dashed": "Dashed",
  "line.dotted": "Dotted",
  "aspect.Conjunction": "Conjunction",
  "aspect.Sextile": "Sextile",
  "aspect.Square": "Square",
  "aspect.Trine": "Trine",
  "aspect.Opposition": "Opposition",
  "aspect.Conj": "Conj",
  "aspect.Sex": "Sex",
  "aspect.Sq": "Sq",
  "aspect.Tri": "Tri",
  "aspect.Opp": "Opp",
  "planet.Sun": "Sun",
  "planet.Earth": "Earth",
  "planet.Mercury": "Mercury",
  "planet.Venus": "Venus",
  "planet.Mars": "Mars",
  "planet.Jupiter": "Jupiter",
  "planet.Saturn": "Saturn",
  "planet.Uranus": "Uranus",
  "planet.Neptune": "Neptune",
  "planet.Pluto": "Pluto",
  "planet.Moon": "Moon",
  "gann": "Gann",
  "chartLabel": "Chart",
  "value.price": "Price",
  "value.angle": "Angle",
  "value.cycles": "Cycles",
  "pill.gpl": "GPL Lines",
  "pill.structure": "BOS / CHoCH",
  "pill.orderBlocks": "Order Blocks",
  "pill.fvg": "Fair Value Gaps",
  "pill.equal": "Equal Levels",
  "pill.strength": "Strong / Weak",
  "analysis.title": "Model Analysis",
  "analysis.empty": "—",
  "ai.draw": "AI Draw",
  "common.close": "Close",
  "common.apply": "Apply",
  "common.reset": "Reset",
  "common.on": "ON",
  "common.off": "OFF",
  "common.auto": "Auto",
  "lang.ar": "عربي",
  "lang.en": "EN",
  "mode.ghannamo": "AZ",
  "mode.widget": "TradingView",
  "mode.pro": "Pro",
  "mode.openTv": "Open in TradingView",
  "color.bull": "Bullish",
  "color.bear": "Bearish",
  "color.supply": "Supply",
  "color.demand": "Demand",
  "color.fvg": "Gap",
  "color.equal": "Equal"
}
````

## web/src/lib/badges.ts
````ts
export interface BadgeItem {
  id: string;
  text: string;
  color: string;
  y: number;
  priority: number;
}

export interface BadgeOptions {
  width: number;
  height: number;
  axisWidth: number;
  font?: string;
  rowHeight?: number;
  minGapPx?: number;
  maxVisible?: number;
}

export interface PlacedBadge extends BadgeItem { drawnY: number }

/**
 * Places compact badges inside the chart area with a strict 18px vertical bounding box.
 * Higher priority labels win; colliding lower priority labels are shifted or hidden.
 */
export function placeBadges(ctx: CanvasRenderingContext2D, items: BadgeItem[], opts: BadgeOptions): PlacedBadge[] {
  const rowHeight = opts.rowHeight ?? opts.minGapPx ?? 18;
  const font = opts.font ?? '11px Tahoma, Arial';
  const maxVisible = opts.maxVisible ?? Math.max(1, Math.floor((opts.height - 20) / rowHeight));
  ctx.save();
  ctx.font = font;
  const occupied = new Set<number>();
  const placed: PlacedBadge[] = [];

  const sorted = [...items].sort((a, b) => b.priority - a.priority || a.y - b.y);
  for (const item of sorted) {
    if (placed.length >= maxVisible) break;
    if (!Number.isFinite(item.y)) continue;
    const y = Math.max(rowHeight, Math.min(opts.height - rowHeight, item.y));
    const preferred = Math.round(y / rowHeight);
    let slot: number | null = null;
    for (let offset = 0; offset < 14; offset++) {
      for (const delta of offset === 0 ? [0] : [-offset, offset]) {
        const candidate = preferred + delta;
        if (candidate < 1 || candidate > Math.floor(opts.height / rowHeight) - 1) continue;
        if (!occupied.has(candidate)) { slot = candidate; break; }
      }
      if (slot != null) break;
    }
    if (slot == null) continue;
    occupied.add(slot);
    const drawnY = slot * rowHeight;
    const textWidth = ctx.measureText(item.text).width;
    const pillW = Math.ceil(textWidth) + 18;
    const pillH = 16;
    const x = Math.max(4, opts.width - opts.axisWidth - 10 - pillW);
    const top = drawnY - pillH / 2;

    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') ctx.roundRect(x, top, pillW, pillH, 5);
    else ctx.rect(x, top, pillW, pillH);
    ctx.fillStyle = 'rgba(9,13,28,.92)';
    ctx.fill();
    ctx.strokeStyle = item.color;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = item.color;
    ctx.fillRect(x + 3, top + 3, 3, pillH - 6);
    ctx.fillStyle = '#e8ecff';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(item.text, x + 10, drawnY + 0.5);
    placed.push({ ...item, drawnY });
  }
  ctx.restore();
  return placed;
}
````

## web/src/lib/data.ts
````ts
import type { Bar } from './gann';

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '/app-next';

export interface MarketMeta {
  symbol: string;
  label: string;
  code: string;
  last: number;
  unit: number;
  count: number;
  from: string;
  to: string;
  source: string;
}

export type MetaMap = Record<string, MarketMeta>;
export type DailyMap = Record<string, Bar[]>;

async function json<T>(url: string): Promise<T> {
  const res = await fetch(url, { cache: 'force-cache' });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json() as Promise<T>;
}

export const loadMeta = () => json<MetaMap>(`${BASE}/data/meta.json`);
export const loadDaily = () => json<DailyMap>(`${BASE}/data/binance.json`);
export const loadPlanets = () => json<import('./gann').Ephemeris>(`${BASE}/data/planets.json`);

export function weekly(daily: Bar[]): Bar[] {
  const out: Bar[] = [];
  let current: Bar | null = null;
  for (const b of daily) {
    const d = new Date(b.ts * 1000);
    const day = d.getUTCDay();
    const monday = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
    monday.setUTCDate(monday.getUTCDate() - ((day + 6) % 7));
    const key = monday.toISOString().slice(0, 10);
    if (!current || current.t !== key) {
      current = { t: key, ts: Math.floor(monday.getTime() / 1000), o: b.o, h: b.h, l: b.l, c: b.c, v: b.v };
      out.push(current);
    } else {
      current.h = Math.max(current.h, b.h);
      current.l = Math.min(current.l, b.l);
      current.c = b.c;
      current.v += b.v;
    }
  }
  return out;
}

export async function loadBars(symbol: string, frame: string, daily: DailyMap): Promise<{ bars: Bar[]; source: string }> {
  const list = daily[symbol] || [];
  if (frame === '1D') return { bars: list, source: 'Binance · يومي' };
  if (frame === '1W') return { bars: weekly(list), source: 'Binance · أسبوعي' };
  try {
    const j = await json<{ bars: Bar[] }>(`${BASE}/data/tf/${symbol}/${frame}.json`);
    if (!j.bars?.length) throw new Error('empty');
    return { bars: j.bars, source: `Binance · ${frame}` };
  } catch {
    return { bars: list, source: 'Binance · يومي (بديل)' };
  }
}
````

## web/src/lib/gann.ts
````ts
export type PlanetName =
  | 'Sun' | 'Earth' | 'Mercury' | 'Venus' | 'Mars' | 'Jupiter'
  | 'Saturn' | 'Uranus' | 'Neptune' | 'Pluto' | 'Moon';

export type AspectName = 'Conjunction' | 'Sextile' | 'Square' | 'Trine' | 'Opposition';
export type CoordSystem = 'geo' | 'helio';
export type Direction = 'forward' | 'mirror' | 'average';
export type LineStyle = 'solid' | 'dashed' | 'dotted';
export type UnitPreset = '0.1' | '1' | '10' | '100' | '1000' | 'auto' | 'custom';

export interface Bar { t: string; ts: number; o: number; h: number; l: number; c: number; v: number }
export interface PlanetValue { name: PlanetName; longitude: number }
export interface AspectLine {
  id: string;
  name: string;
  price: number;
  color: string;
  planet: PlanetName;
  aspect: AspectName;
  angle: number;
  cycles: number;
  raw: number;
  priority: number;
}

export const PLANETS: PlanetName[] = [
  'Sun', 'Earth', 'Mercury', 'Venus', 'Mars', 'Jupiter',
  'Saturn', 'Uranus', 'Neptune', 'Pluto', 'Moon',
];

export const COLORS: Record<PlanetName, string> = {
  Sun: '#ffd166', Earth: '#34d399', Mercury: '#cbd5e1', Venus: '#a78bfa',
  Mars: '#ef5350', Jupiter: '#f59e0b', Saturn: '#38bdf8', Uranus: '#67e8f9',
  Neptune: '#818cf8', Pluto: '#fb7185', Moon: '#e2e8f0',
};

export const ASPECTS: { name: AspectName; short: string; deg: number; color: string; glyph: string }[] = [
  { name: 'Conjunction', short: 'Conj', deg: 0, color: '#f0b930', glyph: '☌' },
  { name: 'Sextile', short: 'Sex', deg: 60, color: '#6ea8fe', glyph: '⚹' },
  { name: 'Square', short: 'Sq', deg: 90, color: '#f87171', glyph: '□' },
  { name: 'Trine', short: 'Tri', deg: 120, color: '#34d399', glyph: '△' },
  { name: 'Opposition', short: 'Opp', deg: 180, color: '#a78bfa', glyph: '☍' },
];

export const TEMPLATES = [
  { id: 'conj-fwd', label: 'Conj Fwd', aspects: ['Conjunction'], direction: 'forward' },
  { id: 'square-fwd', label: 'Square Fwd', aspects: ['Square'], direction: 'forward' },
  { id: 'square-rev', label: 'Square Rev', aspects: ['Square'], direction: 'mirror' },
  { id: 'trine-fwd', label: 'Trine Fwd', aspects: ['Trine'], direction: 'forward' },
  { id: 'trine-rev', label: 'Trine Rev', aspects: ['Trine'], direction: 'mirror' },
  { id: 'r-lines', label: 'R: Lines', aspects: ['Conjunction', 'Square', 'Trine'], direction: 'forward' },
  { id: 'full-map', label: 'Full Map', aspects: ASPECTS.map((a) => a.name), direction: 'forward' },
] as const;

export function effectiveAspects(cfg: GplConfig): AspectName[] {
  if (cfg.template === 'conj-only') return ['Conjunction'];
  if (cfg.template === 'clear') return [];
  if (cfg.template === 'full-map' || cfg.template === 'select-all' || cfg.template === 'custom') return cfg.aspects;
  const found = TEMPLATES.find((x) => x.id === cfg.template);
  return found ? [...found.aspects] as AspectName[] : cfg.aspects;
}

export const norm360 = (v: number) => ((v % 360) + 360) % 360;
export const norm180 = (v: number) => { let d = v; while (d > 180) d -= 360; while (d < -180) d += 360; return d; };

export const cycleSpan = (unit: number) => 360 * unit;
export const activeCycle = (price: number, unit: number) => {
  const span = cycleSpan(unit);
  return span > 0 ? Math.floor(price / span) : 0;
};
export const anchorPrice = (longitude: number, unit: number, cycle: number) =>
  norm360(longitude) * unit + cycle * cycleSpan(unit);
export function autoUnitForPrice(price: number): number {
  if (price >= 10000) return 100;
  if (price >= 1000) return 10;
  if (price >= 100) return 1;
  if (price >= 10) return 0.1;
  return 0.01;
}

export function circularAverage(a: number, b: number) {
  const rad = (Math.PI / 180);
  const x = Math.cos(a * rad) + Math.cos(b * rad);
  const y = Math.sin(a * rad) + Math.sin(b * rad);
  return norm360(Math.atan2(y, x) / rad);
}

export type Ephemeris = Record<string, { geo: Record<string, number>; helio: Record<string, number> }>;

function dateOnly(t: string) { return String(t).slice(0, 10); }
function addDays(date: string, days: number) {
  return new Date(Date.parse(date + 'T00:00:00Z') + days * 86400000).toISOString().slice(0, 10);
}

export function longitudeAt(
  ephemeris: Ephemeris,
  time: string,
  planet: PlanetName,
  coord: CoordSystem,
  direction: Direction,
): number | null {
  const day = dateOnly(time);
  const rec = ephemeris[day];
  if (!rec) return null;
  const geo = rec.geo?.[planet];
  const helio = rec.helio?.[planet];
  if (coord === 'geo' && geo == null) return null;
  if (coord === 'helio' && helio == null) return null;
  if (direction === 'average') {
    if (geo == null || helio == null) return coord === 'geo' ? geo : helio;
    return circularAverage(geo, helio);
  }
  const base = coord === 'geo' ? geo : helio;
  return direction === 'mirror' ? norm360(-base) : base;
}

export function planetValues(
  ephemeris: Ephemeris,
  time: string,
  planets: PlanetName[],
  coord: CoordSystem,
  direction: Direction,
): PlanetValue[] {
  const out: PlanetValue[] = [];
  for (const name of planets) {
    const longitude = longitudeAt(ephemeris, time, name, coord, direction);
    if (longitude != null) out.push({ name, longitude });
  }
  return out;
}

export interface GplConfig {
  planets: PlanetName[];
  aspects: AspectName[];
  coord: CoordSystem;
  direction: Direction;
  visibleCycles: number;
  lineStyle: LineStyle;
  thickness: number;
  projectionYears: number;
  template: string;
  showPlanetLines: boolean;
  allHistory: boolean;
  unitPreset: UnitPreset;
  customUnit: number;
}

export const DEFAULT_GPL: GplConfig = {
  planets: ['Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'],
  aspects: ['Conjunction'],
  coord: 'geo',
  direction: 'forward',
  visibleCycles: 1,
  lineStyle: 'dashed',
  thickness: 2,
  projectionYears: 1,
  template: 'conj-fwd',
  showPlanetLines: true,
  allHistory: false,
  unitPreset: 'auto',
  customUnit: 100,
};

export function effectiveUnit(cfg: GplConfig, metaUnit: number, livePrice?: number) {
  if (cfg.unitPreset === 'auto') return livePrice != null ? autoUnitForPrice(livePrice) : metaUnit || 10;
  if (cfg.unitPreset === 'custom') return cfg.customUnit > 0 ? cfg.customUnit : metaUnit || 10;
  const value = Number(cfg.unitPreset);
  return Number.isFinite(value) && value > 0 ? value : metaUnit || 10;
}

export function buildAspectLines(opts: {
  ephemeris: Ephemeris;
  time: string;
  unit: number;
  cfg: GplConfig;
  price: number;
}): AspectLine[] {
  const { ephemeris, time, unit, cfg, price } = opts;
  const values = planetValues(ephemeris, time, cfg.planets, cfg.coord, cfg.direction);
  const aspects = effectiveAspects(cfg);
  const span = cycleSpan(unit);
  const active = activeCycle(price, unit);
  const k = Math.max(0, Math.floor(cfg.visibleCycles));
  const out: AspectLine[] = [];
  for (const v of values) {
    for (const aspect of ASPECTS) {
      if (!aspects.includes(aspect.name)) continue;
      const raw = v.longitude + aspect.deg;
      const point = norm360(raw);
      for (let cycle = active - k; cycle <= active + k; cycle++) {
        if (cycle < 0) continue;
        const linePrice = anchorPrice(point, unit, cycle);
        if (linePrice <= 0 || Math.abs(linePrice - price) > span * (k + 0.5)) continue;
        out.push({
          id: `${v.name}-${aspect.name}-c${cycle}`,
          name: k > 0 ? `${v.name} ${aspect.short} C${cycle}` : `${v.name} ${aspect.short}`,
          price: linePrice,
          color: aspect.color,
          planet: v.name,
          aspect: aspect.name,
          angle: aspect.deg,
          cycles: cycle,
          raw,
          priority: aspect.name === 'Conjunction' ? 6 : aspect.name === 'Square' ? 5 : 4,
        });
      }
    }
  }
  return out.sort((a, b) => b.priority - a.priority || a.price - b.price);
}

export function planetLinePrice(ephemeris: Ephemeris, time: string, planet: PlanetName, cfg: GplConfig, unit: number) {
  const lon = longitudeAt(ephemeris, time, planet, cfg.coord, cfg.direction);
  return lon == null ? null : lon * unit;
}
````

## web/src/lib/gannTools.ts
````ts
import type { Bar } from './gann';
import {
  calculateAutoFanScale,
  calculateGannFan,
  calculateSquareOf9,
  GANN_FAN_ANGLES,
  SQ9_STEPS,
} from '@/utils/gannGeometry';

export type PivotMode = 'auto-high' | 'auto-low' | 'manual';
export type Sq9Direction = 'both' | 'support' | 'resistance';
export type FanDirection = 'auto' | 'up' | 'down';
export type FanScaleMode = 'auto' | 'custom';

export interface ManualPivot { index: number; time: string; ts: number; price: number }

export interface GannConfig {
  pivotMode: PivotMode;
  manualPivot: ManualPivot | null;
  angles: string[];
  sq9Cycles: number;
  sq9Step: number;
  sq9Direction: Sq9Direction;
  fanDirection: FanDirection;
  fanScaleMode: FanScaleMode;
  fanCustomScale: number;
  showSq9: boolean;
}

export const DEFAULT_GANN: GannConfig = {
  pivotMode: 'auto-high',
  manualPivot: null,
  angles: GANN_FAN_ANGLES.map((a) => a.ratio),
  sq9Cycles: 2,
  sq9Step: 45,
  sq9Direction: 'both',
  fanDirection: 'auto',
  fanScaleMode: 'auto',
  fanCustomScale: 1,
  showSq9: false,
};

export const GANN_ANGLES = GANN_FAN_ANGLES.map((a) => a.ratio);
export { GANN_FAN_ANGLES, SQ9_STEPS };
export const SQ9_LEVELS = SQ9_STEPS;

export interface ResolvedPivot extends ManualPivot {}

export function resolvePivot(
  bars: Bar[],
  cfg: GannConfig,
  range?: { from: number; to: number } | null
): ResolvedPivot | null {
  if (!bars.length) return null;
  if (cfg.pivotMode === 'manual' && cfg.manualPivot) return cfg.manualPivot;

  const from = Math.max(0, Math.min(bars.length - 1, Math.floor(range?.from ?? 0)));
  const to = Math.max(from, Math.min(bars.length - 1, Math.ceil(range?.to ?? bars.length - 1)));
  let best = from;
  for (let i = from + 1; i <= to; i++) {
    const better = cfg.pivotMode === 'auto-low'
      ? bars[i].l < bars[best].l
      : bars[i].h > bars[best].h;
    if (better) best = i;
  }
  const bar = bars[best];
  return {
    index: best,
    time: bar.t,
    ts: bar.ts,
    price: cfg.pivotMode === 'auto-low' ? bar.l : bar.h,
  };
}

export function angleRatio(angle: string) {
  const [a, b] = angle.split('x').map(Number);
  if (!a || !b) return 1;
  return a / b;
}

export interface Sq9Level {
  degree: number;
  price: number;
  label: string;
  type: 'RESISTANCE' | 'SUPPORT' | 'PIVOT';
  isCardinal: boolean;
}

export function sq9Levels(pivotPrice: number, cfg: GannConfig): Sq9Level[] {
  const levels = calculateSquareOf9(pivotPrice, cfg.sq9Cycles, cfg.sq9Step);
  return levels
    .filter((level) => {
      if (cfg.sq9Direction === 'support') return level.type !== 'RESISTANCE';
      if (cfg.sq9Direction === 'resistance') return level.type !== 'SUPPORT';
      return true;
    })
    .map((level) => ({
      degree: level.angle,
      price: level.price,
      label: level.label,
      type: level.type,
      isCardinal: level.isCardinal,
    }));
}

export const FRAME_SECONDS: Record<string, number> = {
  '1m': 60,
  '5m': 300,
  '15m': 900,
  '30m': 1800,
  '1h': 3600,
  '1H': 3600,
  '4h': 14400,
  '4H': 14400,
  '1D': 86400,
  '1W': 604800,
};

export function resolveFanDirection(cfg: GannConfig, pivot: ResolvedPivot, bars: Bar[]): 'UP' | 'DOWN' {
  if (cfg.fanDirection === 'up') return 'UP';
  if (cfg.fanDirection === 'down') return 'DOWN';
  if (cfg.pivotMode === 'auto-low') return 'UP';
  if (cfg.pivotMode === 'auto-high') return 'DOWN';
  const sample = bars.slice(-20);
  if (!sample.length) return 'UP';
  const mean = sample.reduce((sum, b) => sum + b.c, 0) / sample.length;
  return pivot.price <= mean ? 'UP' : 'DOWN';
}

export interface FanSeriesData {
  ratio: string;
  color: string;
  isMain: boolean;
  data: { time: number; value: number }[];
  direction: 'UP' | 'DOWN';
  pricePerBar: number;
}

export function buildFanSeries(
  bars: Bar[],
  pivot: ResolvedPivot,
  cfg: GannConfig,
  frame: string
): FanSeriesData[] {
  if (!bars.length) return [];
  const direction = resolveFanDirection(cfg, pivot, bars);
  const pricePerBar = cfg.fanScaleMode === 'custom'
    ? Math.max(0.0001, cfg.fanCustomScale)
    : Math.max(0.0001, calculateAutoFanScale(bars.map((b) => ({ high: b.h, low: b.l, close: b.c }))));
  const step = FRAME_SECONDS[frame] || 86400;
  const timestamps = bars.map((b) => b.ts);
  const last = timestamps[timestamps.length - 1];
  for (let i = 1; i <= 180; i++) timestamps.push(last + i * step);

  const rays = calculateGannFan({
    pivotTime: pivot.ts,
    pivotPrice: pivot.price,
    direction,
    pricePerBar,
    timestamps,
  });

  return rays
    .filter((ray) => cfg.angles.includes(ray.ratio))
    .map((ray) => ({
      ratio: ray.ratio,
      color: ray.color,
      isMain: ray.isMain,
      direction,
      pricePerBar,
      data: ray.points.map((p) => ({ time: p.time, value: p.value })),
    }));
}

export function normalizeManualPivot(pivot: ManualPivot | null): ManualPivot | null {
  if (!pivot) return null;
  if (Number.isFinite(pivot.ts)) return pivot;
  return { ...pivot, ts: Math.floor(Date.parse(pivot.time) / 1000) || 0 };
}
````

## web/src/lib/smc.ts
````ts
import type { Bar } from './gann';

export type SmcLayer = 'structure' | 'orderBlocks' | 'fvg' | 'equal' | 'strength';
export type ObMitigation = 'wick' | 'close';

export interface SmcConfig {
  swingLength: number;
  showStructure: boolean;
  showOrderBlocks: boolean;
  showFvg: boolean;
  showEqual: boolean;
  showStrength: boolean;
  showMitigatedObs: boolean;
  maxActiveObs: number;
  obMitigation: ObMitigation;
  hideFilledFvg: boolean;
  minGapPct: number;
  eqTolerancePct: number;
  colors: {
    bull: string;
    bear: string;
    supply: string;
    demand: string;
    fvg: string;
    equal: string;
  };
}

export const DEFAULT_SMC: SmcConfig = {
  swingLength: 5,
  showStructure: true,
  showOrderBlocks: true,
  showFvg: true,
  showEqual: true,
  showStrength: true,
  showMitigatedObs: false,
  maxActiveObs: 3,
  obMitigation: 'close',
  hideFilledFvg: true,
  minGapPct: 0.05,
  eqTolerancePct: 0.1,
  colors: {
    bull: '#22c55e',
    bear: '#ef4444',
    supply: '#ef4444',
    demand: '#10b981',
    fvg: '#38bdf8',
    equal: '#a78bfa',
  },
};

export interface Swing { index: number; time: string; price: number; type: 'high' | 'low' }
export interface StructureEvent {
  id: string;
  type: 'BOS' | 'CHoCH';
  direction: 'bull' | 'bear';
  fromIndex: number;
  toIndex: number;
  price: number;
}
export interface OrderBlock {
  id: string;
  type: 'supply' | 'demand';
  top: number;
  bottom: number;
  startIndex: number;
  endIndex: number;
  mitigated: boolean;
  label: string;
  eventId: string;
}
export interface FvgZone {
  id: string;
  type: 'bull' | 'bear';
  top: number;
  bottom: number;
  startIndex: number;
  endIndex: number;
  filled: boolean;
  label: string;
}
export interface EqualLevel {
  id: string;
  type: 'EQH' | 'EQL';
  aIndex: number;
  bIndex: number;
  price: number;
}
export interface StrengthLevel {
  id: string;
  label: 'Strong High' | 'Weak Low' | 'Strong Low' | 'Weak High';
  index: number;
  price: number;
}
export interface SmcResult {
  swings: Swing[];
  events: StructureEvent[];
  orderBlocks: OrderBlock[];
  fvgs: FvgZone[];
  equalLevels: EqualLevel[];
  strengthLevels: StrengthLevel[];
  trend: 'up' | 'down';
}

const EMPTY: SmcResult = {
  swings: [], events: [], orderBlocks: [], fvgs: [], equalLevels: [], strengthLevels: [], trend: 'up',
};

export function findSwings(bars: Bar[], length: number): Swing[] {
  const n = bars.length;
  const len = Math.max(2, Math.floor(length));
  if (n < len * 2 + 1) return [];
  const out: Swing[] = [];
  for (let i = len; i < n - len; i++) {
    let high = true;
    let low = true;
    let strictHigh = false;
    let strictLow = false;
    for (let j = i - len; j <= i + len; j++) {
      if (j === i) continue;
      if (bars[j].h > bars[i].h) high = false;
      if (bars[j].l < bars[i].l) low = false;
      if (bars[j].h < bars[i].h || bars[j].l > bars[i].l) strictHigh = true;
      if (bars[j].l > bars[i].l || bars[j].h < bars[i].h) strictLow = true;
    }
    if (high && strictHigh) out.push({ index: i, time: bars[i].t, price: bars[i].h, type: 'high' });
    if (low && strictLow) out.push({ index: i, time: bars[i].t, price: bars[i].l, type: 'low' });
  }
  return out.sort((a, b) => a.index - b.index);
}

function crossed(bar: Bar, level: number, direction: 'bull' | 'bear', method: 'wick' | 'close') {
  if (method === 'close') return direction === 'bull' ? bar.c > level : bar.c < level;
  return direction === 'bull' ? bar.h > level : bar.l < level;
}

export function computeSmc(bars: Bar[], cfg: SmcConfig): SmcResult {
  const len = Math.max(3, Math.min(20, Math.floor(cfg.swingLength)));
  if (bars.length < len * 2 + 3) return EMPTY;
  const swings = findSwings(bars, len);
  if (!swings.length) return { ...EMPTY, swings };

  const mid = Math.floor(bars.length / 2);
  let trend: 'up' | 'down' = bars[mid].c >= bars[Math.max(0, mid - len)].c ? 'up' : 'down';
  let lastSH: Swing | null = null;
  let lastSL: Swing | null = null;
  let swingCursor = 0;
  let lastEventIndex = -len;
  const events: StructureEvent[] = [];

  for (let i = len; i < bars.length; i++) {
    while (swingCursor < swings.length && swings[swingCursor].index < i) {
      const s = swings[swingCursor++];
      if (s.type === 'high') lastSH = s;
      else lastSL = s;
    }
    if (i - lastEventIndex < len) continue;
    const bar = bars[i];
    let event: Omit<StructureEvent, 'id'> | null = null;
    if (trend === 'up') {
      if (lastSL && crossed(bar, lastSL.price, 'bear', 'close')) {
        event = { type: 'CHoCH', direction: 'bear', fromIndex: lastSL.index, toIndex: i, price: lastSL.price };
        trend = 'down';
        lastSL = null;
      } else if (lastSH && crossed(bar, lastSH.price, 'bull', 'close')) {
        event = { type: 'BOS', direction: 'bull', fromIndex: lastSH.index, toIndex: i, price: lastSH.price };
        lastSH = null;
      }
    } else {
      if (lastSH && crossed(bar, lastSH.price, 'bull', 'close')) {
        event = { type: 'CHoCH', direction: 'bull', fromIndex: lastSH.index, toIndex: i, price: lastSH.price };
        trend = 'up';
        lastSH = null;
      } else if (lastSL && crossed(bar, lastSL.price, 'bear', 'close')) {
        event = { type: 'BOS', direction: 'bear', fromIndex: lastSL.index, toIndex: i, price: lastSL.price };
        lastSL = null;
      }
    }
    if (event) {
      events.push({ ...event, id: `${event.type}-${i}` });
      lastEventIndex = i;
    }
  }

  const orderBlocks: OrderBlock[] = [];
  events.forEach((event, idx) => {
    const wantBull = event.direction === 'bull';
    let candidate = -1;
    const searchStart = Math.max(0, event.toIndex - 40);
    for (let j = event.toIndex - 1; j >= searchStart; j--) {
      const barIsBull = bars[j].c >= bars[j].o;
      if (barIsBull !== wantBull) { candidate = j; break; }
    }
    if (candidate < 0) return;
    const top = Math.max(bars[candidate].o, bars[candidate].c);
    const bottom = Math.min(bars[candidate].o, bars[candidate].c);
    if (!(top > bottom)) return;
    const type = wantBull ? 'demand' : 'supply';
    let endIndex = bars.length - 1;
    let mitigated = false;
    for (let k = candidate + 1; k < bars.length; k++) {
      const hit = cfg.obMitigation === 'close'
        ? (type === 'demand' ? bars[k].c <= bottom : bars[k].c >= top)
        : (type === 'demand' ? bars[k].l <= bottom : bars[k].h >= top);
      if (hit) { endIndex = k; mitigated = true; break; }
    }
    if (!cfg.showMitigatedObs && mitigated) return;
    orderBlocks.push({
      id: `ob-${event.id}-${candidate}`,
      type,
      top,
      bottom,
      startIndex: candidate,
      endIndex,
      mitigated,
      label: `${type === 'demand' ? 'Demand OB' : 'Supply OB'} (${idx + 1})`,
      eventId: event.id,
    });
  });
  const activeBlocks = orderBlocks.filter((o) => !o.mitigated).sort((a, b) => b.startIndex - a.startIndex).slice(0, cfg.maxActiveObs);
  const mitigatedBlocks = orderBlocks.filter((o) => o.mitigated).sort((a, b) => b.startIndex - a.startIndex).slice(0, cfg.maxActiveObs);

  const fvgs: FvgZone[] = [];
  for (let i = 2; i < bars.length; i++) {
    const prev = bars[i - 2];
    const curr = bars[i];
    let type: 'bull' | 'bear' | null = null;
    let top = 0, bottom = 0;
    if (prev.h < curr.l) { type = 'bull'; top = curr.l; bottom = prev.h; }
    else if (prev.l > curr.h) { type = 'bear'; top = prev.l; bottom = curr.h; }
    if (!type || !(top > bottom)) continue;
    const gapPct = ((top - bottom) / ((top + bottom) / 2)) * 100;
    if (gapPct < cfg.minGapPct) continue;
    let endIndex = bars.length - 1;
    let filled = false;
    for (let k = i + 1; k < bars.length; k++) {
      const closed = type === 'bull' ? bars[k].c <= bottom : bars[k].c >= top;
      if (closed) { endIndex = k; filled = true; break; }
    }
    if (cfg.hideFilledFvg && filled) continue;
    fvgs.push({
      id: `fvg-${i}`,
      type,
      top,
      bottom,
      startIndex: i - 1,
      endIndex,
      filled,
      label: `FVG ${type === 'bull' ? '▲' : '▼'}`,
    });
  }

  const equalLevels: EqualLevel[] = [];
  for (let i = 1; i < swings.length; i++) {
    const a = swings[i - 1];
    const b = swings[i];
    if (a.type !== b.type) continue;
    const diffPct = (Math.abs(a.price - b.price) / a.price) * 100;
    if (diffPct > cfg.eqTolerancePct) continue;
    equalLevels.push({
      id: `eq-${a.index}-${b.index}`,
      type: a.type === 'high' ? 'EQH' : 'EQL',
      aIndex: a.index,
      bIndex: b.index,
      price: (a.price + b.price) / 2,
    });
  }

  const touched = (s: Swing) => {
    for (let k = s.index + 1; k < bars.length; k++) {
      if (s.type === 'high' ? bars[k].h > s.price : bars[k].l < s.price) return false;
    }
    return true;
  };
  const unmitigated = swings.filter((s) => !touched(s));
  const highs = unmitigated.filter((s) => s.type === 'high').sort((a, b) => b.price - a.price);
  const lows = unmitigated.filter((s) => s.type === 'low').sort((a, b) => a.price - b.price);
  const strengthLevels: StrengthLevel[] = [];
  if (highs[0]) strengthLevels.push({
    id: `strength-high-${highs[0].index}`,
    label: trend === 'up' ? 'Strong High' : 'Weak High',
    index: highs[0].index,
    price: highs[0].price,
  });
  if (lows[0]) strengthLevels.push({
    id: `strength-low-${lows[0].index}`,
    label: trend === 'down' ? 'Strong Low' : 'Weak Low',
    index: lows[0].index,
    price: lows[0].price,
  });

  return {
    swings,
    events,
    orderBlocks: [...activeBlocks, ...mitigatedBlocks],
    fvgs: fvgs.slice(-40),
    equalLevels,
    strengthLevels,
    trend,
  };
}
````

## web/src/lib/useBinanceLive.ts
````ts
'use client';

import { useEffect } from 'react';
import type { Bar } from './gann';

const INTERVAL: Record<string, string> = {
  '1m': '1m', '5m': '5m', '15m': '15m', '30m': '30m',
  '1h': '1h', '4h': '4h', '1D': '1d', '1W': '1w',
};

interface LiveBar extends Bar { ts: number }

function chartTime(bar: Bar, frame: string) {
  if (frame === '1D' || frame === '1W') return bar.t;
  return bar.ts;
}

export function useBinanceLive(symbol: string, frame: string, apply: (bar: LiveBar) => void) {
  useEffect(() => {
    if (typeof window === 'undefined' || (window as unknown as { GHANNAMO_LIVE?: boolean }).GHANNAMO_LIVE === false) return;
    const stream = INTERVAL[frame];
    const market = symbol.toLowerCase();
    if (!stream || !market) return;
    const socket = new WebSocket(`wss://stream.binance.com:9443/ws/${market}usdt@kline_${stream}`);
    socket.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data as string);
        const k = payload.k;
        if (!k || !k.t) return;
        const bar: LiveBar = {
          t: new Date(k.t).toISOString().slice(0, 10),
          ts: Math.floor(k.t / 1000),
          o: Number(k.o), h: Number(k.h), l: Number(k.l), c: Number(k.c), v: Number(k.v),
        };
        apply(bar);
      } catch {
        return;
      }
    };
    return () => {
      try { socket.close(); } catch { return; }
    };
  }, [symbol, frame, apply]);
}

export function mergeLiveBar(bars: Bar[], incoming: LiveBar, frame: string): Bar[] {
  if (!bars.length) return bars;
  const key = (b: Bar) => chartTime(b, frame);
  const incomingKey = chartTime(incoming, frame);
  const lastIndex = bars.length - 1;
  if (key(bars[lastIndex]) === incomingKey) {
    const next = bars.slice();
    next[lastIndex] = { ...incoming };
    return next;
  }
  if (incomingKey > key(bars[lastIndex])) return [...bars, { ...incoming }];
  return bars;
}
````

## web/src/utils/gannGeometry.ts
````ts
export interface SQ9Level {
  angle: number;
  label: string;
  price: number;
  type: 'RESISTANCE' | 'SUPPORT' | 'PIVOT';
  isCardinal: boolean;
}

export interface GannFanRay {
  ratio: string;
  multiplier: number;
  color: string;
  isMain: boolean;
  points: { time: number; value: number }[];
}

export function calculateSquareOf9(
  pivotPrice: number,
  cycles: number = 2,
  stepDegrees: number = 45
): SQ9Level[] {
  if (pivotPrice <= 0) return [];

  let multiplier = 1;
  let normalized = pivotPrice;
  while (normalized < 100) {
    normalized *= 10;
    multiplier *= 10;
  }
  while (normalized > 10000) {
    normalized /= 10;
    multiplier /= 10;
  }

  const root = Math.sqrt(normalized);
  const levels: SQ9Level[] = [
    {
      angle: 0,
      label: 'SQ9 Pivot (0°)',
      price: Number(pivotPrice.toFixed(2)),
      type: 'PIVOT',
      isCardinal: true,
    },
  ];

  const maxDegrees = cycles * 360;

  for (let deg = stepDegrees; deg <= maxDegrees; deg += stepDegrees) {
    const rootDelta = deg / 180;
    const isCardinal = deg % 90 === 0;

    const resRoot = root + rootDelta;
    const resPrice = (resRoot * resRoot) / multiplier;
    levels.push({
      angle: deg,
      label: `SQ9 +${deg}°`,
      price: Number(resPrice.toFixed(2)),
      type: 'RESISTANCE',
      isCardinal,
    });

    const supRoot = root - rootDelta;
    if (supRoot > 0) {
      const supPrice = (supRoot * supRoot) / multiplier;
      levels.push({
        angle: -deg,
        label: `SQ9 -${deg}°`,
        price: Number(supPrice.toFixed(2)),
        type: 'SUPPORT',
        isCardinal,
      });
    }
  }

  return levels.sort((a, b) => b.price - a.price);
}

export function calculateGannFan(params: {
  pivotTime: number;
  pivotPrice: number;
  direction: 'UP' | 'DOWN';
  pricePerBar: number;
  timestamps: number[];
}): GannFanRay[] {
  const { pivotTime, pivotPrice, direction, pricePerBar, timestamps } = params;
  const dirSign = direction === 'UP' ? 1 : -1;

  const GANN_ANGLES = [
    { ratio: '8x1', multiplier: 8, color: '#64748B', isMain: false },
    { ratio: '4x1', multiplier: 4, color: '#38BDF8', isMain: false },
    { ratio: '3x1', multiplier: 3, color: '#818CF8', isMain: false },
    { ratio: '2x1', multiplier: 2, color: '#4ADE80', isMain: false },
    { ratio: '1x1', multiplier: 1, color: '#FACC15', isMain: true },
    { ratio: '1x2', multiplier: 0.5, color: '#FB923C', isMain: false },
    { ratio: '1x3', multiplier: 0.3333, color: '#F472B6', isMain: false },
    { ratio: '1x4', multiplier: 0.25, color: '#EF4444', isMain: false },
    { ratio: '1x8', multiplier: 0.125, color: '#94A3B8', isMain: false },
  ];

  const validTimestamps = timestamps.filter((t) => t >= pivotTime);

  return GANN_ANGLES.map((angle) => {
    const points = validTimestamps.map((ts, barIndex) => {
      const price =
        pivotPrice + dirSign * angle.multiplier * pricePerBar * barIndex;
      return {
        time: ts,
        value: Number(Math.max(0, price).toFixed(2)),
      };
    });

    return {
      ...angle,
      points,
    };
  });
}

export function calculateAutoFanScale(
  candles: { high: number; low: number; close: number }[]
): number {
  if (!candles.length) return 1;
  const slice = candles.slice(-14);
  const sumRange = slice.reduce((acc, c) => acc + (c.high - c.low), 0);
  const atr = sumRange / slice.length;
  return Number((atr * 0.5).toFixed(4));
}

export const GANN_FAN_ANGLES = [
  { ratio: '8x1', multiplier: 8, color: '#64748B', isMain: false },
  { ratio: '4x1', multiplier: 4, color: '#38BDF8', isMain: false },
  { ratio: '3x1', multiplier: 3, color: '#818CF8', isMain: false },
  { ratio: '2x1', multiplier: 2, color: '#4ADE80', isMain: false },
  { ratio: '1x1', multiplier: 1, color: '#FACC15', isMain: true },
  { ratio: '1x2', multiplier: 0.5, color: '#FB923C', isMain: false },
  { ratio: '1x3', multiplier: 0.3333, color: '#F472B6', isMain: false },
  { ratio: '1x4', multiplier: 0.25, color: '#EF4444', isMain: false },
  { ratio: '1x8', multiplier: 0.125, color: '#94A3B8', isMain: false },
] as const;

export const SQ9_STEPS = [45, 90, 180] as const;
````

## web/tsconfig.json
````json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": [
      "dom",
      "dom.iterable",
      "esnext"
    ],
    "allowJs": false,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "react-jsx",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "paths": {
      "@/*": [
        "./src/*"
      ]
    }
  },
  "include": [
    "next-env.d.ts",
    "**/*.ts",
    "**/*.tsx",
    ".next/types/**/*.ts",
    ".next/dev/types/**/*.ts"
  ],
  "exclude": [
    "node_modules"
  ]
}
````

