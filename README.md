# AZ Chart.ai

شارت **AZ Chart.ai** المحلي فيه **أزرار تبديل** زي المنصة: كل زر يرسم الاستراتيجية المختارة، ونفس الزر يلغيها. النسخة دي فيها إعدادات يدوية لكل أداة، وإطارات زمنية من الدقيقة للأسبوع، وشكل أقرب للمنصة.

## النسخة المحدّثة (Next.js / React / Tailwind)

النسخة المفضّلة دلوقتي هي `web/` (Next.js 16 + React 19 + Tailwind CSS)، والـ static export اتولّد في `app-next/`.

**البوابة الرئيسية:** https://asbestos-representation-insured-prominent.trycloudflare.com/app-next/
**الشارت المباشر:** https://asbestos-representation-insured-prominent.trycloudflare.com/app-next/terminal/
**Auto-Scan Pro:** https://asbestos-representation-insured-prominent.trycloudflare.com/app-next/terminal/?scan=1

النسخة القديمة (`index.html` في الجذر) لسه شغّالة كـ fallback، بكل المزايا القديمة.

### البوابة والتطبيق القابل للتثبيت
- `/app-next/` بوابة 3D Obsidian & Metallic Gold: تنقّل زجاجي، 3D hero، بطاقات سوق حية بسباركلاين وAI 70–99%، و5 بطاقات للمدارس التحليلية.
- PWA كامل: `manifest.webmanifest` + service worker + أيقونات 192/512/maskable وزر `📲 تثبيت التطبيق`.
- مصادقة محلية دائمة: Sign In / Sign Up / Profile / Sign Out + `⚡ VIP DEMO` بضغطة واحدة من البوابة أو قائمة `...` في الشارت؛ إعدادات كل مستخدم محفوظة في `localStorage`.
- `/app-next/terminal/` تحتفظ بكل محركات الشارت، مع `🔍 Auto-Scan Pro` ولوحة `التحليل` (Trend Gauge + AI Cards + Upcoming Astro Events + إعدادات كل استراتيجية).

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
   - **Independent controls:** كل خلية `planet × aspect` زرار مستقل، والشريط العلوي يفضل مثبت، وتحريك الشارت لليسار ما يرجعش لليمين تلقائيًا.
7. **i18n AR/EN:** قاموسان hardcoded (`ar.json` / `en.json`) مع زر تبديل في الهيدر وشريط الموبايل، و`translate="no"` + `meta notranslate`.

### هيكل الكود الموديولر
```
web/src/app/page.tsx                     # البوابة الرئيسية 3D + PWA + Auth
web/src/app/terminal/page.tsx            # التيرمينال + Auto-Scan Pro + لوحة التحليل
web/src/lib/auth.ts                      # مصادقة محلية + جلسة + VIP DEMO
web/src/lib/autoScan.ts                  # مسح 5 مدارس عبر 15m–1W
web/src/components/AuthModal.tsx         # Sign In / Sign Up / Profile
web/src/components/PwaRegister.tsx       # تسجيل service worker + install prompt
web/public/manifest.webmanifest          # PWA manifest
web/public/sw.js                         # offline cache
web/src/components/GannamoChart.tsx      # lightweight-charts + overlay + GPL/SMC/Gann + AI LINK rings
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
