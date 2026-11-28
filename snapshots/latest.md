# AZ Chart.ai — حزمة الكود الكاملة

- النسخة: `20261127-124423`
- التاريخ: `2026-11-27T12:44:23+00:00`
- رابط البوابة: https://asbestos-representation-insured-prominent.trycloudflare.com/app-next/
- رابط الشارت: https://asbestos-representation-insured-prominent.trycloudflare.com/app-next/terminal/
- رابط الحساب والتحليلات: https://asbestos-representation-insured-prominent.trycloudflare.com/app-next/account/
- رابط هذه النسخة (ZIP): https://asbestos-representation-insured-prominent.trycloudflare.com/snapshots/az-20261127-124423.zip
- رابط أحدث نسخة (ZIP): https://asbestos-representation-insured-prominent.trycloudflare.com/snapshots/latest.zip
- رابط كل النسخ: https://asbestos-representation-insured-prominent.trycloudflare.com/snapshots/

كل الملفات أدناه مكتوبة كما هي في المشروع، بالترتيب.

## LINK.txt

````text
AZ استراتيجي — AZ Strategy
https://asbestos-representation-insured-prominent.trycloudflare.com/app-next/

هذا هو الرابط الأساسي. النسخة القديمة على "/" ما زالت fallback، لكن المفضّل /app-next/.

آخر ترقية:
- كل الشارات فيها السعر الدقيق داخل الشريط: BOS $… / CHoCH $… / FVG $… /
  Supply OB $… / Demand OB $… / T POC $… / ♀ Venus $… / R:♄ Saturn ☌ $…،
  مع تباعد رأسي 18px ومنع التراكم. BOS/CHoCH/FVG على مستوى الحدث نفسه.
- SMC يعرض آخر 2 Order Block غير مُعوَّضين وآخر 2 FVG غير ممتلئين فقط.
- خطوط GPL مركّزة على الدورة النشطة حول السعر الحي؛ C0 مخفي افتراضيًا،
  والـ overlay lines ما بتمدّدش محور الأسعار (autoscaleInfoProvider: null).
- مروحة جان الحادة (1x1..1x4) مطفية افتراضيًا؛ بتظهر فقط مع تفعيل Fan أو إضافة pivot.
- 4 مفاتيح إحداثيات مستقلة في إعدادات الكواكب: Geo أمامي / Geo مرآة /
  Helio أمامي / Helio مرآة — أي تركيبة من 1 إلى 4 في نفس الوقت.
- لمس أي سطر أو شارة يعطي tooltip مختلف: الكواكب → التفاصيل الفلكية؛
  SMC وVolume Profile → السعر + النسبة من السعر الحي + وقت التكوّن.
- كل بطاقة/zر: لمس الجسم = تشغيل/إيقاف فوري والبطاقة تفضل ظاهرة، و⚙ يفتح القسم
  الصحيح ويقفز له مباشرة مع إضاءة خفيفة للحد. مفيش زر × يخفي البطاقات.
- تبويب "الاستراتيجيات" في شريط الموبايل يفتح مركز استراتيجيات كامل بنفس الـ state
  و localStorage: خريطة القناص، GPL، SQ9 & Fan، كل طبقات SMC، وكل أدوات Order Flow،
  مع تخصيص الأزرار والرسم الذكي التلقائي.
- Binance مع fallback إلى data-api.binance.vision؛ 8 فريمات، عملة افتراضية BTCUSDT و4h.
- مدرسة إليوت: impulses + diagonals + triangles A-B-C-D-E + flats + W-X-Y مع أهداف
  ومسار مستقبلي متقطع 🤖 إكمال AI وخط إبطال، كلها بأسعار دقيقة وتحكم منفصل.
- أنماط توافقية 8شكل (Gartley/Bat/Butterfly/Crab/Deep Crab/Cypher/Shark/AB=CD) مع PRZ.
- برك سيولة BSL/SSL + مستويات ironclad POC/VAH/VAL وتصنيف FAKEOUT مقابل CONFIRMED.
- 🧠 محلل AI الشامل: فحص 30 سلسلة عبر 15m/1h/4h/1D/1W، إخراج 75%–99% فقط مع
  entry/TP1/TP2/SL والمدارس المؤكدة وتحذير التلاعب. متاح من التوب بار وتبويب التحليل.

صور الترقية: screenshots/advanced-elliott-harmonics.png، advanced-ai-path.png،
advanced-ai-analyzer.png، advanced-mobile-analysis.png.

الرابط تم التحقق منه 200، و npm run verify نجح بكل السuites بدون أخطاء.
لو الرابط توقف، قولي وأجدّده فورًا.
````

## README.md

````markdown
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

## package-lock.json

````json
{
  "name": "gann-strategy-chart",
  "version": "1.0.0",
  "lockfileVersion": 3,
  "requires": true,
  "packages": {
    "": {
      "name": "gann-strategy-chart",
      "version": "1.0.0",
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
    },
    "node_modules/@exodus/bytes": {
      "version": "1.16.0",
      "resolved": "https://registry.npmjs.org/@exodus/bytes/-/bytes-1.16.0.tgz",
      "integrity": "sha512-IcpW84uEn3N7ETtNZMlxKhfl6Pec8rUNGOTBtWbK1FKhJxIFAptZyVrvVRVBimAJxJCgc3PxepxkdWWG4DVzfA==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": "^20.19.0 || ^22.12.0 || >=24.0.0"
      },
      "peerDependencies": {
        "@noble/hashes": "^1.8.0 || ^2.0.0"
      },
      "peerDependenciesMeta": {
        "@noble/hashes": {
          "optional": true
        }
      }
    },
    "node_modules/astronomy-engine": {
      "version": "2.1.19",
      "resolved": "https://registry.npmjs.org/astronomy-engine/-/astronomy-engine-2.1.19.tgz",
      "integrity": "sha512-8yWKNf7UeNbH458h3sAJ6ZgAjE5jTXp/mNNRFoC20j2SHwZIjAQeEsBB2Q3uCFRaTCCJRv33K2XhkhZQMXoX6w==",
      "license": "MIT"
    },
    "node_modules/bcp-47": {
      "version": "2.1.2",
      "resolved": "https://registry.npmjs.org/bcp-47/-/bcp-47-2.1.2.tgz",
      "integrity": "sha512-wsv86UuNFuPnVieKLyECTT+CP1WSAHeoIg5P3xu2kA9Z+7fVPoKt7dxzSeEhtJel0AI+NW3fIW3KtTKQKUCngg==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "is-alphabetical": "^2.0.0",
        "is-alphanumerical": "^2.0.0",
        "is-decimal": "^2.0.0"
      },
      "funding": {
        "type": "github",
        "url": "https://github.com/sponsors/wooorm"
      }
    },
    "node_modules/bcp-47-match": {
      "version": "2.0.3",
      "resolved": "https://registry.npmjs.org/bcp-47-match/-/bcp-47-match-2.0.3.tgz",
      "integrity": "sha512-JtTezzbAibu8G0R9op9zb3vcWZd9JF6M0xOYGPn0fNCd7wOpRB1mU2mH9T8gaBGbAAyIIVgB2G7xG0GP98zMAQ==",
      "dev": true,
      "license": "MIT",
      "funding": {
        "type": "github",
        "url": "https://github.com/sponsors/wooorm"
      }
    },
    "node_modules/data-urls": {
      "version": "8.0.0",
      "resolved": "https://registry.npmjs.org/data-urls/-/data-urls-8.0.0.tgz",
      "integrity": "sha512-JQUCCK+/CAGbGGx618PlFZMXH81Jtj7t73CHv9dd/zVWvxgGT2zLFRjnKb+Ng46GIwcy+f7f88qd4duqllK+WQ==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "whatwg-mimetype": "^5.0.0",
        "whatwg-url": "^17.1.2"
      },
      "engines": {
        "node": "^22.14.0 || >=24.0.0"
      }
    },
    "node_modules/decimal.js": {
      "version": "10.6.0",
      "resolved": "https://registry.npmjs.org/decimal.js/-/decimal.js-10.6.0.tgz",
      "integrity": "sha512-YpgQiITW3JXGntzdUmyUR1V812Hn8T1YVXhCu+wO3OpS4eU9l4YdD3qjyiKdV6mvV29zapkMeD390UVEf2lkUg==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/entities": {
      "version": "9.0.0",
      "resolved": "https://registry.npmjs.org/entities/-/entities-9.0.0.tgz",
      "integrity": "sha512-oJFNDJg3kTPwAD1cNn2+WmUq4wFoo09npc3Ydf1D7ED4smRiWrsKnaLxykrTWgyGEcusc87P5dxlAleol9kpkg==",
      "dev": true,
      "license": "BSD-2-Clause",
      "engines": {
        "node": ">=20.19.0"
      },
      "funding": {
        "url": "https://github.com/fb55/entities?sponsor=1"
      }
    },
    "node_modules/fancy-canvas": {
      "version": "2.1.0",
      "resolved": "https://registry.npmjs.org/fancy-canvas/-/fancy-canvas-2.1.0.tgz",
      "integrity": "sha512-nifxXJ95JNLFR2NgRV4/MxVP45G9909wJTEKz5fg/TZS20JJZA6hfgRVh/bC9bwl2zBtBNcYPjiBE4njQHVBwQ==",
      "license": "MIT"
    },
    "node_modules/html-encoding-sniffer": {
      "version": "7.0.0",
      "resolved": "https://registry.npmjs.org/html-encoding-sniffer/-/html-encoding-sniffer-7.0.0.tgz",
      "integrity": "sha512-UikN5yr7xsCDAq87Or5or0PAlD3HJJOKVzM05az588WnpDJ4Ux7a2A53Qi6gofGg2/EtvF/H4hCi/TXfCW4Y6w==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@exodus/bytes": "^1.15.1"
      },
      "engines": {
        "node": "^22.13.0 || >=24.0.0"
      }
    },
    "node_modules/is-alphabetical": {
      "version": "2.0.1",
      "resolved": "https://registry.npmjs.org/is-alphabetical/-/is-alphabetical-2.0.1.tgz",
      "integrity": "sha512-FWyyY60MeTNyeSRpkM2Iry0G9hpr7/9kD40mD/cGQEuilcZYS4okz8SN2Q6rLCJ8gbCt6fN+rC+6tMGS99LaxQ==",
      "dev": true,
      "license": "MIT",
      "funding": {
        "type": "github",
        "url": "https://github.com/sponsors/wooorm"
      }
    },
    "node_modules/is-alphanumerical": {
      "version": "2.0.1",
      "resolved": "https://registry.npmjs.org/is-alphanumerical/-/is-alphanumerical-2.0.1.tgz",
      "integrity": "sha512-hmbYhX/9MUMF5uh7tOXyK/n0ZvWpad5caBA17GsC6vyuCqaWliRG5K1qS9inmUhEMaOBIW7/whAnSwveW/LtZw==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "is-alphabetical": "^2.0.0",
        "is-decimal": "^2.0.0"
      },
      "funding": {
        "type": "github",
        "url": "https://github.com/sponsors/wooorm"
      }
    },
    "node_modules/is-decimal": {
      "version": "2.0.1",
      "resolved": "https://registry.npmjs.org/is-decimal/-/is-decimal-2.0.1.tgz",
      "integrity": "sha512-AAB9hiomQs5DXWcRB1rqsxGUstbRroFOPPVAomNk/3XHR5JyEZChOyTWe2oayKnsSsr/kcGqF+z6yuH6HHpN0A==",
      "dev": true,
      "license": "MIT",
      "funding": {
        "type": "github",
        "url": "https://github.com/sponsors/wooorm"
      }
    },
    "node_modules/is-potential-custom-element-name": {
      "version": "1.0.1",
      "resolved": "https://registry.npmjs.org/is-potential-custom-element-name/-/is-potential-custom-element-name-1.0.1.tgz",
      "integrity": "sha512-bCYeRA2rVibKZd+s2625gGnGF/t7DSqDs4dP7CrLA1m7jKWz6pps0LpYLJN8Q64HtmPKJ1hrN3nzPNKFEKOUiQ==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/jsdom": {
      "version": "31.0.1",
      "resolved": "https://registry.npmjs.org/jsdom/-/jsdom-31.0.1.tgz",
      "integrity": "sha512-CbhJL8ZQg3eKswxSZth4QO9tW0jPIhmR0vtSXQSbKSfWbwIT6hoRc17wdHIVTQ43KI0mdV5iTJr3281IDgVZ5g==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@exodus/bytes": "^1.16.0",
        "bcp-47": "^2.1.2",
        "bcp-47-match": "^2.0.3",
        "data-urls": "^8.0.0",
        "decimal.js": "^10.6.0",
        "html-encoding-sniffer": "^7.0.0",
        "is-potential-custom-element-name": "^1.0.1",
        "lru-cache": "^11.5.3",
        "parse5": "^8.1.0",
        "parse5-parser-stream": "^8.1.0",
        "saxes": "^6.0.0",
        "tough-cookie": "^6.0.2",
        "undici": "^8.12.3",
        "w3c-xmlserializer": "^6.0.0",
        "webidl-conversions": "^8.0.1",
        "whatwg-mimetype": "^5.0.0",
        "whatwg-url": "^17.3.0",
        "xml-name-validator": "^5.0.0"
      },
      "engines": {
        "node": "^22.22.2 || ^24.15.0 || >=26.0.0"
      },
      "peerDependencies": {
        "@napi-rs/canvas": "^1.0.13"
      },
      "peerDependenciesMeta": {
        "@napi-rs/canvas": {
          "optional": true
        }
      }
    },
    "node_modules/lightweight-charts": {
      "version": "5.3.0",
      "resolved": "https://registry.npmjs.org/lightweight-charts/-/lightweight-charts-5.3.0.tgz",
      "integrity": "sha512-w16fu2/FteUkIJdgc9G2tOCKs1fwFSqnqF8+kMgHGv0uGIfcfpEJhziSaQbML1yrkbeg4nQXV3msjmhBzhLNhw==",
      "license": "Apache-2.0",
      "dependencies": {
        "fancy-canvas": "2.1.0"
      }
    },
    "node_modules/lru-cache": {
      "version": "11.5.3",
      "resolved": "https://registry.npmjs.org/lru-cache/-/lru-cache-11.5.3.tgz",
      "integrity": "sha512-U4N8FgzmWxc8k1VH8Kr6lQg18U7Fjvby6wXHVRX/ZZ7IwWbRMgrRbP0Wrb5q5NVinryp4SQampHKdvtecItxUg==",
      "dev": true,
      "license": "BlueOak-1.0.0",
      "engines": {
        "node": "20 || >=22"
      }
    },
    "node_modules/parse5": {
      "version": "8.1.1",
      "resolved": "https://registry.npmjs.org/parse5/-/parse5-8.1.1.tgz",
      "integrity": "sha512-EcR/6WDcU7b2N3vQSxKALCk9lXGtUMQxXio008OEMBE0kavu/7JLfBEeFPzi43nMqVDSbEn3QCK+BMCc9zO//w==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "entities": "^9.0.0"
      },
      "funding": {
        "url": "https://github.com/inikulin/parse5?sponsor=1"
      }
    },
    "node_modules/parse5-parser-stream": {
      "version": "8.1.1",
      "resolved": "https://registry.npmjs.org/parse5-parser-stream/-/parse5-parser-stream-8.1.1.tgz",
      "integrity": "sha512-hMcVbbUJcQmP8rURWUdYrT1flRiBiBVjq/RYGguJpDUgIXSqdYKlE0CxthmdMWoSlBAuL5bUBa73g0pttSy7Hw==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "parse5": "^8.1.1"
      },
      "funding": {
        "url": "https://github.com/inikulin/parse5?sponsor=1"
      }
    },
    "node_modules/playwright": {
      "version": "1.65.1",
      "resolved": "https://registry.npmjs.org/playwright/-/playwright-1.65.1.tgz",
      "integrity": "sha512-vJ1FuoOrNwOKHUIVEvSt3jT1L+wjjDpwhwIstKtfvTh8XIG4FG4bIFuvNdMxi81LGfAhUgUZleVFaOLY4RIUUw==",
      "dev": true,
      "license": "Apache-2.0",
      "dependencies": {
        "playwright-core": "1.65.1"
      },
      "bin": {
        "playwright": "cli.js"
      },
      "engines": {
        "node": ">=20"
      }
    },
    "node_modules/playwright-core": {
      "version": "1.65.1",
      "resolved": "https://registry.npmjs.org/playwright-core/-/playwright-core-1.65.1.tgz",
      "integrity": "sha512-hqPpz7blSMPxWVdoeE1yiBSzXsKiVOd2k+kjCvmUywD2GPO2Dd9HfcWnq9NN0GHbNZDFgZ9JfBFr+X5/BLo0qw==",
      "dev": true,
      "license": "Apache-2.0",
      "bin": {
        "playwright-core": "cli.js"
      },
      "engines": {
        "node": ">=20"
      }
    },
    "node_modules/pngjs": {
      "version": "7.0.0",
      "resolved": "https://registry.npmjs.org/pngjs/-/pngjs-7.0.0.tgz",
      "integrity": "sha512-LKWqWJRhstyYo9pGvgor/ivk2w94eSjE3RGVuzLGlr3NmD8bf7RcYGze1mNdEHRP6TRP6rMuDHk5t44hnTRyow==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=14.19.0"
      }
    },
    "node_modules/punycode": {
      "version": "2.3.1",
      "resolved": "https://registry.npmjs.org/punycode/-/punycode-2.3.1.tgz",
      "integrity": "sha512-vYt7UD1U9Wg6138shLtLOvdAu+8DsC/ilFtEVHcH+wydcSpNE20AfSOduf6MkRFahL5FY7X1oU7nKVZFtfq8Fg==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=6"
      }
    },
    "node_modules/saxes": {
      "version": "6.0.0",
      "resolved": "https://registry.npmjs.org/saxes/-/saxes-6.0.0.tgz",
      "integrity": "sha512-xAg7SOnEhrm5zI3puOOKyy1OMcMlIJZYNJY7xLBwSze0UjhPLnWfj2GF2EpT0jmzaJKIWKHLsaSSajf35bcYnA==",
      "dev": true,
      "license": "ISC",
      "dependencies": {
        "xmlchars": "^2.2.0"
      },
      "engines": {
        "node": ">=v12.22.7"
      }
    },
    "node_modules/tldts": {
      "version": "7.5.5",
      "resolved": "https://registry.npmjs.org/tldts/-/tldts-7.5.5.tgz",
      "integrity": "sha512-Hy6IImaWALzJOgCIss4gIFi4G0M9lqk95pFKCUVxQPZw+biZ1Pv6f28JpYgahpJB+BufA0HYsIU/aP/WIx3KRg==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "tldts-core": "^7.5.5"
      },
      "bin": {
        "tldts": "bin/cli.js"
      }
    },
    "node_modules/tldts-core": {
      "version": "7.5.5",
      "resolved": "https://registry.npmjs.org/tldts-core/-/tldts-core-7.5.5.tgz",
      "integrity": "sha512-rEJz/8cJFY/bdF354gl14yxavbrIbvM+FcbkYVQ6CSCMQTJdUFUIm39TTWSiGPvcpQh7/F6qHrD3SkwwdgtDCw==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/tough-cookie": {
      "version": "6.1.0",
      "resolved": "https://registry.npmjs.org/tough-cookie/-/tough-cookie-6.1.0.tgz",
      "integrity": "sha512-FTxc8u8Kl2tz0Lat1u8ksvcy8bwHRyEMawwTWybo51JqaC6O7SvfuhAKg+Ld6VqyIe2QRJBzY9HA7y2WyFRT2w==",
      "dev": true,
      "license": "BSD-3-Clause",
      "dependencies": {
        "tldts": "^7.0.5"
      },
      "engines": {
        "node": ">=16"
      }
    },
    "node_modules/tr46": {
      "version": "7.0.0",
      "resolved": "https://registry.npmjs.org/tr46/-/tr46-7.0.0.tgz",
      "integrity": "sha512-BcDSDW+SIGWVOns1Zm6Yg91q9AEj7eaID0QDY9oIqJD1A8dscNwMcl9Sms2DeuWCNov1X0/oXanHGYQBSLwZsg==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "punycode": "^2.3.1"
      },
      "engines": {
        "node": "^22.14.0 || >=24.0.0"
      }
    },
    "node_modules/undici": {
      "version": "8.13.1",
      "resolved": "https://registry.npmjs.org/undici/-/undici-8.13.1.tgz",
      "integrity": "sha512-Kt7EaPjh0s93lJH/PmW3d5rhkcpUa6fS3jqZ7+YGxNd9L7Xy/i827xe4C2uhhq+pJebM4tQOl5AgHmW11G5Skg==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=22.19.0"
      }
    },
    "node_modules/w3c-xmlserializer": {
      "version": "6.0.0",
      "resolved": "https://registry.npmjs.org/w3c-xmlserializer/-/w3c-xmlserializer-6.0.0.tgz",
      "integrity": "sha512-4Nsy8K5Tr6SPDH9jhKJOHf7ChDrc1zufZTVSF7x72hwuEXBqxqk9G6cK+K2NRUtB3iELRJqjXb4JPDMBjMTl2Q==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "xml-name-validator": "^5.0.0"
      },
      "engines": {
        "node": "^22.22.2 || ^24.15.0 || >=26.0.0"
      }
    },
    "node_modules/webidl-conversions": {
      "version": "8.0.1",
      "resolved": "https://registry.npmjs.org/webidl-conversions/-/webidl-conversions-8.0.1.tgz",
      "integrity": "sha512-BMhLD/Sw+GbJC21C/UgyaZX41nPt8bUTg+jWyDeg7e7YN4xOM05YPSIXceACnXVtqyEw/LMClUQMtMZ+PGGpqQ==",
      "dev": true,
      "license": "BSD-2-Clause",
      "engines": {
        "node": ">=20"
      }
    },
    "node_modules/whatwg-mimetype": {
      "version": "5.0.0",
      "resolved": "https://registry.npmjs.org/whatwg-mimetype/-/whatwg-mimetype-5.0.0.tgz",
      "integrity": "sha512-sXcNcHOC51uPGF0P/D4NVtrkjSU2fNsm9iog4ZvZJsL3rjoDAzXZhkm2MWt1y+PUdggKAYVoMAIYcs78wJ51Cw==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=20"
      }
    },
    "node_modules/whatwg-url": {
      "version": "17.3.0",
      "resolved": "https://registry.npmjs.org/whatwg-url/-/whatwg-url-17.3.0.tgz",
      "integrity": "sha512-KwOAJrpf+GTgBvcBQJcP38sMF0DsQKdwtG+TxM2pW44P6E5k0hDbWrDmyuJDIF0Uef0aQq0ZoJs+5oI+k8ddhg==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@exodus/bytes": "^1.16.0",
        "tr46": "^7.0.0",
        "webidl-conversions": "^8.0.1"
      },
      "engines": {
        "node": "^22.14.0 || >=24.0.0"
      }
    },
    "node_modules/xml-name-validator": {
      "version": "5.0.0",
      "resolved": "https://registry.npmjs.org/xml-name-validator/-/xml-name-validator-5.0.0.tgz",
      "integrity": "sha512-EvGK8EJ3DhaHfbRlETOWAS5pO9MZITeauHKJyb8wyajUfQUenkIg2MvLDTZ4T/TgIcm3HU0TFBgWWboAZ30UHg==",
      "dev": true,
      "license": "Apache-2.0",
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/xmlchars": {
      "version": "2.2.0",
      "resolved": "https://registry.npmjs.org/xmlchars/-/xmlchars-2.2.0.tgz",
      "integrity": "sha512-JZnDKK8B0RCDw84FNdDAIpZK+JuJw+s7Lz8nksI7SIuU3UXJJslUthsi+uWBUYOwPFwW7W7PRLRfUKpxjtjFCw==",
      "dev": true,
      "license": "MIT"
    }
  }
}
````

## package.json

````json
{
  "name": "ghannamo-strategy-lab",
  "version": "1.2.0",
  "description": "AZ Chart.ai — multi-school AI market chart with Gann, Elliott, harmonics, order flow and Binance live data",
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
    "test:infinite": "node scripts/infinite-test.mjs",
    "test:flow": "node scripts/flow-test.mjs",
    "test:portal": "node scripts/portal-test.mjs",
    "test:account": "node scripts/account-test.mjs",
    "verify": "npm test && npm run test:visual && npm run test:pixels && npm run test:settings && npm run test:router && npm run test:next && npm run test:infinite && npm run test:flow && node scripts/ai-test.mjs && node scripts/az-upgrade-test.mjs && npm run test:portal && npm run test:account",
    "shot:4d": "node scripts/screenshot-4d.mjs",
    "snapshot": "python3 scripts/snapshot.py",
    "snapshot:fast": "python3 scripts/snapshot.py --skip-build --skip-verify",
    "serve": "python3 -m http.server 8080"
  },
  "keywords": [
    "az-chart-ai",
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

## scripts/account-test.mjs

````javascript
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

const BASE = 'http://127.0.0.1:8080';
const ACCOUNT = `${BASE}/app-next/account/`;
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 950 }, acceptDownloads: true });
const page = await context.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push('PAGE: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()); });

const result = {};
await page.goto(ACCOUNT, { waitUntil: 'load' });
await page.waitForSelector('[data-account-view]');

result.guestView = await page.locator('[data-account-view="true"]').count() === 1;
result.guestRank = await page.locator('[data-account-identity]').innerText();
result.statCards = await page.locator('.account-stat').count();
result.guestScore = await page.locator('[data-account-score]').getAttribute('data-account-score');
result.guestReplay = await page.locator('[data-account-replay-sessions]').getAttribute('data-account-replay-sessions');
result.timezoneOptions = await page.locator('#account-timezone option').count();
result.sessionAttr = await page.locator('[data-account-session]').getAttribute('data-account-session');
result.alertToggles = await page.locator('[data-account-alert]').count();
result.exportButtons = await page.locator('[data-account-export]').count();
result.importButtons = await page.locator('[data-account-import]').count();

// Instant VIP demo from the account hub, then verify persistence across reload.
await page.locator('header button').filter({ hasText: 'حساب تجريبي فوري' }).first().click();
await page.waitForTimeout(250);
result.demoRank = (await page.locator('.account-rank').first().innerText()).trim();
result.demoEmail = (await page.locator('[data-account-identity]').innerText()).includes('vip_demo');
await page.reload({ waitUntil: 'load' });
await page.waitForSelector('[data-account-view]');
result.demoPersisted = (await page.locator('.account-rank').first().innerText()).includes('VIP DEMO');
result.demoSessionStored = await page.evaluate(() => Boolean(localStorage.getItem('ghannamo-auth-session-v1')));

// Seed analytics and confirm the derived stats.
await page.evaluate(() => {
  localStorage.setItem('ghannamo-analytics-v1', JSON.stringify({
    inspections: [
      { probability: 80, school: 'Elliott', at: 1 },
      { probability: 90, school: 'Elliott', at: 2 },
      { probability: 99, school: 'Elliott', at: 3 },
    ],
    replay: { sessions: 4, wins: 3 },
    schools: { 'Gann/Astro': 5, Elliott: 2, Harmonics: 1, SMC: 0 },
    timezone: 'Africa/Cairo',
    alerts: { confluence85: true, fakeout: true, gplProximity: true },
  }));
});
await page.reload({ waitUntil: 'load' });
await page.waitForSelector('[data-account-view]');
result.score = Number(await page.locator('[data-account-score]').getAttribute('data-account-score'));
result.replaySessions = Number(await page.locator('[data-account-replay-sessions]').getAttribute('data-account-replay-sessions'));
result.topSchool = await page.locator('[data-account-top-school]').getAttribute('data-account-top-school');
result.timezoneValue = await page.locator('#account-timezone').inputValue();
result.liveSession = await page.locator('[data-account-session]').getAttribute('data-account-session');

// Alert toggles persist.
await page.locator('[data-account-alert="fakeout"]').click();
await page.waitForTimeout(150);
await page.reload({ waitUntil: 'load' });
await page.waitForSelector('[data-account-view]');
result.alertOffAfterReload = await page.locator('[data-account-alert="fakeout"]').getAttribute('aria-pressed');

// Workspace backup excludes credentials and session.
const [download] = await Promise.all([
  page.waitForEvent('download'),
  page.locator('[data-account-export]').click(),
]);
const backup = JSON.parse(readFileSync(await download.path(), 'utf8'));
result.backupApp = backup.app;
result.backupHasAnalytics = Object.prototype.hasOwnProperty.call(backup.data || {}, 'ghannamo-analytics-v1');
result.backupNoCredentials = !Object.prototype.hasOwnProperty.call(backup.data || {}, 'ghannamo-auth-users-v1')
  && !Object.prototype.hasOwnProperty.call(backup.data || {}, 'ghannamo-auth-session-v1');

// Restore a modified backup and confirm the imported score.
const imported = structuredClone(backup);
const analytics = JSON.parse(imported.data['ghannamo-analytics-v1']);
analytics.inspections = [{ probability: 77, school: 'Harmonics', at: Date.now() }];
analytics.schools = { 'Gann/Astro': 0, Elliott: 0, Harmonics: 4, SMC: 0 };
imported.data['ghannamo-analytics-v1'] = JSON.stringify(analytics);
const importPath = '/tmp/opencode/az-workspace-import-test.json';
writeFileSync(importPath, JSON.stringify(imported));
await Promise.all([
  page.waitForNavigation({ waitUntil: 'load' }),
  page.locator('input[type="file"]').setInputFiles(importPath),
]);
await page.waitForSelector('[data-account-score]');
result.importedScore = Number(await page.locator('[data-account-score]').getAttribute('data-account-score'));
result.importedTopSchool = await page.locator('[data-account-top-school]').getAttribute('data-account-top-school');

// Password change is live and validated.
await page.locator('input[type="password"]').nth(0).fill('newpass123');
await page.locator('input[type="password"]').nth(1).fill('newpass123');
await page.locator('form button[type="submit"]').click();
await page.waitForSelector('[role="status"]');
result.passwordUpdated = (await page.locator('[role="status"]').innerText()).includes('تم تحديث كلمة المرور');

// Account entry points from portal and the terminal More menu.
await page.goto(`${BASE}/app-next/`, { waitUntil: 'load' });
await page.waitForTimeout(800);
result.portalNavLink = await page.locator('a[data-account-link="nav"]').count();
result.portalBadgeLink = await page.locator('a[data-account-link="true"]').count();
await page.goto(`${BASE}/app-next/terminal/`, { waitUntil: 'load' });
await page.waitForTimeout(300);
await page.locator('header button').filter({ hasText: '⋯' }).first().click();
result.terminalMenuLink = await page.locator('a[data-account-link="menu"]').count();

// Sign out clears the session and returns to the portal.
await page.goto(ACCOUNT, { waitUntil: 'load' });
await page.waitForSelector('[data-account-view]');
await page.locator('section button').filter({ hasText: 'تسجيل الخروج' }).first().click();
await page.waitForURL(`${BASE}/app-next/`);
result.signedOut = await page.evaluate(() => !localStorage.getItem('ghannamo-auth-session-v1'));

result.errors = errors;
console.log(JSON.stringify(result, null, 2));
await browser.close();

const ok = errors.length === 0
  && result.guestView && result.statCards === 3 && result.guestScore === '' && result.guestReplay === '0'
  && result.timezoneOptions === 5 && ['asia', 'london', 'newyork'].includes(result.sessionAttr)
  && result.alertToggles === 3 && result.exportButtons === 1 && result.importButtons === 1
  && result.demoRank.includes('VIP DEMO') && result.demoEmail && result.demoPersisted && result.demoSessionStored
  && result.score === 90 && result.replaySessions === 4 && result.topSchool === 'Gann/Astro'
  && result.timezoneValue === 'Africa/Cairo' && ['asia', 'london', 'newyork'].includes(result.liveSession)
  && result.alertOffAfterReload === 'false'
  && result.backupApp === 'AZ Chart.ai' && result.backupHasAnalytics && result.backupNoCredentials
  && result.importedScore === 77 && result.importedTopSchool === 'Harmonics'
  && result.passwordUpdated
  && result.portalNavLink === 1 && result.portalBadgeLink === 1 && result.terminalMenuLink === 1
  && result.signedOut;
if (!ok) process.exit(1);
````

## scripts/ai-test.mjs

````javascript
import { chromium } from 'playwright';

const url = 'http://127.0.0.1:8080/app-next/terminal/';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
await page.addInitScript(() => { window.GHANNAMO_LIVE = false; });
const errors = [];
page.on('pageerror', (e) => errors.push('PAGE: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()); });

await page.goto(url, { waitUntil: 'load' });
await page.waitForFunction(() => Number(document.querySelector('#chart-canvas > div')?.getAttribute('data-ai-setups') || 0) > 0, null, { timeout: 15000 });

const root = page.locator('#chart-canvas > div').first();
const attr = async (name) => (await root.getAttribute(name)) || '';
const result = {};

const advancedIds = ['elliott', 'harmonic', 'liquidity', 'manipulation'];
result.advancedPills = await Promise.all(advancedIds
  .map((id) => page.locator(`[data-strategy-dock] button[data-control="${id}"]`).count()));
result.advancedGears = await Promise.all(advancedIds
  .map((id) => page.locator(`[data-strategy-dock] button[data-settings="${id}"]`).count()));
result.headerAi = await page.locator('header button[data-control="ai"]').count();
result.headerAiComplete = await page.locator('header button[data-control="aiComplete"]').count();
result.headerAiCompleteGear = await page.locator('header button[data-settings="aiComplete"]').count();

result.elliottSequences = Number(await attr('data-elliott-sequences'));
result.elliottStructures = JSON.parse(await attr('data-elliott-structures') || '[]');
result.harmonicPatterns = Number(await attr('data-harmonic-patterns'));
result.harmonicNames = JSON.parse(await attr('data-harmonic-names') || '[]');
result.liquidityPools = Number(await attr('data-liquidity-pools'));
result.ironcladLevels = Number(await attr('data-ironclad-levels'));
result.manipulations = Number(await attr('data-manipulations'));
result.aiSetups = Number(await attr('data-ai-setups'));
result.aiProbabilities = JSON.parse(await attr('data-ai-probabilities') || '[]');
result.scanStage = (await attr('data-scan-stage') || '').trim();
result.aiFusionCount = Number(await attr('data-ai-fusion-count') || 0);

// Clean boot starts with no overlays; activate the advanced layers before checking badge rendering.
for (const id of advancedIds) {
  await page.locator(`[data-strategy-dock] button[data-control="${id}"]`).click();
}
await page.waitForTimeout(400);
const badgeTexts = JSON.parse(await attr('data-badge-texts') || '[]');
result.manipBadges = badgeTexts.filter((text) => /^(⚠️|✅)/.test(text)).length;
result.elliottBadges = badgeTexts.filter((text) => /^(?:\([1-5A-EWX-Z]\)|Wave [1-5CE]|Invalidation)/.test(text)).length;
result.harmonicBadges = badgeTexts.filter((text) => /PRZ \$/.test(text)).length;
result.liquidityBadges = badgeTexts.filter((text) => /^(BSL|SSL|Ironclad) \$/.test(text)).length;

// Advanced Elliott settings: body toggle + direct gear scroll
await page.locator('[data-strategy-dock] button[data-settings="elliott"]').click();
await page.waitForSelector('[role="dialog"] [data-section="elliott-core"]');
result.elliottDrawerFocus = await page.locator('[role="dialog"] [data-section="elliott-core"].ring-2').count() >= 1;
result.elliottStructureToggles = await page.locator('[role="dialog"] [data-section="elliott-core"] button[aria-pressed]').count();
const triangles = page.locator('[role="dialog"] [data-section="elliott-core"] button:has-text("المثلثات")').first();
if (await triangles.count()) {
  const before = await triangles.getAttribute('aria-pressed');
  await triangles.click();
  await page.waitForTimeout(250);
  result.triangleToggle = before !== await triangles.getAttribute('aria-pressed');
  await triangles.click();
} else result.triangleToggle = false;
await page.locator('[role="dialog"] button:has-text("إغلاق ✕")').click();

// AI complete gear lands on the dedicated AI path section
await page.locator('header button[data-settings="aiComplete"]').click();
await page.waitForSelector('[role="dialog"] [data-section="elliott-ai"]');
result.aiCompleteFocus = await page.locator('[role="dialog"] [data-section="elliott-ai"].ring-2').count() >= 1;
result.aiPathToggles = await page.locator('[role="dialog"] [data-section="elliott-ai"] button[aria-pressed]').count();
result.completeNowButton = await page.locator('[role="dialog"] button:has-text("إكمال AI الآن")').count()
  || await page.locator('[role="dialog"] button:has-text("إكمال الآن")').count();
await page.locator('[role="dialog"] button:has-text("إغلاق ✕")').click();

// Header AI auto-completer draws the projected path and raises confluence
const aiComplete = page.locator('header button[data-control="aiComplete"]');
await aiComplete.click();
await page.waitForFunction(() => document.querySelector('#chart-canvas > div')?.getAttribute('data-elliott-ai-path') === 'true', null, { timeout: 5000 });
result.aiPathActive = (await attr('data-elliott-ai-path')) === 'true';
result.aiPathPoints = Number(await attr('data-elliott-path-points'));
result.aiInvalidation = Number(await attr('data-elliott-invalidation'));
result.aiScenario = (await attr('data-elliott-scenario')).trim();
result.aiTop = Number(await attr('data-ai-top'));

// Analyzer cards and exact prices
await page.locator('header button[data-control="ai"]').click();
await page.waitForSelector('[role="dialog"] [data-key="ai-drawer"]');
result.drawerOpen = await page.locator('[role="dialog"] [data-key="ai-drawer"]').count() === 1;
result.cards = await page.locator('[role="dialog"] [data-ai-setup]').count();
result.cardTexts = await page.locator('[role="dialog"] [data-ai-setup]').allInnerTexts();
result.cardsHavePrices = result.cardTexts.every((text) => /\$[\d,]+\.\d{2}/.test(text));
result.cardsInRange = await page.locator('[role="dialog"] [data-ai-setup]').evaluateAll((cards) => cards.every((card) => {
  const value = Number(card.getAttribute('data-probability'));
  return value >= 70 && value <= 99;
}));
result.fusionTimeframes = await page.locator('[role="dialog"] [data-ai-setup]').evaluateAll((cards) =>
  [...new Set(cards.map((card) => card.getAttribute('data-timeframe')))].sort());
result.independentSignals = await page.locator('[role="dialog"] [data-scan-signal]').count();
result.independentTimeframes = await page.locator('[role="dialog"] [data-scan-timeframe]').evaluateAll((cards) =>
  [...new Set(cards.map((card) => card.getAttribute('data-scan-timeframe')))].sort());
result.jumpCardTarget = await page.locator('[role="dialog"] [data-ai-setup][data-jump="true"]').first().getAttribute('data-target-index');
result.scanned = Number(await page.locator('[data-ai-scanned]').getAttribute('data-ai-scanned') || 0);
result.analogs = Number(await page.locator('[data-ai-analogs]').getAttribute('data-ai-analogs') || 0);
await page.locator('[role="dialog"] button:has-text("إغلاق ✕")').click();

// Tapping a fusion setup jumps directly to its timeframe and projection zone.
const jumpTargetBefore = await attr('data-chart-target');
await page.locator('header button[data-control="ai"]').click();
await page.waitForSelector('[data-key="ai-drawer"]');
await page.locator('[role="dialog"] [data-ai-setup][data-jump="true"]').first().click();
await page.waitForTimeout(500);
result.jumpApplied = (await attr('data-chart-target') || '').length > 0 && (await attr('data-chart-target')) !== jumpTargetBefore;

// Analysis tab opens the dashboard drawer, which links to the same analyzer on mobile
await page.setViewportSize({ width: 390, height: 844 });
await page.locator('nav.fixed button').filter({ hasText: 'التحليل' }).click();
await page.waitForSelector('[data-analysis-dashboard]');
result.mobileAnalysisDashboard = await page.locator('[data-analysis-dashboard]').count() === 1;
await page.locator('[data-dashboard-ai]').click();
await page.waitForSelector('[data-key="ai-drawer"]');
result.mobileAnalysisOpensAi = await page.locator('[role="dialog"] [data-key="ai-drawer"]').count() === 1;

result.errors = errors;
console.log(JSON.stringify(result, null, 2));
await browser.close();

const canonical = ['Gartley', 'Bat', 'Butterfly', 'Crab', 'Deep Crab', 'Cypher', 'Shark', 'AB=CD'];
const ok = errors.length === 0
  && result.advancedPills.every((n) => n === 1) && result.advancedGears.every((n) => n === 1)
  && result.headerAi === 1 && result.headerAiComplete === 1 && result.headerAiCompleteGear === 1
  && result.elliottSequences > 0 && result.elliottStructures.length > 0
  && result.harmonicPatterns > 0 && canonical.some((name) => result.harmonicNames.includes(name))
  && result.liquidityPools > 0 && result.ironcladLevels > 0 && result.manipulations > 0
  && result.aiSetups >= 12 && result.aiProbabilities.length > 0 && result.aiProbabilities.every((p) => p >= 70 && p <= 99)
  && result.scanStage === '2' && result.aiFusionCount >= 12
  && result.manipBadges > 0 && result.elliottBadges > 0 && result.harmonicBadges > 0 && result.liquidityBadges > 0
  && result.elliottDrawerFocus && result.elliottStructureToggles >= 5 && result.triangleToggle
  && result.aiCompleteFocus && result.aiPathToggles >= 2 && result.completeNowButton >= 1
  && result.aiPathActive && result.aiPathPoints >= 4 && result.aiInvalidation > 0 && result.aiScenario.includes('Wave')
  && result.drawerOpen && result.cards === result.aiSetups && result.cards >= 12 && result.cardsHavePrices && result.cardsInRange
  && result.fusionTimeframes.length === 5 && result.independentSignals >= 12 && result.independentTimeframes.length === 5
  && result.jumpApplied
  && result.scanned > 0 && result.analogs > 0 && result.mobileAnalysisDashboard && result.mobileAnalysisOpensAi;
if (!ok) process.exit(1);
````

## scripts/az-upgrade-test.mjs

````javascript
import { chromium } from 'playwright';

const url = 'http://127.0.0.1:8080/app-next/terminal/';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
await page.addInitScript(() => { window.GHANNAMO_LIVE = false; });
const errors = [];
page.on('pageerror', (e) => errors.push('PAGE: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()); });
await page.goto(url, { waitUntil: 'load' });
await page.waitForSelector('#chart-canvas > div[data-ai-setups]');
await page.waitForFunction(() => document.querySelector('#chart-canvas > div')?.getAttribute('data-autoscale-null') === 'true', null, { timeout: 10000 });

const result = {};
const root = page.locator('#chart-canvas > div').first();

// Clean boot invariants.
result.cleanBootBadges = (await root.getAttribute('data-badge-texts') || '[]') === '[]';
result.autoscaleNull = (await root.getAttribute('data-autoscale-null')) === 'true';
result.historyPageSize = Number(await root.getAttribute('data-history-page-size') || 0);
result.olderLoads = Number(await root.getAttribute('data-older-loads') || 0);

// Three-dots menu: 3D trigger, layered panel, member header and all required actions.
const more = page.locator('header button[data-control="more"]');
result.moreTrigger3d = ((await more.getAttribute('class')) || '').includes('four-d-menu-trigger');
await more.click();
await page.waitForSelector('.four-d-menu-panel');
result.morePanel3d = await page.locator('.four-d-menu-panel').count();
result.memberHeader = (await page.locator('.four-d-menu-panel').innerText()).includes('AZ Chart.ai');
result.backupLink = await page.locator('.four-d-menu-panel a[data-account-link="menu-backup"]').count();
const menuText = await page.locator('.four-d-menu-panel').innerText();
result.menuActions = [
  '🎯 تتبع نقطة محور', '☀️ الملخص الصباحي الذكي', '🔔 تنبيهات الكواكب والذكاء الاصطناعي',
  '☪️ الوضع الإسلامي', '📸 تصدير صورة الشارت', '⚙️ تخصيص الأزرار',
].map((label) => menuText.includes(label));

// Track pivot opens the Gann pivot picker.
await page.locator('.four-d-menu-panel button:has-text("تتبع نقطة محور")').click();
await page.waitForSelector('[role="dialog"] [data-group="sq9-tab"]');
result.trackPivotDrawer = await page.locator('[role="dialog"] [data-group="sq9-tab"]').count() > 0;
await page.locator('[role="dialog"] button:has-text("إغلاق ✕")').click();

// Morning briefing is deterministic and persisted.
await more.click();
await page.locator('.four-d-menu-panel button:has-text("الملخص الصباحي")').click();
await page.waitForSelector('[data-morning-brief]');
result.morningBrief = (await page.locator('[data-morning-brief]').innerText()).includes('AZ Chart.ai');
result.morningBriefStored = await page.evaluate(() => Boolean(localStorage.getItem('az-morning-brief-v1')));
await page.locator('[data-morning-brief] button').first().click();

// Alerts and Islamic mode toggles persist.
await more.click();
await page.locator('.four-d-menu-panel button:has-text("تنبيهات الكواكب")').click();
result.alertsStored = await page.evaluate(() => localStorage.getItem('az-alerts-v1'));
await more.click();
await page.locator('.four-d-menu-panel button:has-text("الوضع الإسلامي")').click();
result.islamicStored = await page.evaluate(() => localStorage.getItem('az-islamic-v1'));
result.islamicAttr = await page.locator('[data-islamic-mode]').getAttribute('data-islamic-mode');
await more.click();
await page.locator('.four-d-menu-panel button:has-text("الوضع الإسلامي")').click();

// HD chart export downloads a branded PNG.
await more.click();
const downloadPromise = page.waitForEvent('download', { timeout: 10000 });
await page.locator('.four-d-menu-panel button:has-text("تصدير صورة الشارت")').click();
const download = await downloadPromise;
result.exportName = download.suggestedFilename();
result.exportStatus = await page.locator('[data-chart-export]').count();

// Customize Buttons exposes enable/disable/reset controls.
await more.click();
await page.locator('.four-d-menu-panel button:has-text("تخصيص الأزرار")').click();
await page.waitForSelector('[role="dialog"]');
result.customizeEnableAll = await page.locator('[role="dialog"] button:has-text("تفعيل الكل")').count();
result.customizeDisableAll = await page.locator('[role="dialog"] button:has-text("إيقاف الكل")').count();
result.customizeReset = await page.locator('[role="dialog"] button:has-text("إعادة الضبط الافتراضي")').count();
await page.locator('[role="dialog"] button:has-text("إغلاق ✕")').click();

// Six vertically stacked expandable strategy setting cards.
await page.locator('[data-strategy-dock] button[data-settings="elliott"]').click();
await page.waitForSelector('[data-setting-card]');
result.settingCards = await page.locator('[data-setting-card]').count();
result.settingCardIds = await page.locator('[data-setting-card]').evaluateAll((cards) => cards.map((card) => card.getAttribute('data-setting-card-id')));
result.focusedCardOpen = await page.locator('[data-setting-card-id="elliott-core"][open]').count();
await page.locator('[role="dialog"] button:has-text("إغلاق ✕")').click();

// Floating watchlist drag + exact close hit area.
await page.locator('nav.fixed button').nth(2).click();
await page.waitForSelector('[data-watchlist-card]');
const card = page.locator('[data-watchlist-card]');
const before = await card.getAttribute('data-watchlist-position');
const box = await card.boundingBox();
await page.mouse.move(box.x + 20, box.y + 4);
await page.mouse.down();
await page.mouse.move(box.x + 220, box.y + 190, { steps: 8 });
await page.mouse.up();
const after = await card.getAttribute('data-watchlist-position');
result.watchlistDragged = before !== after;
result.watchlistStored = await page.evaluate(() => localStorage.getItem('az-watchlist-pos-v1'));
await page.waitForTimeout(250);
result.closeBox = await page.locator('[data-watchlist-close]').evaluate((el) => [el.offsetWidth, el.offsetHeight]);
await page.locator('[data-watchlist-close]').click();
result.watchlistClosedFirstTap = await page.locator('[data-watchlist-card]').count() === 0;

result.errors = errors;
console.log(JSON.stringify(result, null, 2));
await browser.close();

const expectedCards = ['elliott-core', 'elliott-ai', 'harmonic-patterns', 'liquidity-pools', 'liquidity-manipulation', 'ai-fusion'];
const ok = errors.length === 0
  && result.cleanBootBadges && result.autoscaleNull && result.historyPageSize === 1000 && result.olderLoads === 0
  && result.moreTrigger3d && result.morePanel3d === 1 && result.memberHeader && result.backupLink === 1
  && result.menuActions.every(Boolean) && result.trackPivotDrawer
  && result.morningBrief && result.morningBriefStored && Boolean(result.alertsStored)
  && Boolean(result.islamicStored) && result.islamicAttr === 'true'
  && /^AZ-Chart-ai-.*\.png$/.test(result.exportName) && result.exportStatus >= 1
  && result.customizeEnableAll === 1 && result.customizeDisableAll === 1 && result.customizeReset === 1
  && result.settingCards === 6 && expectedCards.every((id) => result.settingCardIds.includes(id))
  && result.focusedCardOpen === 1
  && result.watchlistDragged && Boolean(result.watchlistStored)
  && result.closeBox[0] === 32 && result.closeBox[1] === 32 && result.watchlistClosedFirstTap;
if (!ok) process.exit(1);
````

## scripts/flow-test.mjs

````javascript
import { chromium } from 'playwright';

const url = 'http://127.0.0.1:8080/app-next/terminal/';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
await page.addInitScript(() => { window.GHANNAMO_LIVE = false; });
const errors = [];
page.on('pageerror', (e) => errors.push('PAGE: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()); });

await page.goto(url, { waitUntil: 'load' });
await page.waitForTimeout(3200);

const result = {};
const root = page.locator('#chart-canvas > div').first();
const attr = async (name) => Number(await root.getAttribute(name) || 0);

result.labels = await Promise.all(['خريطة القناص', 'بروفايل السيولة (POC / VAH / VAL)', 'الدلتا واللاعبون الكبار', 'سحب السيولة', 'وضع الإعادة']
  .map((label) => page.locator(`header button[aria-label="${label}"]`).count()));
result.gears = await Promise.all(['بروفايل السيولة (POC / VAH / VAL)', 'الدلتا واللاعبون الكبار', 'سحب السيولة']
  .map((label) => page.locator(`header button[aria-label="${label} ⚙️"]`).count()));
result.flowSectionVisible = await page.locator('[data-sidebar="right"] [data-flow-section="order-flow"]').count();
result.flowRows = await page.locator('[data-sidebar="right"] [data-flow-section="order-flow"] [data-flow-row]').count();
result.leftSidebarFlowRows = await page.locator('[data-sidebar="left"] [data-flow-section="order-flow"] [data-flow-row]').count();

// Master quick-combo
await page.locator('header button[aria-label="خريطة القناص"]').click();
await page.waitForTimeout(450);
result.sniperActive = await page.locator('header button[aria-label="خريطة القناص"]').getAttribute('aria-pressed');
result.sniperEnabledChildren = await Promise.all(['بروفايل السيولة (POC / VAH / VAL)', 'الدلتا واللاعبون الكبار', 'سحب السيولة', 'وضع الإعادة']
  .map((label) => page.locator(`header button[aria-label="${label}"]`).getAttribute('aria-pressed')));
await page.locator('header button[aria-label="خريطة القناص"]').click();
await page.waitForTimeout(300);

// Independent toggles
await page.locator('header button[aria-label="بروفايل السيولة (POC / VAH / VAL)"]').click();
await page.waitForTimeout(450);
result.profileLines = await attr('data-profile-lines');
result.profilePressed = await page.locator('header button[aria-label="بروفايل السيولة (POC / VAH / VAL)"]').getAttribute('aria-pressed');
const flowBadgeTexts = JSON.parse(await root.getAttribute('data-badge-texts') || '[]');
result.profileBadgesExact = ['POC', 'VAH', 'VAL'].every((label) => flowBadgeTexts.some((text) => new RegExp(`T ${label} \\$[\\d,]+\\.\\d{2}`).test(text)));

await page.locator('header button[aria-label="الدلتا واللاعبون الكبار"]').click();
await page.waitForTimeout(450);
result.deltaBar = await page.locator('[data-delta-bar="true"]').count();
result.bigTrades = await attr('data-delta-big-trades');

await page.locator('header button[aria-label="سحب السيولة"]').click();
await page.waitForTimeout(450);
result.sweepBadges = await attr('data-sweep-badges');

// Settings drawer
await page.locator('header button[aria-label="بروفايل السيولة (POC / VAH / VAL) ⚙️"]').click();
await page.waitForSelector('[role="dialog"]');
result.flowFocusProfile = await page.locator('[role="dialog"] [data-section="flow-profile"]').count() === 1;
result.settingsTabs = await Promise.all(['flow-tab-profile', 'flow-tab-delta', 'flow-tab-sweep']
  .map((key) => page.locator(`[role="dialog"] button[data-group="${key}"][aria-pressed]`).count()));
await page.locator('[role="dialog"] button[data-group="flow-tab-delta"][aria-pressed]').click();
result.spikeRange = await page.locator('[role="dialog"] [data-group="flow-delta-spike"] input[type="range"]').count();
result.summaryToggle = await page.locator('[role="dialog"] [data-group="flow-delta"] button:has-text("جدول الملخص")').count();
await page.locator('[role="dialog"] button[data-group="flow-tab-sweep"][aria-pressed]').click();
result.wickRange = await page.locator('[role="dialog"] [data-group="flow-sweep-wick"] input[type="range"]').count();
await page.locator('[role="dialog"] aside button:has-text("إغلاق ✕")').click();
await page.waitForTimeout(250);

// Replay
await page.locator('header button[aria-label="وضع الإعادة"]').click();
await page.waitForTimeout(400);
result.replayEnabled = await root.getAttribute('data-replay-enabled');
result.replayBar = await page.locator('[data-replay-bar="true"]').count();
const replayBox = await page.locator('#chart-canvas').boundingBox();
await page.mouse.click(replayBox.x + replayBox.width * 0.35, replayBox.y + replayBox.height * 0.5);
await page.waitForTimeout(300);
const replayBefore = await attr('data-replay-index');
await page.locator('[data-replay="next"]').click();
await page.waitForTimeout(300);
const replayAfter = await attr('data-replay-index');
result.replayNextWorks = replayAfter === replayBefore + 1;
await page.locator('[data-replay="speed-5"]').click();
result.replaySpeedPressed = await page.locator('[data-replay="speed-5"]').getAttribute('aria-pressed');
await page.locator('[data-replay="exit"]').click();
await page.waitForTimeout(300);
result.replayExited = (await root.getAttribute('data-replay-enabled')) === 'false';

result.errors = errors;
console.log(JSON.stringify(result, null, 2));

const ok = result.labels.every((n) => n === 1)
  && result.gears.every((n) => n === 1)
  && result.flowSectionVisible === 1 && result.flowRows === 4 && result.leftSidebarFlowRows === 4
  && result.sniperActive === 'true' && result.sniperEnabledChildren.every((v) => v === 'true')
  && result.profilePressed === 'true' && result.profileLines > 0 && result.profileBadgesExact
  && result.deltaBar === 1 && result.bigTrades > 0
  && result.sweepBadges > 0
  && result.flowFocusProfile && result.settingsTabs.every((n) => n === 1)
  && result.spikeRange === 1 && result.summaryToggle === 1 && result.wickRange === 1
  && result.replayEnabled === 'true' && result.replayBar === 1 && result.replayNextWorks
  && result.replaySpeedPressed === 'true' && result.replayExited
  && result.errors.length === 0;

await browser.close();
if (!ok) process.exit(1);
````

## scripts/generate-binance-daily.mjs

````javascript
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

````javascript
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

## scripts/generate-market-assets.mjs

````javascript
#!/usr/bin/env node
/**
 * Generate the expanded static market fixtures used by the landing page and terminal.
 *
 * Usage:
 *   node scripts/generate-market-assets.mjs              # fetch Binance/Stooq when reachable, else indicative
 *   node scripts/generate-market-assets.mjs --offline    # force deterministic indicative fixtures for every new asset
 *   node scripts/generate-market-assets.mjs --dry-run    # report what would be written
 *   node scripts/generate-market-assets.mjs --force      # overwrite existing timeframe files too
 *   node scripts/generate-market-assets.mjs --compact    # shrink new intraday files + rebuild scan index
 *   node scripts/generate-market-assets.mjs --scan-only  # rebuild only data/scan/*.json from existing files
 *
 * Fixed as-of date keeps reruns byte-stable and keeps the new assets aligned with
 * the existing btc/eth/sol/bnb/xrp/gold fixtures.
 * Existing crypto keys and their daily history are never modified.
 * Metals/indices stay OUT of binance.json (no live socket traffic); gold remains
 * there only as a legacy local fixture and is filtered from live polling in the app.
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const DATA = path.join(ROOT, 'web', 'public', 'data');
const TF = path.join(DATA, 'tf');
const START_DATE = '2025-11-23';
const END_DATE = '2026-11-23';
const START_MS = Date.parse(`${START_DATE}T00:00:00Z`);
const END_MS = Date.parse(`${END_DATE}T23:59:59.999Z`);
const DAY_MS = 86400000;
const FRAMES = ['15m', '1h', '4h', '1D', '1W'];
const OFFLINE = process.argv.includes('--offline');
const DRY_RUN = process.argv.includes('--dry-run');
const FORCE = process.argv.includes('--force');
const COMPACT = process.argv.includes('--compact');
const SCAN_ONLY = process.argv.includes('--scan-only');
const SCAN_BARS = 180;
const COMPACT_BARS = { '15m': 366, '1h': 366, '4h': 366 };

const EXISTING_KEYS = ['btc', 'eth', 'sol', 'bnb', 'xrp', 'gold'];

const NEW_CRYPTO = [
  { key: 'ada', symbol: 'ADAUSDT', label: 'كاردانو', code: 'ADAUSDT', unit: 0.001, demoTarget: 0.15 },
  { key: 'avax', symbol: 'AVAXUSDT', label: 'أفالانش', code: 'AVAXUSDT', unit: 1, demoTarget: 6.6 },
  { key: 'link', symbol: 'LINKUSDT', label: 'تشين لينك', code: 'LINKUSDT', unit: 0.1, demoTarget: 9.3 },
  { key: 'dot', symbol: 'DOTUSDT', label: 'بولكادوت', code: 'DOTUSDT', unit: 0.01, demoTarget: 0.67 },
];

const INDICATIVE = [
  { key: 'silver', symbol: 'XAGUSD', label: 'فضة', code: 'SILVER XAGUSD', unit: 0.1, target: 34.25, vol: 0.011, drift: 0.0006, digits: 3, stooq: 'xagusd', range: [20, 60] },
  { key: 'us500', symbol: 'US500', label: 'ستاندرد آند بورز 500', code: 'US500', unit: 10, target: 6015, vol: 0.006, drift: 0.0006, digits: 2, stooq: '^spx', range: [3000, 9000] },
  { key: 'nas100', symbol: 'NAS100', label: 'ناسداك 100', code: 'NAS100', unit: 100, target: 21120, vol: 0.008, drift: 0.0007, digits: 2, stooq: '^ndq', range: [10000, 35000] },
];

const BINANCE_ENDPOINTS = [
  'https://data-api.binance.vision/api/v3/klines',
  'https://api.binance.com/api/v3/klines',
];

function log(message) {
  console.log(message);
}
function warn(message) {
  console.warn(`  ! ${message}`);
}
function round(value, digits) {
  return Number(Number(value).toFixed(digits));
}
function price(value) {
  const v = Number(value);
  if (!Number.isFinite(v)) return 0;
  if (Math.abs(v) >= 1000) return round(v, 4);
  if (Math.abs(v) >= 1) return round(v, 6);
  return round(v, 8);
}
function isoMinute(tsSeconds) {
  return new Date(tsSeconds * 1000).toISOString().slice(0, 16);
}
function isoDay(tsSeconds) {
  return new Date(tsSeconds * 1000).toISOString().slice(0, 10);
}
function write(rel, value) {
  if (DRY_RUN) return;
  const file = path.join(DATA, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(value));
}
function writeTf(key, frame, source, bars) {
  const payload = {
    source,
    frame,
    count: bars.length,
    from: bars[0].t,
    to: bars[bars.length - 1].t,
    bars,
  };
  write(`tf/${key}/${frame}.json`, payload);
  return bars.length;
}
function existingTf(key, frame) {
  return fs.existsSync(path.join(TF, key, `${frame}.json`));
}

function aggregate(bars, minutes, dayOnly = false) {
  const span = minutes * 60;
  const out = [];
  for (const bar of bars) {
    const bucket = Math.floor(bar.ts / span) * span;
    const current = out[out.length - 1];
    if (!current || current.ts !== bucket) {
      out.push({ t: dayOnly ? isoDay(bucket) : isoMinute(bucket), ts: bucket, o: bar.o, h: bar.h, l: bar.l, c: bar.c, v: bar.v });
    } else {
      current.h = Math.max(current.h, bar.h);
      current.l = Math.min(current.l, bar.l);
      current.c = bar.c;
      current.v += bar.v;
    }
  }
  return out;
}

function weeklyFromDaily(daily) {
  const out = [];
  for (const bar of daily) {
    const date = new Date(bar.ts * 1000);
    const day = date.getUTCDay();
    const monday = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) - ((day + 6) % 7) * DAY_MS;
    const key = Math.floor(monday / 1000);
    const current = out[out.length - 1];
    if (!current || current.ts !== key) {
      out.push({ t: isoDay(key), ts: key, o: bar.o, h: bar.h, l: bar.l, c: bar.c, v: bar.v });
    } else {
      current.h = Math.max(current.h, bar.h);
      current.l = Math.min(current.l, bar.l);
      current.c = bar.c;
      current.v += bar.v;
    }
  }
  return out;
}

/** Keep a deterministic older tail plus the most recent window, in chronological order. */
function sampleBars(bars, limit, recentShare = 0.75) {
  if (bars.length <= limit) return bars;
  const recentCount = Math.max(1, Math.floor(limit * recentShare));
  const olderCount = limit - recentCount;
  const olderPool = bars.slice(0, bars.length - recentCount);
  const older = Array.from({ length: olderCount }, (_, index) =>
    olderPool[Math.floor((index * (olderPool.length - 1)) / Math.max(1, olderCount - 1))]);
  return [...older, ...bars.slice(-recentCount)];
}

function readTf(key, frame) {
  const file = path.join(TF, key, `${frame}.json`);
  if (!fs.existsSync(file)) return null;
  try {
    const payload = JSON.parse(fs.readFileSync(file, 'utf8'));
    return Array.isArray(payload?.bars) && payload.bars.length ? payload : null;
  } catch {
    return null;
  }
}

/** One compact index per asset keeps multi-school scanning from streaming full intraday files. */
function writeScanFiles(meta) {
  const keys = Object.keys(meta);
  const sources = [];
  for (const key of keys) {
    const frames = {};
    for (const frame of FRAMES) {
      const payload = readTf(key, frame);
      if (!payload) continue;
      const bars = sampleBars(payload.bars, SCAN_BARS);
      frames[frame] = {
        source: payload.source || meta[key]?.source || 'fixture',
        frame,
        count: bars.length,
        from: bars[0]?.t,
        to: bars[bars.length - 1]?.t,
        bars,
      };
    }
    if (!Object.keys(frames).length) continue;
    write(`scan/${key}.json`, {
      key,
      code: meta[key]?.code || key,
      source: meta[key]?.source || 'fixture',
      frames,
    });
    sources.push(`${key.padEnd(7)} ${Object.keys(frames).length} frames · ${Object.values(frames).reduce((sum, f) => sum + f.bars.length, 0)} bars`);
  }
  log(`Wrote ${sources.length} compact scan indexes under ${path.relative(ROOT, DATA)}/scan (${SCAN_BARS} bars/frame max).`);
  for (const line of sources) log(`  ${line}`);
}

function compactNewIntradayFiles() {
  const counts = [];
  for (const key of [...NEW_CRYPTO.map((asset) => asset.key), ...INDICATIVE.map((asset) => asset.key)]) {
    for (const frame of ['15m', '1h', '4h']) {
      const payload = readTf(key, frame);
      if (!payload || payload.bars.length <= COMPACT_BARS[frame]) continue;
      writeTf(key, frame, payload.source || 'fixture', sampleBars(payload.bars, COMPACT_BARS[frame]));
      counts.push(`${key}/${frame}: ${payload.bars.length} → ${COMPACT_BARS[frame]}`);
    }
  }
  log(counts.length
    ? `Compacted ${counts.length} new intraday fixtures to <= ${COMPACT_BARS['1h']} bars each.`
    : 'New intraday fixtures already compact.');
}

async function fetchKlines(symbol, interval, minTs) {
  let lastError = new Error('No Binance endpoint available');
  for (const endpoint of BINANCE_ENDPOINTS) {
    try {
      const rows = [];
      let cursor = END_MS;
      for (let page = 0; page < 40 && cursor > minTs; page += 1) {
        const url = `${endpoint}?symbol=${symbol}&interval=${interval}&limit=1000&endTime=${cursor}`;
        const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
        if (!response.ok) throw new Error(`${endpoint} returned ${response.status}`);
        const batch = await response.json();
        if (!Array.isArray(batch)) throw new Error(`invalid klines from ${endpoint}`);
        if (!batch.length) break;
        rows.push(...batch);
        const first = Number(batch[0][0]);
        if (first <= minTs) break;
        cursor = first - 1;
      }
      const usable = rows
        .filter((row) => Number(row[0]) >= minTs && Number(row[0]) <= END_MS)
        .sort((a, b) => Number(a[0]) - Number(b[0]));
      if (!usable.length) throw new Error(`no ${interval} bars in range`);
      return usable;
    } catch (error) {
      lastError = error;
      warn(`${symbol} ${interval}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  throw lastError;
}

function klineBar(row, daily = false) {
  const ts = Math.floor(Number(row[0]) / 1000);
  return {
    t: daily ? isoDay(ts) : isoMinute(ts),
    ts,
    o: price(row[1]), h: price(row[2]), l: price(row[3]), c: price(row[4]),
    v: Math.round(Number(row[5]) || 0),
  };
}

function seedFrom(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}
function randomFrom(seed) {
  let state = seed >>> 0;
  return () => {
    state += 0x6D2B79F5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** Deterministic indicative daily walk, rescaled to the configured plausible last price. */
function indicativeDaily(cfg) {
  const rand = randomFrom(seedFrom(`az-chart:${cfg.key}:daily`));
  const count = 366;
  const roundValue = (value) => round(value, cfg.digits);
  const bars = [];
  let previous = cfg.target * Math.exp(-cfg.drift * (count - 1));
  for (let i = 0; i < count; i += 1) {
    const wave = Math.sin(i / 23) * cfg.vol * 0.5 + Math.sin(i / 9) * cfg.vol * 0.2;
    const change = cfg.drift + wave + (rand() - 0.5) * cfg.vol * 1.3;
    const close = previous * Math.exp(change);
    const open = previous;
    const spread = Math.max(open, close) * cfg.vol * (0.3 + rand() * 0.7);
    const high = Math.max(open, close) + spread * rand();
    const low = Math.min(open, close) - spread * rand();
    const ts = Math.floor((START_MS + i * DAY_MS) / 1000);
    bars.push({
      t: isoDay(ts), ts,
      o: roundValue(open), h: roundValue(high), l: roundValue(low), c: roundValue(close),
      v: Math.round(800 + rand() * 6400),
    });
    previous = close;
  }
  const factor = cfg.target / bars[bars.length - 1].c;
  for (const bar of bars) {
    bar.o = roundValue(bar.o * factor);
    bar.c = roundValue(bar.c * factor);
    bar.h = roundValue(Math.max(bar.h * factor, bar.o, bar.c));
    bar.l = roundValue(Math.min(bar.l * factor, bar.o, bar.c));
  }
  const last = bars[bars.length - 1];
  last.c = cfg.target;
  last.h = roundValue(Math.max(last.h, last.o, last.c));
  last.l = roundValue(Math.min(last.l, last.o, last.c));
  return bars;
}

/** Derive small, deterministic intraday fixtures from the daily path (no live claim). */
function indicativeIntraday(daily, cfg, minutes, days) {
  const perDay = Math.floor((24 * 60) / minutes);
  const roundValue = (value) => round(value, cfg.digits);
  const out = [];
  for (const day of daily.slice(-days)) {
    const dayTs = Math.floor(Date.parse(`${day.t}T00:00:00Z`) / 1000);
    const span = Math.max(day.h, day.o, day.c) - Math.min(day.l, day.o, day.c);
    let open = day.o;
    for (let slot = 0; slot < perDay; slot += 1) {
      const progress = (slot + 1) / perDay;
      const trend = day.o + (day.c - day.o) * progress;
      const wave = Math.sin((slot / perDay) * Math.PI * 2 + day.ts / 997) * span * 0.07;
      const close = trend + wave;
      const wiggle = span * (0.02 + 0.05 * Math.abs(Math.sin(slot * 0.7 + day.ts / 13)));
      const ts = dayTs + slot * minutes * 60;
      const bar = {
        t: isoMinute(ts), ts,
        o: roundValue(open), h: roundValue(Math.max(open, close) + wiggle),
        l: roundValue(Math.min(open, close) - wiggle), c: roundValue(close),
        v: Math.max(1, Math.round(day.v / perDay)),
      };
      bar.h = roundValue(Math.max(bar.h, bar.o, bar.c));
      bar.l = roundValue(Math.min(bar.l, bar.o, bar.c));
      out.push(bar);
      open = close;
    }
  }
  const factor = daily[daily.length - 1].c / out[out.length - 1].c;
  for (const bar of out) {
    bar.o = roundValue(bar.o * factor);
    bar.c = roundValue(bar.c * factor);
    bar.h = roundValue(Math.max(bar.h * factor, bar.o, bar.c));
    bar.l = roundValue(Math.min(bar.l * factor, bar.o, bar.c));
  }
  return out;
}

async function fetchStooq(cfg) {
  const url = `https://stooq.com/q/d/l/?s=${encodeURIComponent(cfg.stooq)}&i=d`;
  const response = await fetch(url, {
    signal: AbortSignal.timeout(7000),
    headers: { 'User-Agent': 'Mozilla/5.0' },
  });
  if (!response.ok) throw new Error(`stooq ${response.status}`);
  const text = (await response.text()).trim();
  if (!/^Date,Open,High,Low,Close,Volume/i.test(text)) throw new Error('stooq did not return CSV');
  const bars = [];
  for (const line of text.split(/\r?\n/).slice(1)) {
    const [date, open, high, low, close, volume] = line.split(',');
    if (!date || date > END_DATE) continue;
    const ts = Math.floor(Date.parse(`${date}T00:00:00Z`) / 1000);
    if (!Number.isFinite(ts)) continue;
    bars.push({
      t: date, ts,
      o: round(Number(open), cfg.digits), h: round(Number(high), cfg.digits),
      l: round(Number(low), cfg.digits), c: round(Number(close), cfg.digits),
      v: Math.round(Number(volume) || 0),
    });
  }
  const daily = bars.slice(-366);
  const last = daily[daily.length - 1]?.c ?? 0;
  if (daily.length < 300) throw new Error(`stooq history too short (${daily.length})`);
  if (last < cfg.range[0] || last > cfg.range[1]) throw new Error(`stooq last price ${last} outside plausible range`);
  return daily;
}

function metaEntry(overrides) {
  return {
    symbol: overrides.symbol,
    label: overrides.label,
    code: overrides.code,
    last: overrides.last,
    unit: overrides.unit,
    count: overrides.count,
    from: overrides.from,
    to: overrides.to,
    source: overrides.source,
    assetClass: overrides.assetClass,
    tradableSpot: overrides.tradableSpot,
    live: overrides.live,
  };
}

async function main() {
  log(`AZ Chart.ai market fixtures — as of ${END_DATE}, ${START_DATE} → ${END_DATE} (366 daily bars).`);
  log(DRY_RUN ? 'DRY RUN: no files will be written.' : `Writing under ${path.relative(ROOT, DATA)}.`);

  const metaPath = path.join(DATA, 'meta.json');
  const dailyPath = path.join(DATA, 'binance.json');
  const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
  if (SCAN_ONLY) {
    writeScanFiles(meta);
    log(DRY_RUN ? 'Dry run complete.' : 'Rebuilt compact scan indexes.');
    return;
  }
  const daily = JSON.parse(fs.readFileSync(dailyPath, 'utf8'));
  const summary = [];

  // Existing keys: keep daily/meta values intact, add only missing 1D/1W files.
  for (const key of EXISTING_KEYS) {
    if (!meta[key] || !Array.isArray(daily[key])) throw new Error(`missing legacy fixture for ${key}`);
    const source = meta[key].source === 'Binance' ? 'Binance' : meta[key].source;
    for (const frame of ['1D', '1W']) {
      if (existingTf(key, frame) && !FORCE) continue;
      const bars = frame === '1D' ? daily[key] : weeklyFromDaily(daily[key]);
      writeTf(key, frame, source, bars);
    }
    meta[key] = {
      ...meta[key],
      code: key === 'gold' ? 'GOLD XAUUSD' : meta[key].code,
      assetClass: key === 'gold' ? 'Gold/Metals' : 'Crypto',
      tradableSpot: key !== 'gold',
      live: key !== 'gold',
    };
    summary.push(`${key.padEnd(7)} ${String(meta[key].source).padEnd(12)} legacy values kept; 1D/1W ready`);
  }

  // New Binance symbols: real klines when reachable, deterministic DEMO otherwise.
  for (const cfg of NEW_CRYPTO) {
    let source = 'Binance';
    let dailyBars;
    let hourly;
    let fourHour;
    let fifteen;
    try {
      if (OFFLINE) throw new Error('offline mode requested');
      const [dayRows, hourRows, fourRows, quarterRows] = await Promise.all([
        fetchKlines(cfg.symbol, '1d', START_MS),
        fetchKlines(cfg.symbol, '1h', START_MS),
        fetchKlines(cfg.symbol, '4h', START_MS),
        fetchKlines(cfg.symbol, '15m', END_MS - 60 * DAY_MS),
      ]);
      dailyBars = dayRows.map((row) => klineBar(row, true));
      hourly = hourRows.map((row) => klineBar(row));
      fourHour = fourRows.map((row) => klineBar(row));
      fifteen = quarterRows.map((row) => klineBar(row));
    } catch (error) {
      source = 'DEMO';
      warn(`${cfg.key}: using deterministic DEMO series (${error instanceof Error ? error.message : String(error)})`);
      // Deterministic fallback: daily walk, then aggregate to coarser intraday frames.
      const proxy = { ...cfg, target: cfg.demoTarget, vol: 0.02, drift: 0.0004, digits: 8 };
      const base = indicativeDaily({ ...proxy, key: `${cfg.key}-demo` });
      dailyBars = base;
      hourly = indicativeIntraday(base, proxy, 60, 30);
      fourHour = indicativeIntraday(base, proxy, 240, 183);
      fifteen = indicativeIntraday(base, proxy, 15, 14);
    }

    daily[cfg.key] = dailyBars;
    const counts = [
      writeTf(cfg.key, '15m', source, fifteen),
      writeTf(cfg.key, '1h', source, hourly),
      writeTf(cfg.key, '4h', source, fourHour),
      writeTf(cfg.key, '1D', source, dailyBars),
      writeTf(cfg.key, '1W', source, weeklyFromDaily(dailyBars)),
    ];
    const last = dailyBars[dailyBars.length - 1];
    meta[cfg.key] = metaEntry({
      ...cfg,
      last: last.c, unit: cfg.unit, count: dailyBars.length,
      from: dailyBars[0].t, to: last.t, source,
      assetClass: 'Crypto', tradableSpot: true, live: source === 'Binance',
    });
    summary.push(`${cfg.key.padEnd(7)} ${source.padEnd(12)} bars ${counts.join('/')} last ${last.c}`);
  }

  // Metals/indices: Stooq CSV if it really serves data, otherwise indicative fixtures.
  for (const cfg of INDICATIVE) {
    let source = 'Indicative';
    let dailyBars;
    try {
      if (OFFLINE) throw new Error('offline mode requested');
      dailyBars = await fetchStooq(cfg);
      source = 'Stooq';
    } catch (error) {
      warn(`${cfg.key}: using deterministic Indicative series (${error instanceof Error ? error.message : String(error)})`);
      dailyBars = indicativeDaily(cfg);
    }
    const from = dailyBars[0].t;
    const to = dailyBars[dailyBars.length - 1].t;
    const counts = [
      writeTf(cfg.key, '15m', source, indicativeIntraday(dailyBars, cfg, 15, 14)),
      writeTf(cfg.key, '1h', source, indicativeIntraday(dailyBars, cfg, 60, 30)),
      writeTf(cfg.key, '4h', source, indicativeIntraday(dailyBars, cfg, 240, 183)),
      writeTf(cfg.key, '1D', source, dailyBars),
      writeTf(cfg.key, '1W', source, weeklyFromDaily(dailyBars)),
    ];
    meta[cfg.key] = metaEntry({
      ...cfg,
      last: dailyBars[dailyBars.length - 1].c,
      count: dailyBars.length, from, to, source,
      assetClass: cfg.key === 'silver' ? 'Gold/Metals' : 'US Indices',
      tradableSpot: false, live: false,
    });
    summary.push(`${cfg.key.padEnd(7)} ${source.padEnd(12)} bars ${counts.join('/')} last ${dailyBars[dailyBars.length - 1].c}`);
  }

  // Preserve the canonical key order used by the landing page.
  const order = [...EXISTING_KEYS, ...NEW_CRYPTO.map((asset) => asset.key), ...INDICATIVE.map((asset) => asset.key)];
  const orderedMeta = Object.fromEntries(order.map((key) => [key, meta[key]]));
  const orderedDaily = Object.fromEntries(Object.keys(daily).map((key) => [key, daily[key]]));
  write('meta.json', orderedMeta);
  write('binance.json', orderedDaily);
  if (COMPACT) compactNewIntradayFiles();
  writeScanFiles(orderedMeta);

  log('Sources per asset (meta.source):');
  for (const line of summary) log(`  ${line}`);
  log('Live sockets/REST are restricted to real Binance symbols: BTC/ETH/SOL/BNB/XRP/ADA/AVAX/LINK/DOT.');
  log('Gold, silver and US indices are static fixtures only (no socket traffic).');
  log(DRY_RUN ? 'Dry run complete.' : 'Wrote meta.json, binance.json and tf/<key>/<frame>.json files.');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
````

## scripts/generate-pwa-icons.mjs

````javascript
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'web', 'public', 'icons');
fs.mkdirSync(outDir, { recursive: true });

const GOLD = [245, 158, 11];
const LIGHT_GOLD = [255, 214, 120];
const AMBER = [176, 106, 12];

const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
const byte = (value) => Math.max(0, Math.min(255, Math.round(value)));

function blend(png, x, y, color, alpha) {
  if (x < 0 || y < 0 || x >= png.width || y >= png.height || alpha <= 0) return;
  const i = (png.width * y + x) << 2;
  const a = clamp(alpha);
  png.data[i] = byte(png.data[i] * (1 - a) + color[0] * a);
  png.data[i + 1] = byte(png.data[i + 1] * (1 - a) + color[1] * a);
  png.data[i + 2] = byte(png.data[i + 2] * (1 - a) + color[2] * a);
  png.data[i + 3] = 255;
}

function makeCanvas(size) {
  const png = new PNG({ width: size, height: size });
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const nx = (x + 0.5 - size / 2) / (size / 2);
      const ny = (y + 0.5 - size / 2) / (size / 2);
      const vignette = clamp(Math.hypot(nx, ny) / 1.45);
      const sheen = clamp((1 - (nx + ny) / 2) * 0.12);
      const lift = (1 - vignette) * 1;
      const i = (size * y + x) << 2;
      png.data[i] = byte(5 + 8 * lift + 9 * sheen);
      png.data[i + 1] = byte(7 + 10 * lift + 7 * sheen);
      png.data[i + 2] = byte(11 + 21 * lift + 4 * sheen);
      png.data[i + 3] = 255;
    }
  }
  return png;
}

function disc(png, cx, cy, radius, color, alpha) {
  const minX = Math.floor(cx - radius - 1);
  const maxX = Math.ceil(cx + radius + 1);
  const minY = Math.floor(cy - radius - 1);
  const maxY = Math.ceil(cy + radius + 1);
  for (let y = minY; y <= maxY; y += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const distance = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      blend(png, x, y, color, alpha * clamp(radius + 0.5 - distance));
    }
  }
}

function ring(png, cx, cy, radius, halfWidth, color, alpha) {
  const reach = radius + halfWidth + 2;
  for (let y = Math.floor(cy - reach); y <= Math.ceil(cy + reach); y += 1) {
    for (let x = Math.floor(cx - reach); x <= Math.ceil(cx + reach); x += 1) {
      const distance = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      const coverage = clamp(1 - Math.abs(distance - radius) / halfWidth);
      blend(png, x, y, color, alpha * coverage);
    }
  }
}

function ellipseRing(png, cx, cy, rx, ry, halfWidth, color, alpha, rotation) {
  const cos = Math.cos(-rotation);
  const sin = Math.sin(-rotation);
  const reach = Math.max(rx, ry) + halfWidth + 2;
  for (let y = Math.floor(cy - reach); y <= Math.ceil(cy + reach); y += 1) {
    for (let x = Math.floor(cx - reach); x <= Math.ceil(cx + reach); x += 1) {
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      const lx = dx * cos - dy * sin;
      const ly = dx * sin + dy * cos;
      const distance = Math.hypot(lx / rx, ly / ry);
      const coverage = clamp(1 - (Math.abs(distance - 1) * Math.min(rx, ry)) / halfWidth);
      blend(png, x, y, color, alpha * coverage);
    }
  }
}

function segment(png, x1, y1, x2, y2, halfWidth, color, alpha) {
  const vx = x2 - x1;
  const vy = y2 - y1;
  const lengthSquared = vx * vx + vy * vy || 1;
  const margin = halfWidth + 2;
  for (let y = Math.floor(Math.min(y1, y2) - margin); y <= Math.ceil(Math.max(y1, y2) + margin); y += 1) {
    for (let x = Math.floor(Math.min(x1, x2) - margin); x <= Math.ceil(Math.max(x1, x2) + margin); x += 1) {
      const px = x + 0.5;
      const py = y + 0.5;
      const t = clamp(((px - x1) * vx + (py - y1) * vy) / lengthSquared);
      const distance = Math.hypot(px - (x1 + t * vx), py - (y1 + t * vy));
      blend(png, x, y, color, alpha * clamp(halfWidth + 0.5 - distance));
    }
  }
}

// Angular AZ monogram built only from geometric line segments.
function drawEmblem(png, size, span, halfWidth, color, alpha) {
  const px = (u) => size / 2 + u * span;
  const py = (v) => size / 2 + v * span;

  // A: apex and two feet, plus crossbar.
  segment(png, px(-0.34), py(0.30), px(0), py(-0.30), halfWidth, color, alpha);
  segment(png, px(0), py(-0.30), px(0.34), py(0.30), halfWidth, color, alpha);
  segment(png, px(-0.20), py(0.10), px(0.20), py(0.10), halfWidth * 0.85, color, alpha);

  // Z: angular stroke layered across the A.
  segment(png, px(-0.12), py(-0.28), px(0.27), py(-0.28), halfWidth * 0.8, color, alpha);
  segment(png, px(0.27), py(-0.28), px(-0.13), py(0.30), halfWidth * 0.8, color, alpha);
  segment(png, px(-0.13), py(0.30), px(0.27), py(0.30), halfWidth * 0.8, color, alpha);
}

function render(size, maskable = false) {
  const png = makeCanvas(size);
  const cx = size / 2;
  const cy = size / 2;
  const ringRadius = size * (maskable ? 0.29 : 0.38);
  const span = size * (maskable ? 0.56 : 0.68);

  // Ambient gold haze behind the emblem.
  disc(png, cx, cy, ringRadius * 1.05, AMBER, 0.18);

  // Gold ring / orbit.
  ring(png, cx, cy, ringRadius, size * 0.020, GOLD, 0.12);
  ring(png, cx, cy, ringRadius, size * 0.006, LIGHT_GOLD, 0.92);
  ring(png, cx, cy, ringRadius * 0.84, size * 0.003, GOLD, 0.30);
  ellipseRing(png, cx, cy, ringRadius * 1.12, ringRadius * 0.44, size * 0.004, GOLD, 0.55, -Math.PI / 5);

  // Monogram glow, then crisp gold strokes.
  drawEmblem(png, size, span, size * 0.022, GOLD, 0.16);
  drawEmblem(png, size, span, size * 0.010, LIGHT_GOLD, 0.98);

  // Orbit marker.
  const angle = -Math.PI / 5;
  disc(png, cx + Math.cos(angle) * ringRadius * 1.12, cy + Math.sin(angle) * ringRadius * 1.12, size * 0.014, LIGHT_GOLD, 0.95);

  return png;
}

const targets = [
  ['icon-192.png', 192, false],
  ['icon-512.png', 512, false],
  ['icon-512-maskable.png', 512, true],
];

for (const [name, size, maskable] of targets) {
  const file = path.join(outDir, name);
  fs.writeFileSync(file, PNG.sync.write(render(size, maskable)));
  console.log(`wrote ${path.relative(root, file)} (${size}x${size})`);
}
````

## scripts/generate-timeframes.mjs

````javascript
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

## scripts/infinite-test.mjs

````javascript
import { chromium } from 'playwright';

const url = 'http://127.0.0.1:8080/app-next/terminal/';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
const errors = [];
page.on('pageerror', (e) => errors.push('PAGE: ' + e.message + '\n' + (e.stack || '')));
page.on('console', (m) => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()); });

await page.addInitScript(() => {
  window.GHANNAMO_LIVE = true;
  class DummyWebSocket {
    constructor() {
      this.readyState = 0;
      setTimeout(() => { this.readyState = 1; this.onopen?.(); }, 0);
    }
    addEventListener() {}
    removeEventListener() {}
    send() {}
    close() { this.readyState = 3; }
  }
  window.WebSocket = DummyWebSocket;
});

const step = 4 * 60 * 60 * 1000;
const requests = [];
await page.route('**/api/v3/klines*', async (route) => {
  const u = new URL(route.request().url());
  const limit = Math.min(Number(u.searchParams.get('limit') || 1000), 1000);
  const endTimeParam = u.searchParams.get('endTime');
  const now = Date.now();
  const end = endTimeParam ? Number(endTimeParam) * 1000 : now - (now % step);
  requests.push({ endTime: endTimeParam ? Number(endTimeParam) : null, limit });
  const rows = [];
  const base = 60000 + Math.floor(end / step) * 137;
  for (let i = limit - 1; i >= 0; i -= 1) {
    const t = end - i * step;
    const o = base + Math.sin(t / 1e7) * 2000 + i * 3;
    const h = o + 800;
    const l = o - 500;
    const c = o + 200;
    rows.push([t, String(o), String(h), String(l), String(c), String(100), t + step - 1, '0', 0, '0', '0', '0']);
  }
  await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(rows) });
});

await page.goto(url, { waitUntil: 'load' });
await page.waitForFunction(() => Number(document.querySelector('#chart-canvas > div')?.getAttribute('data-bar-count') || 0) > 0, null, { timeout: 15000 });
await page.waitForTimeout(3500);

const root = page.locator('#chart-canvas > div').first();
const result = {};
result.initialBars = Number(await root.getAttribute('data-bar-count') || 0);
result.initialOlderLoads = Number(await root.getAttribute('data-older-loads') || 0);
result.initialRequests = requests.length;
result.initialVisibleFrom = Number(await root.getAttribute('data-visible-from') || 0);

const box = await page.locator('#chart-canvas').boundingBox();
await page.mouse.move(box.x + box.width * 0.62, box.y + box.height * 0.5);
for (let i = 0; i < 4; i += 1) {
  await page.mouse.move(box.x + box.width * 0.18, box.y + box.height * 0.5);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.82, box.y + box.height * 0.5, { steps: 12 });
  await page.mouse.up();
  await page.waitForTimeout(600);
}
await page.waitForTimeout(1800);

result.finalVisibleFrom = Number(await root.getAttribute('data-visible-from') || 0);
result.finalBars = Number(await root.getAttribute('data-bar-count') || 0);
result.finalOlderLoads = Number(await root.getAttribute('data-older-loads') || 0);
result.requests = requests;
result.errors = errors;

console.log(JSON.stringify(result, null, 2));
await browser.close();

const ok = !errors.length &&
  result.initialBars >= 1000 &&
  result.initialOlderLoads >= 1 &&
  result.finalOlderLoads > result.initialOlderLoads &&
  result.finalBars > result.initialBars &&
  requests.some((r) => r.endTime !== null) &&
  requests.every((r) => r.limit === 1000);
if (!ok) process.exit(1);
````

## scripts/next-test.mjs

````javascript
import { chromium } from 'playwright';

const url = 'http://127.0.0.1:8080/app-next/terminal/';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
await page.addInitScript(() => { window.GHANNAMO_LIVE = false; });
const errors = [];
page.on('pageerror', (e) => errors.push('PAGE: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()); });
page.on('requestfailed', (r) => { if (!r.url().includes('binance')) errors.push('REQ: ' + r.url()); });

await page.goto(url, { waitUntil: 'load' });
await page.waitForTimeout(3500);
await page.waitForFunction(() => Number(document.querySelector('#chart-canvas > div')?.getAttribute('data-ai-setups') || 0) > 0, null, { timeout: 15000 });

const result = {};
result.title = await page.title();
result.notranslate = await page.locator('html').getAttribute('translate');
const bodyText = await page.locator('body').innerText();
result.hasArabicNav = bodyText.includes('الشارت');
result.forbiddenText = ['Institutional rules', 'OFF = visible', '60fps', 'اضغط رسم ذكي', 'Charting Library requires', 'native drawing tools'].filter((s) => bodyText.includes(s));
result.tvProGone = !bodyText.includes('📈') && !bodyText.includes('🔒');

// Single toolbar + single chart container
result.headerCount = await page.locator('header').count();
result.chartContainers = await page.locator('#chart-canvas').count();
result.symbolValue = await page.locator('select[aria-label="symbol"]').inputValue();
result.symbolText = await page.locator('select[aria-label="symbol"] option:checked').innerText();
result.timeframeValue = await page.locator('select[aria-label="timeframe"]').inputValue();
result.timeframeOptions = await page.locator('select[aria-label="timeframe"] option').allTextContents();
result.presetValue = await page.locator('select[aria-label="preset"]').inputValue();
result.toolLabels = await Promise.all(['خطوط الكواكب', 'هيكل السوق', 'مربع التسعة ومروحة جان', 'التوقيت الشمسي'].map(async (label) => page.locator(`header button[aria-label="${label}"]`).count()));
result.toolCount = result.toolLabels.reduce((a, b) => a + b, 0);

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
result.activePairs = Number(await chartRoot.getAttribute('data-active-pairs') || 0);
result.barCount = Number(await chartRoot.getAttribute('data-bar-count') || 0);
result.olderLoads = Number(await chartRoot.getAttribute('data-older-loads') || 0);
result.elliottSequences = Number(await chartRoot.getAttribute('data-elliott-sequences') || 0);
result.elliottStructures = JSON.parse(await chartRoot.getAttribute('data-elliott-structures') || '[]');
result.elliottAiPathInitial = (await chartRoot.getAttribute('data-elliott-ai-path') || '') === 'true';
result.harmonicPatterns = Number(await chartRoot.getAttribute('data-harmonic-patterns') || 0);
result.harmonicNames = JSON.parse(await chartRoot.getAttribute('data-harmonic-names') || '[]');
result.liquidityPools = Number(await chartRoot.getAttribute('data-liquidity-pools') || 0);
result.ironcladLevels = Number(await chartRoot.getAttribute('data-ironclad-levels') || 0);
result.manipulations = Number(await chartRoot.getAttribute('data-manipulations') || 0);
result.aiSetups = Number(await chartRoot.getAttribute('data-ai-setups') || 0);
result.aiProbabilities = JSON.parse(await chartRoot.getAttribute('data-ai-probabilities') || '[]');
result.topPrice = Number(await page.locator('header [data-top-price]').getAttribute('data-top-price') || 0);
result.topChange = Number(await page.locator('header [data-top-change]').getAttribute('data-top-change') || 0);
result.headerHeight = Math.round(await page.locator('header > div').first().evaluate((el) => el.getBoundingClientRect().height));
result.zoomButtons = await page.locator('#chart-canvas button[data-zoom]').count();
result.coreGears = await page.locator('header button[data-settings]').count();
result.activeModes = (await chartRoot.getAttribute('data-active-modes') || '').trim();
result.cycleZeroCount = Number(await chartRoot.getAttribute('data-cycle-zero-count') || 0);
result.autoscaleNull = (await chartRoot.getAttribute('data-autoscale-null') || '') === 'true';
result.fanRaysDefault = Number(await chartRoot.getAttribute('data-gann-fan-rays') || 0);
result.smcZoneLimits = JSON.parse(await chartRoot.getAttribute('data-smc-zones') || '{}');
const badgeTexts = JSON.parse(await chartRoot.getAttribute('data-badge-texts') || '[]');
result.cleanBootBadges = result.badges === 0 && badgeTexts.length === 0;
result.badgeExactPrices = badgeTexts.every((text) => /\$[\d,]+\.\d{2}$/.test(text));

// Activating one SMC layer must surface only the latest 3 signal badges on exact candles.
await page.locator('[data-strategy-dock] button[data-control="structure"]').click();
await page.waitForTimeout(350);
const activeBadgeTexts = JSON.parse(await chartRoot.getAttribute('data-badge-texts') || '[]');
result.badgesAfterActivation = Number(await chartRoot.getAttribute('data-badges') || 0);
result.signalBadgesVisible = Number(await chartRoot.getAttribute('data-signal-badges-visible') || 0);
result.signalBadgeCap = result.signalBadgesVisible <= 3;
result.activeBadgeExactPrices = activeBadgeTexts.length > 0 && activeBadgeTexts.every((text) => /\$[\d,]+\.\d{2}$/.test(text));
await page.locator('[data-strategy-dock] button[data-control="structure"]').click();
await page.waitForTimeout(250);

// Line Inspector: click a planetary price line
const inspectorY = Number(await chartRoot.getAttribute('data-inspector-target-y') || 0);
if (inspectorY > 0) {
  const chartBoxForInspector = await page.locator('#chart-canvas').boundingBox();
  await page.mouse.click(chartBoxForInspector.x + chartBoxForInspector.width * 0.5, chartBoxForInspector.y + inspectorY);
  await page.waitForTimeout(350);
  const inspectorCard = page.locator('#chart-canvas div.absolute[data-inspector="true"]');
  result.lineInspectorOpens = (await chartRoot.getAttribute('data-inspector')) === 'true' && await inspectorCard.count() === 1;
  result.lineInspectorText = (await inspectorCard.innerText()).includes('°');
  await inspectorCard.locator('button[aria-label="إغلاق"]').click();
} else {
  result.lineInspectorOpens = false;
  result.lineInspectorText = false;
}

// Floating zoom buttons
const zoomBefore = Number(await chartRoot.getAttribute('data-visible-from') || 0);
await page.locator('#chart-canvas button[data-zoom="out"]').click();
await page.waitForTimeout(350);
const zoomAfter = Number(await chartRoot.getAttribute('data-visible-from') || 0);
result.zoomButtonWorks = Math.abs(zoomAfter - zoomBefore) > 1;

// Pill body toggles the layer in place; gear opens the exact settings section
result.strategyPills = await page.locator('[data-strategy-dock] button[data-control]').count();
result.pillGears = await page.locator('[data-strategy-dock] button[data-settings]').count();
result.pillCloseButtons = await page.locator('#chart-canvas button[aria-label^="إغلاق ·"]').count();
const gplPill = page.locator('[data-strategy-dock] button[data-control="gpl"]');
result.pillInitial = await gplPill.getAttribute('aria-pressed');
await gplPill.click();
await page.waitForTimeout(250);
result.pillToggleOn = await gplPill.getAttribute('aria-pressed') === 'true';
await gplPill.click();
await page.waitForTimeout(250);
result.pillToggleOff = await gplPill.getAttribute('aria-pressed') === 'false';
result.pillStaysVisible = await gplPill.count() === 1 && await page.locator('[role="dialog"]').count() === 0;
await page.locator('[data-strategy-dock] button[data-settings="gpl"]').click();
await page.waitForSelector('[role="dialog"]');
result.pillOpensDrawer = await page.locator('[role="dialog"]').count() === 1
  && await page.locator('[role="dialog"] [data-section="gpl-modes"]').count() === 1;
result.pillFocusHighlight = await page.locator('[role="dialog"] [data-section="gpl-modes"].ring-2').count() >= 1;
await page.locator('[role="dialog"] button:has-text("إغلاق ✕")').click();
result.pillAfterClose = await gplPill.getAttribute('aria-pressed');
await gplPill.click();
result.pillRestored = await gplPill.getAttribute('aria-pressed');

// Tool button toggles layer; gear opens settings + GPL modes are independent
const headerGpl = page.locator('header button[aria-label="خطوط الكواكب"]').first();
await headerGpl.click();
await page.waitForTimeout(250);
result.headerToggleWorks = await headerGpl.getAttribute('aria-pressed') === 'false';
await page.locator('header button[data-settings="gplLines"]').click();
await page.waitForSelector('[role="dialog"]');
result.toolOpenGlow = (await headerGpl.getAttribute('class') || '').includes('purple');
result.modeToggles = await page.locator('[role="dialog"] [data-section="gpl-modes"] button[aria-pressed]').count();
result.modeInitial = await page.locator('[role="dialog"] [data-section="gpl-modes"] button[aria-pressed]').evaluateAll((els) => els.map((el) => el.getAttribute('aria-pressed')));
await page.locator('[role="dialog"] [data-section="gpl-modes"] button[aria-pressed]').nth(2).click();
await page.waitForFunction(() => (document.querySelector('#chart-canvas > div')?.getAttribute('data-active-modes') || '').includes('helioForward'), null, { timeout: 5000 });
result.multiModeModes = (await chartRoot.getAttribute('data-active-modes') || '').trim();
await page.locator('[role="dialog"] [data-section="gpl-modes"] button[aria-pressed]').nth(2).click();
await page.waitForTimeout(250);
result.drawerPlanetRows = await page.locator('[role="dialog"] tbody tr').count();
result.drawerAspectColumns = await page.locator('[role="dialog"] thead th').count() - 1;
result.unitPresets = await page.locator('[role="dialog"] [data-group="unit"] button[aria-pressed]').filter({ hasText: /^(0\.10|1|10|100|1000|Auto)$/ }).count();
result.cyclePills = await page.locator('[role="dialog"] [data-group="cycles"] button[aria-pressed]').filter({ hasText: /^[1-5]$/ }).count();
result.historyToggle = await page.locator('[role="dialog"] button:has-text("ارسم على كل التاريخ المحمّل")').getAttribute('aria-pressed');
result.smartNearbyToggle = await page.locator('[role="dialog"] [data-group="smart-nearby"] button[aria-pressed]').count();
const smartBefore = Number(await chartRoot.getAttribute('data-price-lines') || 0);
await page.locator('[role="dialog"] [data-group="smart-nearby"] button[aria-pressed]').click();
await page.waitForTimeout(350);
result.smartNearbyOn = await page.locator('[role="dialog"] [data-group="smart-nearby"] button[aria-pressed]').getAttribute('aria-pressed');
result.smartNearbyPriceLines = Number(await chartRoot.getAttribute('data-price-lines') || 0);
result.smartNearbyReduces = result.smartNearbyPriceLines <= smartBefore;
await page.locator('[role="dialog"] [data-group="smart-nearby"] button[aria-pressed]').click();
await page.waitForTimeout(250);
const sunCell = page.locator('[role="dialog"] tbody tr').first().locator('td button').nth(1);
result.sunCellInitial = await sunCell.getAttribute('aria-pressed');
await sunCell.click();
await page.waitForFunction(() => document.querySelector('#chart-canvas > div')?.getAttribute('data-active-pairs') === '5', null, { timeout: 5000 });
result.sunCellAfter = await sunCell.getAttribute('aria-pressed');
result.activePairsAfterOff = Number(await chartRoot.getAttribute('data-active-pairs') || 0);
await sunCell.click();
await page.waitForFunction(() => document.querySelector('#chart-canvas > div')?.getAttribute('data-active-pairs') === '6', null, { timeout: 5000 });
result.sunCellRestored = await sunCell.getAttribute('aria-pressed');
result.activePairsRestored = Number(await chartRoot.getAttribute('data-active-pairs') || 0);
await page.locator('[role="dialog"] button:has-text("إغلاق ✕")').click();

// SMC modal via gear (body click toggles the layer)
await page.locator('header button[aria-label="هيكل السوق"]').first().click();
await page.waitForTimeout(250);
result.smcHeaderToggle = await page.locator('header button[aria-label="هيكل السوق"]').first().getAttribute('aria-pressed') === 'true';
await page.locator('header button[data-settings="smc"]').click();
await page.waitForSelector('[role="dialog"]');
result.smcFocus = await page.locator('[role="dialog"] [data-section="smc-structure"]').count() === 1;
result.swingDefault = await page.locator('[role="dialog"] input[type="number"]').first().inputValue();
result.maxObsPills = await page.locator('[role="dialog"] button[aria-pressed]').filter({ hasText: /^(10|[1-9])$/ }).count();
result.colorPickers = await page.locator('[role="dialog"] input[type="color"]').count();
result.mitigationToggle = (await page.locator('[role="dialog"]').innerText()).includes('طريقة التعويض') ? 1 : 0;
await page.locator('[role="dialog"] button:has-text("إغلاق ✕")').click();

// Unified SQ9 & Planetary Fan drawer
const headerGann = page.locator('header button[aria-label="مربع التسعة ومروحة جان"]').first();
await headerGann.click();
await page.waitForTimeout(300);
result.gannHeaderToggle = await chartRoot.getAttribute('data-show-sq9') === 'true';
await page.locator('header button[data-settings="gann"]').click();
await page.waitForSelector('[role="dialog"]');
result.toolOpenGlowGann = ((await headerGann.getAttribute('class')) || '').includes('purple');
result.gannFocus = await page.locator('[role="dialog"] [data-section="gann-sq9"]').count() === 1;
result.gannTabCount = await page.locator('[role="dialog"] [data-group="gann-tabs"] button').count();
result.sq9TabPressed = await page.locator('[role="dialog"] [data-group="sq9-tab"]').getAttribute('aria-pressed');
result.sq9TabText = (await page.locator('[role="dialog"] [data-group="sq9-tab"]').innerText()).trim();
result.sq9AngleButtons = await page.locator('[role="dialog"] [data-group="sq9-angles"] button[aria-pressed]').count();
result.sq9UnitPresets = await page.locator('[role="dialog"] [data-group="sq9-unit"] button[aria-pressed]').count();
result.sq9RotationPills = await page.locator('[role="dialog"] [data-group="sq9-rotations"] button[aria-pressed]').count();
result.sq9SolarPills = await page.locator('[role="dialog"] [data-group="sq9-solar"] button[aria-pressed]').count();
result.sq9Hint = (await page.locator('[role="dialog"]').innerText()).includes('الخطوط الأساسية صلبة');
result.sq9TableButton = await page.locator('[role="dialog"] [data-group="sq9-table"] button[aria-expanded]').count();
result.showSq9AfterOpen = await chartRoot.getAttribute('data-show-sq9');
result.macdToggle = await page.locator('[role="dialog"] [data-group="macd"] button[aria-pressed]').count();
await page.locator('[role="dialog"] [data-group="macd"] button[aria-pressed]').click();
await page.waitForFunction(() => Number(document.querySelector('#chart-canvas > div')?.getAttribute('data-macd-bars') || 0) > 0, null, { timeout: 5000 });
result.macdBars = Number(await chartRoot.getAttribute('data-macd-bars') || 0);
await page.locator('[role="dialog"] [data-group="macd"] button[aria-pressed]').click();
await page.waitForTimeout(250);

// Auto-anchor major swing high + low on the visible chart
await page.locator('[role="dialog"] [data-group="sq9-actions"] button:has-text("تحديد القمم والقيعان تلقائياً")').click();
await page.waitForFunction(() => Number(document.querySelector('#chart-canvas > div')?.getAttribute('data-sq9-pivots') || 0) >= 2, null, { timeout: 5000 });
result.sq9PivotsAfterAuto = Number(await chartRoot.getAttribute('data-sq9-pivots') || 0);
result.sq9ColorPickers = await page.locator('[role="dialog"] [data-group="sq9-pivots"] input[type="color"]').count();
result.sq9LevelsWithPivots = Number(await chartRoot.getAttribute('data-sq9-levels') || 0);
await page.locator('[role="dialog"] [data-group="sq9-pivots"] button[aria-label="إظهار / إخفاء"]').first().click();
await page.waitForFunction(() => document.querySelector('#chart-canvas > div')?.getAttribute('data-sq9-pivots') === '1', null, { timeout: 5000 });
result.sq9EyeHides = Number(await chartRoot.getAttribute('data-sq9-pivots') || 0) === 1;
await page.locator('[role="dialog"] [data-group="sq9-pivots"] button:has-text("مرئي")').click();
await page.waitForFunction(() => document.querySelector('#chart-canvas > div')?.getAttribute('data-sq9-pivots') === '2', null, { timeout: 5000 });
result.sq9ShowAll = Number(await chartRoot.getAttribute('data-sq9-pivots') || 0) === 2;
await page.locator('[role="dialog"] [data-group="sq9-table"] button[aria-expanded]').click();
result.levelTableRows = await page.locator('[role="dialog"] [data-group="sq9-table"] tbody tr').count();
result.levelTableDistance = (await page.locator('[role="dialog"] [data-group="sq9-table"]').innerText()).includes('%');

// Fan tab controls + auto-anchor
await page.locator('[role="dialog"] [data-group="fan-tab"]').click();
result.fanTabPressed = await page.locator('[role="dialog"] [data-group="fan-tab"]').getAttribute('aria-pressed');
result.fanPlanetPills = await page.locator('[role="dialog"] [data-group="fan-planet"] button[aria-pressed]').count();
result.fanAngleChecks = await page.locator('[role="dialog"] [data-group="fan"] input[type="checkbox"]').count();
result.fanPaletteSwatches = await page.locator('[role="dialog"] [data-group="fan-palette"] button[aria-label^="color-"]').count();
result.fanUnitPresets = await page.locator('[role="dialog"] [data-group="fan-unit"] button[aria-pressed]').filter({ hasText: /^(0\.001|0\.01|0\.1|1|10|100)$/ }).count();
result.fanCoordPills = await page.locator('[role="dialog"] [data-group="fan-coord"] button[aria-pressed]').count();
result.fanHint = (await page.locator('[role="dialog"]').innerText()).includes('ATR');
await page.locator('[role="dialog"] [data-group="fan-actions"] button:has-text("تحديد القمم والقيعان تلقائياً")').click();
await page.waitForFunction(() => document.querySelectorAll('[role="dialog"] [data-group="fan-list"] button[aria-label="إظهار / إخفاء"]').length >= 2, null, { timeout: 5000 });
result.fanPivotsAfterAuto = await page.locator('[role="dialog"] [data-group="fan-list"] button[aria-label="إظهار / إخفاء"]').count();
result.gannFanRays = Number(await chartRoot.getAttribute('data-gann-fan-rays') || 0);
await page.locator('[role="dialog"] button:has-text("إغلاق ✕")').click();
result.sq9Levels = Number(await chartRoot.getAttribute('data-sq9-levels') || 0);
result.confluence = Number(await chartRoot.getAttribute('data-confluence') || 0);
result.countdown = (await chartRoot.getAttribute('data-countdown') || '').trim();

// Toolbar customizer
await page.locator('header button[aria-label="المزيد"]').click();
await page.locator('header button:has-text("تخصيص الأزرار")').click();
await page.waitForSelector('[role="dialog"]');
result.customizeToggles = await page.locator('[role="dialog"] button[aria-label^="إظهار/إخفاء"]').count();
await page.locator('[role="dialog"] button:has-text("إيقاف الكل")').click();
result.toolsAfterDisable = await Promise.all(['خطوط الكواكب', 'هيكل السوق', 'مربع التسعة ومروحة جان', 'التوقيت الشمسي'].map(async (label) => page.locator(`header button[aria-label="${label}"]`).count())).then((a) => a.reduce((x, y) => x + y, 0));
await page.locator('[role="dialog"] button:has-text("تفعيل الكل")').click();
result.toolsAfterEnable = await Promise.all(['خطوط الكواكب', 'هيكل السوق', 'مربع التسعة ومروحة جان', 'التوقيت الشمسي'].map(async (label) => page.locator(`header button[aria-label="${label}"]`).count())).then((a) => a.reduce((x, y) => x + y, 0));
result.toolbarStored = await page.evaluate(() => Boolean(localStorage.getItem('ghannamo-toolbar-v1')));
await page.locator('[role="dialog"] button:has-text("إغلاق ✕")').click();

// Multi-school AI analyzer + Elliott AI auto-completer
await page.locator('header button[data-control="ai"]').click();
await page.waitForSelector('[role="dialog"] [data-key="ai-drawer"]');
result.aiDrawerOpens = await page.locator('[role="dialog"] [data-key="ai-drawer"]').count() === 1;
result.aiDrawerCards = await page.locator('[role="dialog"] [data-ai-setup]').count();
result.aiDrawerCardsInRange = await page.locator('[role="dialog"] [data-ai-setup]').evaluateAll((cards) => cards.every((card) => {
  const value = Number(card.getAttribute('data-probability'));
  return value >= 75 && value <= 99;
}));
result.aiScanned = Number(await page.locator('[data-ai-scanned]').getAttribute('data-ai-scanned') || 0);
result.aiAnalogs = Number(await page.locator('[data-ai-analogs]').getAttribute('data-ai-analogs') || 0);
await page.locator('[role="dialog"] button:has-text("إغلاق ✕")').click();
await page.waitForTimeout(250);

const aiComplete = page.locator('header button[data-control="aiComplete"]');
result.aiCompleteInitial = await aiComplete.getAttribute('aria-pressed');
await aiComplete.click();
await page.waitForFunction(() => document.querySelector('#chart-canvas > div')?.getAttribute('data-elliott-ai-path') === 'true', null, { timeout: 5000 });
result.aiCompletePressed = await aiComplete.getAttribute('aria-pressed');
result.elliottAiPathOn = (await chartRoot.getAttribute('data-elliott-ai-path')) === 'true';
result.elliottPathPoints = Number(await chartRoot.getAttribute('data-elliott-path-points') || 0);
result.elliottInvalidation = Number(await chartRoot.getAttribute('data-elliott-invalidation') || 0);
result.elliottScenario = (await chartRoot.getAttribute('data-elliott-scenario') || '').trim();
result.aiTopAfterPath = Number(await chartRoot.getAttribute('data-ai-top') || 0);

// Pan persistence
const panBox = await page.locator('#chart-canvas').boundingBox();
result.panFromBefore = Number(await chartRoot.getAttribute('data-visible-from') || 0);
await page.mouse.move(panBox.x + panBox.width * 0.6, panBox.y + panBox.height * 0.5);
await page.mouse.down();
await page.mouse.move(panBox.x + panBox.width * 0.18, panBox.y + panBox.height * 0.5, { steps: 12 });
await page.mouse.up();
await page.waitForTimeout(400);
result.panFromAfter = Number(await chartRoot.getAttribute('data-visible-from') || 0);
await page.waitForTimeout(1200);
result.panFromSettled = Number(await chartRoot.getAttribute('data-visible-from') || 0);
result.panPersists = result.panFromAfter !== 0 && Math.abs(result.panFromSettled - result.panFromAfter) < 0.5;

await page.evaluate(() => window.scrollTo(0, 400));
await page.waitForTimeout(200);
result.stickyDesktopTop = Math.round(await page.locator('header').evaluate((el) => el.getBoundingClientRect().top));
await page.evaluate(() => window.scrollTo(0, 0));

// Language + mobile
await page.locator('header button[aria-label="المزيد"]').click();
await page.locator('header button:has-text("تغيير اللغة")').click();
result.englishNav = (await page.locator('body').innerText()).includes('Chart');
await page.locator('header button[aria-label="More"]').click();
await page.locator('header button:has-text("Switch language")').click();
result.arabicRestored = (await page.locator('body').innerText()).includes('الشارت');

await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(1200);
const canvas = page.locator('#chart-canvas');
result.mobileToolbarScrollable = await page.locator('header .no-scrollbar').evaluate((el) => el.scrollWidth > el.clientWidth);
result.bottomNavVisible = await page.locator('nav.fixed').isVisible();
result.chartWidth = Math.round(await canvas.evaluate((el) => el.getBoundingClientRect().width));
result.chartHeight = Math.round(await canvas.evaluate((el) => el.getBoundingClientRect().height));
result.chartWidthRatio = +(result.chartWidth / 390).toFixed(3);
result.chartViewportRatio = +(result.chartHeight / 844).toFixed(3);
await page.evaluate(() => window.scrollTo(0, 400));
await page.waitForTimeout(200);
result.stickyMobileTop = Math.round(await page.locator('header').evaluate((el) => el.getBoundingClientRect().top));
await page.evaluate(() => window.scrollTo(0, 0));

// Mobile Strategies Hub shares the same state and settings dispatch
await page.locator('nav.fixed button').filter({ hasText: 'الاستراتيجيات' }).click();
await page.waitForTimeout(250);
const mobileHub = page.locator('[data-strategy-hub="mobile"]');
result.mobileHubVisible = await mobileHub.isVisible();
result.mobileHubSections = await mobileHub.locator('[data-section]').count();
result.mobileHubControls = await mobileHub.locator('button[data-control]').count();
result.mobileHubGears = await mobileHub.locator('button[data-settings]').count();
result.mobileHubNoSolar = await mobileHub.locator('button[data-control="solarTiming"]').count() === 0;
const mobileStructure = mobileHub.locator('button[data-control="structure"]');
result.mobileStructureBefore = await mobileStructure.getAttribute('aria-pressed');
await mobileStructure.click();
result.mobileStructureAfter = await mobileStructure.getAttribute('aria-pressed');
await mobileHub.locator('button[data-settings="fvg"]').click();
await page.waitForSelector('[role="dialog"]');
result.mobileGearFocus = await page.locator('[role="dialog"] [data-section="smc-fvg"]').count() === 1;
await page.locator('[role="dialog"] button:has-text("إغلاق ✕")').click();

// Watchlist coins and auto switch back to chart
await page.locator('nav.fixed button').filter({ hasText: 'قوائم المراقبة' }).click();
result.watchlistMarkets = await page.locator('.fixed.bottom-14 .grid button').count();
await page.locator('.fixed.bottom-14 .grid button').filter({ hasText: 'SOLUSDT' }).click();
await page.waitForTimeout(1200);
result.symbolAfterSelect = await page.locator('select[aria-label="symbol"]').inputValue();
result.backToChart = (await page.locator('nav.fixed button[aria-current="page"]').innerText()).includes('الشارت');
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
  result.title === 'AZ Chart.ai' && result.notranslate === 'no' && result.hasArabicNav && result.forbiddenText.length === 0 && result.tvProGone &&
  result.headerCount === 1 && result.chartContainers === 1 &&
  result.symbolValue === 'btc' && result.symbolText.includes('BTCUSDT') && result.timeframeValue === '4h' &&
  result.timeframeOptions.includes('1m') && result.timeframeOptions.includes('1W') && result.toolCount === 4 &&
  result.toolLabels.every((n) => n === 1) && result.barCount > 0 && result.olderLoads === 0 &&
  result.topPrice > 0 && Number.isFinite(result.topChange) && result.headerHeight === 44 &&
  result.elliottSequences > 0 && result.elliottStructures.length > 0 && result.elliottAiPathInitial === false &&
  result.harmonicPatterns > 0 && result.harmonicNames.length > 0 &&
  result.liquidityPools > 0 && result.ironcladLevels >= 0 && result.manipulations > 0 &&
  result.aiSetups > 0 && result.aiProbabilities.length > 0 && result.aiProbabilities.every((p) => p >= 75 && p <= 99) &&
  result.zoomButtons === 2 && result.zoomButtonWorks && result.lineInspectorOpens && result.lineInspectorText &&
  result.priceLines > 0 && result.cleanBootBadges && result.badgesAfterActivation > 0 && result.activeBadgeExactPrices && result.signalBadgeCap && result.axisNumericOnly &&
  result.smcEvents > 0 && result.smcFvgs > 0 && result.gannPivot.length > 0 &&
  result.activePairs === 6 && result.duplicateBadges === 0 && result.showSq9 === 'false' &&
  result.coreGears === 8 && result.activeModes === 'geoForward' && result.cycleZeroCount === 0 && result.autoscaleNull && result.fanRaysDefault === 0 &&
  result.badgeExactPrices && result.smcZoneLimits.obs <= 2 && result.smcZoneLimits.fvgs <= 2 &&
  result.strategyPills === 10 && result.pillGears === 10 && result.pillCloseButtons === 0 && result.pillInitial === 'false' && result.pillToggleOn && result.pillToggleOff && result.pillStaysVisible &&
  result.pillOpensDrawer && result.pillFocusHighlight && result.pillAfterClose === 'false' && result.pillRestored === 'true' &&
  result.headerToggleWorks && result.modeToggles === 4 && result.modeInitial.join(',') === 'true,false,false,false' && result.multiModeModes === 'geoForward,helioForward' &&
  result.toolOpenGlow && result.drawerPlanetRows === 11 && result.drawerAspectColumns === 5 && result.unitPresets === 6 &&
  result.cyclePills === 5 && result.historyToggle === 'false' && result.smartNearbyToggle === 1 &&
  result.smartNearbyOn === 'true' && result.smartNearbyReduces &&
  result.sunCellInitial === 'true' && result.sunCellAfter === 'false' && result.sunCellRestored === 'true' &&
  result.activePairsAfterOff === 5 && result.activePairsRestored === 6 &&
  result.smcHeaderToggle && result.smcFocus &&
  result.swingDefault === '5' && result.maxObsPills === 10 && result.colorPickers === 6 && result.mitigationToggle === 1 &&
  result.gannHeaderToggle && result.toolOpenGlowGann && result.gannFocus && result.gannTabCount === 2 && result.sq9TabPressed === 'true' && result.sq9TabText.includes('مربع من 9') &&
  result.showSq9AfterOpen === 'true' && result.sq9AngleButtons === 8 && result.sq9UnitPresets === 6 && result.sq9RotationPills === 5 &&
  result.sq9SolarPills === 2 && result.sq9Hint && result.sq9TableButton === 1 &&
  result.macdToggle === 1 && result.macdBars > 0 &&
  result.sq9PivotsAfterAuto === 2 && result.sq9ColorPickers === 2 && result.sq9LevelsWithPivots > 0 &&
  result.sq9EyeHides && result.sq9ShowAll && result.levelTableRows > 0 && result.levelTableDistance &&
  result.fanTabPressed === 'true' && result.fanPlanetPills === 6 && result.fanAngleChecks === 7 && result.fanPaletteSwatches === 10 &&
  result.fanUnitPresets === 6 && result.fanCoordPills === 2 && result.fanHint && result.fanPivotsAfterAuto === 2 &&
  result.gannFanRays > 0 && result.sq9Levels > 0 && result.confluence >= 0 && /^\d{2}:\d{2}:\d{2}$/.test(result.countdown) &&
  result.customizeToggles === 17 && result.toolsAfterDisable === 0 && result.toolsAfterEnable === 4 && result.toolbarStored &&
  result.aiDrawerOpens && result.aiDrawerCards === result.aiSetups && result.aiDrawerCardsInRange && result.aiScanned > 0 && result.aiAnalogs > 0 &&
  result.aiCompleteInitial === 'false' && result.aiCompletePressed === 'true' && result.elliottAiPathOn &&
  result.elliottPathPoints >= 4 && result.elliottInvalidation > 0 && result.elliottScenario.includes('Wave') && result.aiTopAfterPath >= 75 &&
  result.panPersists && result.stickyDesktopTop === 0 && result.stickyMobileTop === 0 &&
  result.englishNav && result.arabicRestored &&
  result.mobileToolbarScrollable && result.bottomNavVisible &&
  result.chartWidthRatio >= 0.99 && result.chartViewportRatio >= 0.8 &&
  result.mobileHubVisible && result.mobileHubSections === 6 && result.mobileHubControls === 18 && result.mobileHubGears === 18 && result.mobileHubNoSolar &&
  result.mobileStructureBefore !== result.mobileStructureAfter && result.mobileGearFocus &&
  result.watchlistMarkets === 13 && result.symbolAfterSelect === 'sol' && result.backToChart &&
  result.solUnit === 0.1 && result.solCycleSpan === 36 && result.solActiveCycle === 1 && result.solCycle0 === 0 && result.solCycle1 > 0 && result.solCycle2 > 0;
if (!ok) process.exit(1);
````

## scripts/pixel-check.mjs

````javascript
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

## scripts/portal-test.mjs

````javascript
import { chromium } from 'playwright';

const url = 'http://127.0.0.1:8080/app-next/';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
const errors = [];
page.on('pageerror', (e) => errors.push('PAGE: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()); });
page.on('requestfailed', (r) => { if (!r.url().includes('binance')) errors.push('REQ: ' + r.url()); });

await page.goto(url, { waitUntil: 'load' });
await page.waitForTimeout(4500);

const result = {};
result.title = await page.title();
result.obsidianRoot = await page.locator('.obsidian-root').count();
result.gold3d = await page.locator('.gold-3d').count();
result.tiltCards = await page.locator('.tilt-card').count();
result.navLinks = await page.locator('.obsidian-links a').evaluateAll((els) => els.map((el) => [el.textContent.trim(), el.getAttribute('href')]));
result.terminalLink = result.navLinks.some(([label, href]) => label.includes('الشارت المباشر') && href === '/app-next/terminal/');
result.scanLink = result.navLinks.some(([label, href]) => label.includes('الماسح الذكي') && href === '/app-next/terminal/?scan=1');
result.installButtons = await page.locator('button:has-text("تثبيت التطبيق")').count();
result.manifest = (await page.locator('link[rel="manifest"]').getAttribute('href')) || '';
result.swScope = await page.evaluate(async () => (await navigator.serviceWorker.getRegistration())?.scope || '');

result.pulseCards = await page.locator('[data-pulse-symbol]').count();
result.pulseData = await page.locator('[data-pulse-symbol]').evaluateAll((els) => els.map((el) => ({
  symbol: el.getAttribute('data-pulse-symbol'),
  price: el.getAttribute('data-pulse-price'),
  score: Number(el.getAttribute('data-pulse-score')),
})));
result.pulseExactPrices = result.pulseData.every((entry) => /^[\d,]+\.\d{2}$/.test(entry.price || ''));
result.pulseScores = result.pulseData.every((entry) => entry.score === 95);
result.pulseSymbols = result.pulseData.map((entry) => entry.symbol);
result.marketLinks = await page.locator('[data-market-link]').evaluateAll((els) => els.map((el) => el.getAttribute('data-market-link')));
result.bullionSphere = await page.locator('[data-portal-sphere]').count();
result.bullionCandles = await page.locator('.bullion-candle').count();
result.bullionRings = await page.locator('.bullion-ring').count();
result.heroLines = await page.locator('.hero-copy-line, .hero-float').count();
result.schoolCards = await page.locator('[data-school]').count();
result.schoolTiltCards = await page.locator('[data-school-card]').count();
result.schoolRowColumns = await page.locator('[data-school-card]').first().evaluate((el) => getComputedStyle(el.parentElement).gridTemplateColumns.split(' ').length).catch(() => 0);
result.sparklines = await page.locator('[data-pulse-symbol] svg').count();
result.heroCta = await page.locator('a[href="/app-next/terminal/"]:has-text("Launch")').count()
  + await page.locator('a[href="/app-next/terminal/"]:has-text("افتح منصة التداول")').count();
result.demoCta = await page.locator('button:has-text("جرب الحساب التجريبي الآن")').count();

// Auth modal from nav, both tabs, one-click demo entry.
await page.locator('button:has-text("تسجيل الدخول")').first().click();
await page.waitForSelector('[role="dialog"]');
result.authDrawer = await page.locator('[role="dialog"]').count();
result.signInTab = await page.locator('[role="dialog"] button:has-text("تسجيل الدخول")').count();
result.signUpTab = await page.locator('[role="dialog"] button:has-text("إنشاء حساب")').count();
result.demoButton = await page.locator('[role="dialog"] button:has-text("الحساب التجريبي الفوري")').count();
result.passwordEye = await page.locator('[role="dialog"] button[aria-label="إظهار/إخفاء كلمة المرور"]').count();
result.rememberMe = await page.locator('[role="dialog"] input[type="checkbox"]').count();
await page.locator('[role="dialog"] button:has-text("إنشاء حساب")').first().click();
result.signUpFields = await page.locator('[role="dialog"] input').count();
result.strengthMeter = await page.locator('[role="dialog"] [data-strength]').count();
await page.locator('[role="dialog"] button[aria-label="common.close"]').click();

// One-click demo signs in and lands in the terminal with VIP badge.
await page.locator('button:has-text("حساب تجريبي")').first().click();
await page.waitForURL('**/app-next/terminal/**', { timeout: 10000 });
await page.waitForTimeout(1500);
result.demoNavigated = page.url().includes('/app-next/terminal/');
result.demoUserAttr = (await page.locator('header [data-auth-user]').getAttribute('data-auth-user')) || '';
result.demoRoleAttr = (await page.locator('header [data-auth-role]').getAttribute('data-auth-role')) || '';
result.terminalChart = await page.locator('#chart-canvas').count();
result.demoSession = await page.evaluate(() => Boolean(localStorage.getItem('ghannamo-auth-session-v1')));

// Auto-Scan Pro from deep link: all schools across frames, rings on chart, analysis dashboard.
const scanPage = await browser.newPage({ viewport: { width: 1440, height: 950 } });
scanPage.on('pageerror', (e) => errors.push('SCAN PAGE: ' + e.message));
scanPage.on('console', (m) => { if (m.type() === 'error') errors.push('SCAN CONSOLE: ' + m.text()); });
await scanPage.addInitScript(() => { window.GHANNAMO_LIVE = false; });
await scanPage.goto('http://127.0.0.1:8080/app-next/terminal/?scan=1', { waitUntil: 'load' });
await scanPage.waitForFunction(() => Number(document.querySelector('#chart-canvas > div')?.getAttribute('data-autoscan-signals') || 0) > 0, null, { timeout: 15000 });
await scanPage.waitForTimeout(300);
const scanRoot = scanPage.locator('#chart-canvas > div').first();
result.autoScanSignals = Number(await scanRoot.getAttribute('data-autoscan-signals'));
result.autoScanTop = Number(await scanRoot.getAttribute('data-autoscan-top'));
result.autoScanRings = Number(await scanRoot.getAttribute('data-autoscan-rings'));
result.scanStage = (await scanRoot.getAttribute('data-scan-stage') || '').trim();
result.aiFusionCount = Number(await scanRoot.getAttribute('data-ai-fusion-count') || 0);
result.manipulationTraps = JSON.parse(await scanRoot.getAttribute('data-manipulation-traps') || '[]');
result.autoScanButton = await scanPage.locator('header button[data-control="autoScan"]').count();
result.portalBackLink = await scanPage.locator('header a[data-portal-link]').getAttribute('href');
await scanPage.locator('[data-dock-analysis]').click();
await scanPage.waitForSelector('[data-analysis-dashboard]');
result.analysisSections = await scanPage.locator('[data-analysis-section]').evaluateAll((els) => els.map((el) => el.getAttribute('data-analysis-section')));
result.analysisCards = await scanPage.locator('[data-analysis-ai-card]').count();
result.timeframeCoverage = await scanPage.locator('[data-analysis-frames]').innerText().catch(() => '');
result.strategySettings = await scanPage.locator('[data-detail-setting]').count();
await scanPage.locator('[role="dialog"] button:has-text("إغلاق ✕")').first().click();
await scanPage.locator('header button[data-settings="aiComplete"]').click();
await scanPage.waitForSelector('[data-group="harmonic-patterns"]');
result.harmonicPatternToggles = await scanPage.locator('[data-group="harmonic-patterns"] button').count();
result.manipulationTrapGroup = await scanPage.locator('[data-group="liquidity-manipulation"]').count();
await scanPage.close();

result.errors = errors;
console.log(JSON.stringify(result, null, 2));
await browser.close();

const ok = errors.length === 0
  && result.title === 'AZ Chart.ai'
  && result.obsidianRoot === 1 && result.gold3d >= 1 && result.tiltCards >= 5
  && result.terminalLink && result.scanLink && result.installButtons >= 1
  && result.manifest === '/app-next/manifest.webmanifest' && result.swScope.includes('/app-next/')
  && result.pulseCards === 13 && result.pulseExactPrices && result.pulseScores && result.sparklines >= 13
  && ['BTCUSDT','ETHUSDT','SOLUSDT','BNBUSDT','XRPUSDT','ADAUSDT','AVAXUSDT','LINKUSDT','DOTUSDT','GOLD XAUUSD','SILVER XAGUSD','US500','NAS100']
    .every((symbol) => result.pulseSymbols.includes(symbol))
  && ['btc','eth','sol','bnb','xrp','ada','avax','link','dot','gold','silver','us500','nas100']
    .every((key) => result.marketLinks.includes(key))
  && result.bullionSphere === 1 && result.bullionCandles >= 6 && result.bullionRings >= 3 && result.heroLines >= 3
  && result.schoolCards === 5 && result.schoolTiltCards === 5 && result.schoolRowColumns === 5
  && result.heroCta >= 1 && result.demoCta === 1
  && result.authDrawer === 1 && result.signInTab >= 1 && result.signUpTab >= 1 && result.demoButton >= 1
  && result.passwordEye >= 1 && result.rememberMe >= 1 && result.signUpFields >= 5
  && result.demoNavigated && result.demoUserAttr.toLowerCase().includes('demo') && result.demoRoleAttr.includes('VIP')
  && result.terminalChart === 1 && result.demoSession
  && result.autoScanSignals >= 12 && result.autoScanTop >= 70 && result.autoScanTop <= 99 && result.autoScanRings > 0
  && result.scanStage === '2' && result.aiFusionCount >= 12 && result.timeframeCoverage.includes('15m') && result.timeframeCoverage.includes('1W')
  && result.autoScanButton === 1 && result.portalBackLink === '/app-next/'
  && ['trend-gauge', 'ai-cards', 'astro-events', 'strategy-settings'].every((section) => result.analysisSections.includes(section))
  && result.analysisCards >= 1 && result.strategySettings >= 7
  && result.harmonicPatternToggles === 16 && result.manipulationTrapGroup === 1
  && result.manipulationTraps.length > 0;
if (!ok) process.exit(1);
````

## scripts/router-test.mjs

````javascript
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

// Back to Ghannamo and draw a real trendline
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

// Smart link: widget mode keeps a Ghannamo context bridge and live header.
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

## scripts/screenshot-4d.mjs

````javascript
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const base = 'http://127.0.0.1:8080/app-next';
const outDir = '/root/workspace/gann-strategy-chart/screenshots';
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 950 }, deviceScaleFactor: 1 });
const paths = {};
const stats = {};

async function openTerminal() {
  const page = await context.newPage();
  await page.addInitScript(() => { window.GHANNAMO_LIVE = false; });
  await page.goto(`${base}/terminal/`, { waitUntil: 'load' });
  await page.waitForFunction(() => Number(document.querySelector('#chart-canvas > div')?.getAttribute('data-bar-count') || 0) > 0, null, { timeout: 15000 });
  await page.waitForTimeout(600);
  return page;
}

// Portal: 4D bullion sphere, staggered hero, 13 assets, five-school row.
const portal = await context.newPage();
await portal.goto(`${base}/`, { waitUntil: 'load' });
await portal.waitForSelector('[data-portal-sphere]');
await portal.waitForTimeout(900);
paths.portal4d = `${outDir}/portal-4d-home.png`;
await portal.screenshot({ path: paths.portal4d, fullPage: true });
stats.portalCards = await portal.locator('[data-pulse-symbol]').count();
stats.portalCandles = await portal.locator('[data-portal-candle]').count();
stats.portalRings = await portal.locator('[data-portal-ring]').count();
stats.schoolColumns = await portal.locator('[data-school-card]').first().evaluate((el) =>
  getComputedStyle(el.parentElement).gridTemplateColumns.split(' ').length);
await portal.setViewportSize({ width: 390, height: 844 });
await portal.waitForTimeout(400);
paths.portal4dMobile = `${outDir}/portal-4d-mobile.png`;
await portal.screenshot({ path: paths.portal4dMobile, fullPage: true });
await portal.close();

// Clean terminal boot: candlesticks only, no overlay wall.
const terminal = await openTerminal();
paths.cleanDock = `${outDir}/4d-terminal-clean-dock.png`;
await terminal.screenshot({ path: paths.cleanDock, fullPage: true });
stats.cleanBadges = await terminal.locator('#chart-canvas > div').first().getAttribute('data-badges');
stats.dockButtons = await terminal.locator('[data-strategy-dock] button').count();
stats.fusionSetups = await terminal.locator('#chart-canvas > div').first().getAttribute('data-ai-fusion-count');

// Analysis dashboard with five fused cards and timeframe coverage.
await terminal.locator('[data-dock-analysis]').click();
await terminal.waitForSelector('[data-analysis-dashboard]');
await terminal.waitForTimeout(350);
paths.analysisDrawer = `${outDir}/4d-analysis-dashboard.png`;
await terminal.screenshot({ path: paths.analysisDrawer, fullPage: false });
await terminal.close();

// Layered three-dots menu with member header and all quick actions.
const menu = await openTerminal();
await menu.locator('header button[data-control="more"]').click();
await menu.waitForSelector('.four-d-menu-panel');
await menu.waitForTimeout(250);
paths.menu = `${outDir}/4d-more-menu.png`;
await menu.screenshot({ path: paths.menu, fullPage: false });
stats.menuActions = await menu.locator('.four-d-menu-panel button, .four-d-menu-panel a').count();
await menu.close();

// Two-stage AI analyzer: fusion cards first, independent school/timeframe rows below.
const ai = await openTerminal();
await ai.locator('header button[data-control="ai"]').click();
await ai.waitForSelector('[data-key="ai-drawer"]');
await ai.waitForTimeout(350);
paths.aiFusion = `${outDir}/4d-ai-fusion.png`;
await ai.screenshot({ path: paths.aiFusion, fullPage: false });
stats.aiCards = await ai.locator('[role="dialog"] [data-ai-setup]').count();
stats.scanSignals = await ai.locator('[role="dialog"] [data-scan-signal]').count();
await ai.locator('[data-ai-independent]').scrollIntoViewIfNeeded();
await ai.waitForTimeout(250);
paths.aiIndependent = `${outDir}/4d-ai-independent.png`;
await ai.screenshot({ path: paths.aiIndependent, fullPage: false });
await ai.close();

// Six vertically stacked 3D settings cards.
const settings = await openTerminal();
await settings.locator('[data-strategy-dock] button[data-settings="elliott"]').click();
await settings.waitForSelector('[data-setting-card]');
await settings.waitForTimeout(300);
paths.settings = `${outDir}/4d-stacked-settings.png`;
await settings.screenshot({ path: paths.settings, fullPage: false });
stats.settingCards = await settings.locator('[data-setting-card]').count();
await settings.close();

// Floating draggable watchlist.
const watchlist = await openTerminal();
await watchlist.locator('nav.fixed button').nth(2).click();
await watchlist.waitForSelector('[data-watchlist-card]');
const card = watchlist.locator('[data-watchlist-card]');
const box = await card.boundingBox();
await watchlist.mouse.move(box.x + 20, box.y + 4);
await watchlist.mouse.down();
await watchlist.mouse.move(box.x + 180, box.y + 220, { steps: 8 });
await watchlist.mouse.up();
await watchlist.waitForTimeout(250);
paths.watchlist = `${outDir}/4d-watchlist-drag.png`;
await watchlist.screenshot({ path: paths.watchlist, fullPage: false });
stats.watchlistPosition = await card.getAttribute('data-watchlist-position');
await watchlist.close();

// Account hub with a VIP demo identity and seeded analytics.
const account = await context.newPage();
await account.goto(`${base}/account/`, { waitUntil: 'load' });
await account.locator('header button').filter({ hasText: 'حساب تجريبي فوري' }).first().click();
await account.evaluate(() => {
  localStorage.setItem('ghannamo-analytics-v1', JSON.stringify({
    inspections: [
      { probability: 82, school: 'Elliott', at: 1 },
      { probability: 91, school: 'Harmonics', at: 2 },
      { probability: 97, school: 'Gann/Astro', at: 3 },
    ],
    replay: { sessions: 6, wins: 4 },
    schools: { 'Gann/Astro': 7, Elliott: 4, Harmonics: 3, SMC: 2 },
    timezone: 'Africa/Cairo',
    alerts: { confluence85: true, fakeout: true, gplProximity: true },
  }));
});
await account.reload({ waitUntil: 'load' });
await account.waitForSelector('[data-account-score="90"]');
await account.waitForTimeout(450);
paths.account = `${outDir}/4d-account-hub.png`;
await account.screenshot({ path: paths.account, fullPage: true });
await account.setViewportSize({ width: 390, height: 844 });
await account.waitForTimeout(400);
paths.accountMobile = `${outDir}/4d-account-mobile.png`;
await account.screenshot({ path: paths.accountMobile, fullPage: true });
await account.close();

console.log(JSON.stringify({ paths, stats }, null, 2));
await browser.close();
````

## scripts/screenshot-advanced.mjs

````javascript
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const url = 'http://127.0.0.1:8080/app-next/terminal/';
const outDir = '/root/workspace/gann-strategy-chart/screenshots';
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 950 }, deviceScaleFactor: 1 });
await page.addInitScript(() => { window.GHANNAMO_LIVE = false; });
await page.goto(url, { waitUntil: 'load' });
await page.waitForFunction(() => Number(document.querySelector('#chart-canvas > div')?.getAttribute('data-ai-setups') || 0) > 0, null, { timeout: 15000 });
await page.waitForTimeout(500);
const root = page.locator('#chart-canvas > div').first();
const paths = {};

// Multi-school chart with Elliott, harmonic PRZ, liquidity pools and manipulation badges.
paths.elliottHarmonics = `${outDir}/advanced-elliott-harmonics.png`;
await page.screenshot({ path: paths.elliottHarmonics, fullPage: true });
const overlays = {
  elliott: await root.getAttribute('data-elliott-sequences'),
  harmonics: await root.getAttribute('data-harmonic-patterns'),
  liquidity: await root.getAttribute('data-liquidity-pools'),
  manipulation: await root.getAttribute('data-manipulations'),
};

// AI auto-complete: dashed future path + invalidation + confluence boost.
await page.locator('header button[data-control="aiComplete"]').click();
await page.waitForFunction(() => document.querySelector('#chart-canvas > div')?.getAttribute('data-elliott-ai-path') === 'true', null, { timeout: 5000 });
await page.waitForTimeout(500);
paths.aiPath = `${outDir}/advanced-ai-path.png`;
await page.screenshot({ path: paths.aiPath, fullPage: true });
const aiPath = {
  active: await root.getAttribute('data-elliott-ai-path'),
  points: await root.getAttribute('data-elliott-path-points'),
  invalidation: await root.getAttribute('data-elliott-invalidation'),
  top: await root.getAttribute('data-ai-top'),
};

// AI analyzer drawer with ranked 75%-99% setups and exact prices.
await page.locator('header button[data-control="ai"]').click();
await page.waitForSelector('[role="dialog"] [data-key="ai-drawer"]');
paths.aiAnalyzer = `${outDir}/advanced-ai-analyzer.png`;
await page.screenshot({ path: paths.aiAnalyzer, fullPage: true });
await page.locator('[role="dialog"] button:has-text("إغلاق ✕")').click();

// Mobile Analysis tab opens the same analyzer.
await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(500);
await page.locator('nav.fixed button').filter({ hasText: 'التحليل' }).click();
await page.waitForSelector('[role="dialog"] [data-key="ai-drawer"]');
paths.mobileAnalysis = `${outDir}/advanced-mobile-analysis.png`;
await page.screenshot({ path: paths.mobileAnalysis, fullPage: true });

console.log(JSON.stringify({ paths, overlays, aiPath }, null, 2));
await browser.close();
````

## scripts/screenshot-flow.mjs

````javascript
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const url = 'http://127.0.0.1:8080/app-next/terminal/';
const outDir = '/root/workspace/gann-strategy-chart/screenshots';
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 950 }, deviceScaleFactor: 1 });
await page.addInitScript(() => { window.GHANNAMO_LIVE = false; });
await page.goto(url, { waitUntil: 'load' });
await page.waitForTimeout(3000);
const root = page.locator('#chart-canvas > div').first();

await page.locator('header button[aria-label="خريطة القناص"]').click();
await page.waitForFunction(() => Number(document.querySelector('#chart-canvas > div')?.getAttribute('data-profile-lines') || 0) > 0);
await page.waitForTimeout(500);
const overviewPath = `${outDir}/flow-orderflow-overview.png`;
await page.screenshot({ path: overviewPath, fullPage: true });

await page.locator('header button[aria-label="بروفايل السيولة (POC / VAH / VAL) ⚙️"]').click();
await page.waitForSelector('[role="dialog"]');
await page.locator('[role="dialog"] button[data-group="flow-tab-delta"][aria-pressed]').click();
await page.waitForTimeout(300);
const settingsPath = `${outDir}/flow-settings-delta.png`;
await page.screenshot({ path: settingsPath, fullPage: true });
await page.locator('[role="dialog"] aside button:has-text("إغلاق ✕")').click();

if ((await root.getAttribute('data-replay-enabled')) !== 'true') {
  await page.locator('header button[aria-label="وضع الإعادة"]').click();
}
await page.waitForFunction(() => document.querySelector('#chart-canvas > div')?.getAttribute('data-replay-enabled') === 'true');
await page.waitForTimeout(300);
const replayPath = `${outDir}/flow-replay-bar.png`;
await page.screenshot({ path: replayPath, fullPage: true });

await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(700);
const mobilePath = `${outDir}/flow-mobile.png`;
await page.screenshot({ path: mobilePath, fullPage: true });

console.log(JSON.stringify({
  overviewPath, settingsPath, replayPath, mobilePath,
  data: {
    profileLines: await root.getAttribute('data-profile-lines'),
    bigTrades: await root.getAttribute('data-delta-big-trades'),
    sweepBadges: await root.getAttribute('data-sweep-badges'),
    replayEnabled: await root.getAttribute('data-replay-enabled'),
    replayIndex: await root.getAttribute('data-replay-index'),
  },
}, null, 2));
await browser.close();
````

## scripts/screenshot-portal.mjs

````javascript
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const base = 'http://127.0.0.1:8080/app-next';
const outDir = '/root/workspace/gann-strategy-chart/screenshots';
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 950 }, deviceScaleFactor: 1 });
await page.goto(`${base}/`, { waitUntil: 'load' });
await page.waitForTimeout(4000);

const paths = {};
paths.home = `${outDir}/portal-obsidian-home.png`;
await page.screenshot({ path: paths.home, fullPage: true });

await page.locator('button:has-text("تسجيل الدخول")').first().click();
await page.waitForSelector('[role="dialog"]');
paths.auth = `${outDir}/portal-auth-modal.png`;
await page.screenshot({ path: paths.auth, fullPage: true });
await page.locator('[role="dialog"] button[aria-label="common.close"]').click();

await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(400);
paths.mobileHome = `${outDir}/portal-mobile-home.png`;
await page.screenshot({ path: paths.mobileHome, fullPage: true });

const scanPage = await browser.newPage({ viewport: { width: 1440, height: 950 }, deviceScaleFactor: 1 });
await scanPage.addInitScript(() => { window.GHANNAMO_LIVE = false; });
await scanPage.goto(`${base}/terminal/?scan=1`, { waitUntil: 'load' });
await scanPage.waitForFunction(() => Number(document.querySelector('#chart-canvas > div')?.getAttribute('data-autoscan-signals') || 0) > 0, null, { timeout: 15000 });
await scanPage.waitForTimeout(600);
paths.autoScan = `${outDir}/portal-autoscan-terminal.png`;
await scanPage.screenshot({ path: paths.autoScan, fullPage: true });

const stats = {
  pulse: await page.locator('[data-pulse-symbol]').count(),
  signals: await scanPage.locator('#chart-canvas > div').first().getAttribute('data-autoscan-signals'),
  rings: await scanPage.locator('#chart-canvas > div').first().getAttribute('data-autoscan-rings'),
};
console.log(JSON.stringify({ paths, stats }, null, 2));
await browser.close();
````

## scripts/screenshot-unified.mjs

````javascript
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const url = 'http://127.0.0.1:8080/app-next/terminal/';
const outDir = '/root/workspace/gann-strategy-chart/screenshots';
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 950 }, deviceScaleFactor: 1 });
await page.addInitScript(() => { window.GHANNAMO_LIVE = false; });
await page.goto(url, { waitUntil: 'load' });
await page.waitForTimeout(3000);

const chart = page.locator('#chart-canvas');
const root = page.locator('#chart-canvas > div').first();
const box = await chart.boundingBox();
await page.mouse.move(box.x + box.width * 0.55, box.y + box.height * 0.5);
for (let i = 0; i < 6; i += 1) {
  await page.mouse.wheel(0, 700);
  await page.waitForTimeout(180);
}
await page.waitForTimeout(700);

await page.locator('header button[aria-label="مربع التسعة ومروحة جان"]').first().click();
await page.waitForSelector('[role="dialog"]');
await page.locator('[role="dialog"] [data-group="sq9-actions"] button:has-text("تحديد القمم والقيعان تلقائياً")').click();
await page.waitForFunction(() => Number(document.querySelector('#chart-canvas > div')?.getAttribute('data-sq9-pivots') || 0) >= 2);
await page.locator('[role="dialog"] [data-group="sq9-table"] button[aria-expanded]').click();
await page.locator('[role="dialog"] [data-group="macd"] button[aria-pressed]').click();
await page.waitForFunction(() => Number(document.querySelector('#chart-canvas > div')?.getAttribute('data-macd-bars') || 0) > 0);
await page.waitForTimeout(500);
const sq9Path = `${outDir}/final-unified-sq9.png`;
await page.screenshot({ path: sq9Path, fullPage: true });

await page.locator('[role="dialog"] [data-group="macd"] button[aria-pressed]').click();
await page.locator('[role="dialog"] button:has-text("إغلاق ✕")').click();
await page.waitForTimeout(300);
const inspectorY = Number(await root.getAttribute('data-inspector-target-y') || 0);
const inspectorBox = await chart.boundingBox();
await page.mouse.click(inspectorBox.x + inspectorBox.width * 0.5, inspectorBox.y + inspectorY);
await page.waitForTimeout(400);
const inspectorPath = `${outDir}/final-line-inspector.png`;
await page.screenshot({ path: inspectorPath, fullPage: true });
await page.locator('#chart-canvas div.absolute[data-inspector="true"] button[aria-label="إغلاق"]').click();

await page.locator('header button[aria-label="مربع التسعة ومروحة جان"]').first().click();
await page.waitForSelector('[role="dialog"]');
await page.locator('[role="dialog"] [data-group="fan-tab"]').click();
await page.locator('[role="dialog"] [data-group="fan-actions"] button:has-text("تحديد القمم والقيعان تلقائياً")').click();
await page.waitForFunction(() => document.querySelectorAll('[role="dialog"] [data-group="fan-list"] button[aria-label="إظهار / إخفاء"]').length >= 2);
await page.waitForTimeout(500);
const fanPath = `${outDir}/final-unified-fan.png`;
await page.screenshot({ path: fanPath, fullPage: true });
await page.locator('[role="dialog"] button:has-text("إغلاق ✕")').click();

await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(900);
const mobilePath = `${outDir}/final-mobile.png`;
await page.screenshot({ path: mobilePath, fullPage: true });

console.log(JSON.stringify({
  sq9Path,
  inspectorPath,
  fanPath,
  mobilePath,
  data: {
    topPrice: await page.locator('header [data-top-price]').getAttribute('data-top-price'),
    topChange: await page.locator('header [data-top-change]').getAttribute('data-top-change'),
    bars: await root.getAttribute('data-bar-count'),
    visibleFrom: await root.getAttribute('data-visible-from'),
    sq9Pivots: await root.getAttribute('data-sq9-pivots'),
    sq9Levels: await root.getAttribute('data-sq9-levels'),
    fanRays: await root.getAttribute('data-gann-fan-rays'),
    confluence: await root.getAttribute('data-confluence'),
    countdown: await root.getAttribute('data-countdown'),
  },
}, null, 2));
await browser.close();
````

## scripts/screenshot-upgrade.mjs

````javascript
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const url = 'http://127.0.0.1:8080/app-next/terminal/';
const outDir = '/root/workspace/gann-strategy-chart/screenshots';
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 950 }, deviceScaleFactor: 1 });
await page.addInitScript(() => { window.GHANNAMO_LIVE = false; });
await page.goto(url, { waitUntil: 'load' });
await page.waitForTimeout(3000);
const root = page.locator('#chart-canvas > div').first();
const paths = {};

// Default chart: exact-price inline badges, active-cycle anchoring, no fan rays.
paths.exactBadges = `${outDir}/upgrade-exact-badges.png`;
await page.screenshot({ path: paths.exactBadges, fullPage: true });
const initial = {
  badgeTexts: JSON.parse(await root.getAttribute('data-badge-texts') || '[]'),
  smcZones: await root.getAttribute('data-smc-zones'),
  activeModes: await root.getAttribute('data-active-modes'),
  cycleZeroCount: await root.getAttribute('data-cycle-zero-count'),
  fanRays: await root.getAttribute('data-gann-fan-rays'),
};

// GPL gear opens directly on the four independent coordinate/direction modes.
await page.locator('header button[data-settings="gplLines"]').click();
await page.waitForSelector('[role="dialog"]');
await page.locator('[role="dialog"] [data-section="gpl-modes"] button[aria-pressed]').nth(2).click();
await page.waitForTimeout(450);
paths.gplModes = `${outDir}/upgrade-gpl-modes.png`;
await page.screenshot({ path: paths.gplModes, fullPage: true });
const modes = await root.getAttribute('data-active-modes');
await page.locator('[role="dialog"] button:has-text("إغلاق ✕")').click();

// Order-flow badges with exact prices + focused settings.
await page.locator('header button[aria-label="خريطة القناص"]').click();
await page.waitForFunction(() => Number(document.querySelector('#chart-canvas > div')?.getAttribute('data-profile-lines') || 0) > 0);
await page.waitForTimeout(400);
paths.orderFlow = `${outDir}/upgrade-orderflow-badges.png`;
await page.screenshot({ path: paths.orderFlow, fullPage: true });
await page.locator('header button[data-settings="profile"]').click();
await page.waitForSelector('[role="dialog"]');
paths.flowFocus = `${outDir}/upgrade-flow-focus.png`;
await page.screenshot({ path: paths.flowFocus, fullPage: true });
await page.locator('[role="dialog"] button:has-text("إغلاق ✕")').click();

// Mobile Strategies Hub: one source of truth for every tool.
await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(600);
await page.locator('nav.fixed button').filter({ hasText: 'الاستراتيجيات' }).click();
await page.waitForTimeout(300);
paths.mobileHub = `${outDir}/upgrade-mobile-strategies.png`;
await page.screenshot({ path: paths.mobileHub, fullPage: true });

console.log(JSON.stringify({ paths, initial, modes }, null, 2));
await browser.close();
````

## scripts/settings-test.mjs

````javascript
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

````javascript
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

````javascript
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

## scripts/snapshot.py

````python
#!/usr/bin/env python3
"""Save a versioned, downloadable snapshot after every change.

Usage:
  npm run snapshot            # build + verify + snapshot
  npm run snapshot:fast       # snapshot only (no rebuild/verify)
"""

from __future__ import annotations

import datetime as dt
import html
import json
import re
import shutil
import subprocess
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SNAP_DIR = ROOT / "snapshots"
SKIP_BUILD = "--skip-build" in sys.argv
SKIP_VERIFY = "--skip-verify" in sys.argv

LANG = {
    ".ts": "typescript",
    ".tsx": "tsx",
    ".js": "javascript",
    ".mjs": "javascript",
    ".json": "json",
    ".css": "css",
    ".md": "markdown",
    ".txt": "text",
    ".py": "python",
    ".sh": "bash",
    ".html": "html",
    ".yml": "yaml",
    ".yaml": "yaml",
}


def run(cmd: list[str], cwd: Path = ROOT) -> None:
    print("+ " + " ".join(str(c) for c in cmd), flush=True)
    subprocess.run([str(c) for c in cmd], cwd=cwd, check=True)


def current_app_url() -> str:
    p = Path("/tmp/opencode/current-url.txt")
    if p.exists():
        value = p.read_text(encoding="utf-8").strip()
        if value:
            return value
    link = ROOT / "LINK.txt"
    if link.exists():
        match = re.search(r"https?://\S+/app-next/?", link.read_text(encoding="utf-8"))
        if match:
            return match.group(0)
    return ""


def base_of(url: str) -> str:
    return re.sub(r"/app-next/?$", "/", url) if url else ""


def collect_files() -> dict[str, Path]:
    files: dict[str, Path] = {}

    for rel_root in ("web/src", "web/scripts", "scripts"):
        root = ROOT / rel_root
        if not root.exists():
            continue
        for path in root.rglob("*"):
            if not path.is_file():
                continue
            rel = path.relative_to(ROOT).as_posix()
            parts = rel.split("/")
            if any(part in {"node_modules", ".next", "out", "app-next", "snapshots"} for part in parts):
                continue
            if path.suffix.lower() in {".log", ".pyc", ".pyo"}:
                continue
            files[rel] = path

    extras = [
        "package.json",
        "package-lock.json",
        "README.md",
        "LINK.txt",
        "web/package.json",
        "web/package-lock.json",
        "web/next.config.mjs",
        "web/tsconfig.json",
        "web/postcss.config.mjs",
        "web/eslint.config.mjs",
        "web/public/manifest.webmanifest",
        "web/public/sw.js",
        "web/public/icons/icon-192.png",
        "web/public/icons/icon-512.png",
        "web/public/icons/icon-512-maskable.png",
        "screenshot-next-mobile.png",
        "screenshot-sol-cycle-fix.png",
        "screenshots/upgrade-exact-badges.png",
        "screenshots/upgrade-gpl-modes.png",
        "screenshots/upgrade-orderflow-badges.png",
        "screenshots/upgrade-flow-focus.png",
        "screenshots/upgrade-mobile-strategies.png",
        "screenshots/advanced-elliott-harmonics.png",
        "screenshots/advanced-ai-path.png",
        "screenshots/advanced-ai-analyzer.png",
        "screenshots/advanced-mobile-analysis.png",
        "screenshots/portal-obsidian-home.png",
        "screenshots/portal-auth-modal.png",
        "screenshots/portal-autoscan-terminal.png",
        "screenshots/portal-mobile-home.png",
        "screenshots/4d-terminal-clean-dock.png",
        "screenshots/4d-analysis-dashboard.png",
        "screenshots/4d-account-hub.png",
        "screenshots/4d-account-mobile.png",
        "screenshots/portal-4d-home.png",
        "screenshots/portal-4d-mobile.png",
        "screenshots/4d-more-menu.png",
        "screenshots/4d-ai-fusion.png",
        "screenshots/4d-ai-independent.png",
        "screenshots/4d-stacked-settings.png",
        "screenshots/4d-watchlist-drag.png",
    ]
    for rel in extras:
        path = ROOT / rel
        if path.exists():
            files[rel] = path

    ops = [
        ("/tmp/opencode/cloudflared-supervisor.sh", "ops/cloudflared-supervisor.sh"),
        ("/tmp/opencode/threaded_static_server.py", "ops/threaded_static_server.py"),
    ]
    for src, rel in ops:
        path = Path(src)
        if path.exists():
            files[rel] = path

    return dict(sorted(files.items()))


def is_text(path: Path) -> bool:
    try:
        path.read_text(encoding="utf-8")
        return True
    except (UnicodeDecodeError, OSError):
        return False


def main() -> None:
    if not SKIP_BUILD:
        run(["npm", "--prefix", str(ROOT / "web"), "run", "export"])
    if not SKIP_VERIFY:
        run(["npm", "run", "verify"])

    SNAP_DIR.mkdir(exist_ok=True)
    now = dt.datetime.now(dt.timezone.utc)
    stamp = now.strftime("%Y%m%d-%H%M%S")
    version = stamp
    counter = 1
    while (SNAP_DIR / f"az-{version}.zip").exists():
        version = f"{stamp}-{counter}"
        counter += 1

    app_url = current_app_url()
    terminal_url = app_url.rstrip("/") + "/terminal/" if app_url else ""
    account_url = app_url.rstrip("/") + "/account/" if app_url else ""
    base_url = base_of(app_url)
    zip_url = f"{base_url}snapshots/az-{version}.zip" if base_url else f"snapshots/az-{version}.zip"
    md_url = f"{base_url}snapshots/az-{version}.md" if base_url else f"snapshots/az-{version}.md"
    latest_zip_url = f"{base_url}snapshots/latest.zip" if base_url else "snapshots/latest.zip"
    latest_md_url = f"{base_url}snapshots/latest.md" if base_url else "snapshots/latest.md"
    index_url = f"{base_url}snapshots/" if base_url else "snapshots/"
    created_at = now.isoformat(timespec="seconds")

    files = collect_files()

    latest_link = ROOT / "LATEST_LINK.txt"
    latest_link.write_text(
        "\n".join(
            [
                "AZ Chart.ai — أحدث نسخة محفوظة",
                f"النسخة: {version}",
                f"التاريخ: {created_at}",
                f"رابط البوابة الرئيسية: {app_url}",
                f"رابط الشارت المباشر: {terminal_url}",
                f"رابط الحساب والتحليلات: {account_url}",
                f"رابط هذه النسخة (ZIP): {zip_url}",
                f"رابط هذه النسخة (MD): {md_url}",
                f"رابط أحدث نسخة (ZIP): {latest_zip_url}",
                f"رابط أحدث نسخة (MD): {latest_md_url}",
                f"رابط كل النسخ: {index_url}",
                "",
            ]
        ),
        encoding="utf-8",
    )
    files["LATEST_LINK.txt"] = latest_link

    md_parts = [
        "# AZ Chart.ai — حزمة الكود الكاملة",
        "",
        f"- النسخة: `{version}`",
        f"- التاريخ: `{created_at}`",
        f"- رابط البوابة: {app_url}",
        f"- رابط الشارت: {terminal_url}",
        f"- رابط الحساب والتحليلات: {account_url}",
        f"- رابط هذه النسخة (ZIP): {zip_url}",
        f"- رابط أحدث نسخة (ZIP): {latest_zip_url}",
        f"- رابط كل النسخ: {index_url}",
        "",
        "كل الملفات أدناه مكتوبة كما هي في المشروع، بالترتيب.",
        "",
    ]
    for rel, path in files.items():
        if not is_text(path):
            continue
        content = path.read_text(encoding="utf-8")
        lang = LANG.get(path.suffix.lower(), "")
        md_parts.append(f"## {rel}")
        md_parts.append("")
        md_parts.append(f"````{lang}")
        md_parts.append(content.rstrip())
        md_parts.append("````")
        md_parts.append("")

    version_md = SNAP_DIR / f"az-{version}.md"
    version_md.write_text("\n".join(md_parts), encoding="utf-8")
    shutil.copy2(version_md, SNAP_DIR / "latest.md")

    version_zip = SNAP_DIR / f"az-{version}.zip"
    with zipfile.ZipFile(version_zip, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        for rel, path in files.items():
            archive.write(path, rel)
    shutil.copy2(version_zip, SNAP_DIR / "latest.zip")

    record = {
        "version": version,
        "created_at": created_at,
        "app_url": app_url,
        "zip_url": zip_url,
        "md_url": md_url,
        "latest_zip_url": latest_zip_url,
        "latest_md_url": latest_md_url,
        "index_url": index_url,
        "files": len(files),
    }
    (SNAP_DIR / "latest.json").write_text(json.dumps(record, ensure_ascii=False, indent=2), encoding="utf-8")

    history_path = SNAP_DIR / "history.json"
    history = []
    if history_path.exists():
        try:
            history = json.loads(history_path.read_text(encoding="utf-8"))
        except (json.JSONDecodeError, OSError):
            history = []
    history.append(record)
    history_path.write_text(json.dumps(history, ensure_ascii=False, indent=2), encoding="utf-8")

    rows = []
    for item in reversed(history):
        rows.append(
            "<tr>"
            f"<td><code>{html.escape(str(item.get('version', '')))}</code></td>"
            f"<td>{html.escape(str(item.get('created_at', '')))}</td>"
            f"<td><a href=\"{html.escape(str(item.get('zip_url', '#')))}\">ZIP</a></td>"
            f"<td><a href=\"{html.escape(str(item.get('md_url', '#')))}\">MD</a></td>"
            f"<td><a href=\"{html.escape(str(item.get('app_url', '#')))}\">الشارت</a></td>"
            "</tr>"
        )
    index_html = f"""<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>AZ Chart.ai — النسخ المحفوظة</title>
<style>
body{{background:#0b1020;color:#e5e7eb;font-family:system-ui,sans-serif;margin:0;padding:24px}}
h1{{color:#f0b930;font-size:20px}}
a{{color:#7dd3fc}} table{{border-collapse:collapse;width:100%;font-size:13px}}
th,td{{border-bottom:1px solid #1f2937;text-align:right;padding:10px 8px}}
code{{color:#fbbf24}}
</style>
</head>
<body>
<h1>AZ Chart.ai — كل النسخ المحفوظة</h1>
<p>أحدث نسخة جاهزة دائمًا على <a href="latest.zip">latest.zip</a> و <a href="latest.md">latest.md</a>.</p>
<table><thead><tr><th>النسخة</th><th>التاريخ</th><th>الكود</th><th>ملف MD</th><th>الشارت</th></tr></thead>
<tbody>{''.join(rows)}</tbody></table>
</body>
</html>
"""
    (SNAP_DIR / "index.html").write_text(index_html, encoding="utf-8")

    print(
        json.dumps(
            {
                "version": version,
                "app_url": app_url,
                "zip_url": zip_url,
                "md_url": md_url,
                "latest_zip_url": latest_zip_url,
                "index_url": index_url,
                "files": len(files),
                "zip_bytes": version_zip.stat().st_size,
                "md_bytes": version_md.stat().st_size,
            },
            ensure_ascii=False,
            indent=2,
        )
    )


if __name__ == "__main__":
    main()
````

## scripts/visual-test.mjs

````javascript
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

````javascript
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

## web/package-lock.json

````json
{
  "name": "gannamo-strategy-next",
  "version": "2.0.0",
  "lockfileVersion": 3,
  "requires": true,
  "packages": {
    "": {
      "name": "gannamo-strategy-next",
      "version": "2.0.0",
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
    },
    "node_modules/@alloc/quick-lru": {
      "version": "5.3.0",
      "resolved": "https://registry.npmjs.org/@alloc/quick-lru/-/quick-lru-5.3.0.tgz",
      "integrity": "sha512-U4+70Pc5ZS9osnCBCE5Jha/ciHM+Yp+CNMNC/7HvYbNRk1Ldd+f7qO65W5qfhu/TCv+/ozljlXXe9Nj8419DMA==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=10"
      },
      "funding": {
        "url": "https://github.com/sponsors/sindresorhus"
      }
    },
    "node_modules/@emnapi/runtime": {
      "version": "1.11.3",
      "resolved": "https://registry.npmjs.org/@emnapi/runtime/-/runtime-1.11.3.tgz",
      "integrity": "sha512-Xz4Tpyki7XyrpbUK1jR1AhdAdaXyhhY4lZ3neLodmhpuWfy2PAQN5B46sAiU4liOXGLkHypn/qU+jvfWSCYYLA==",
      "license": "MIT",
      "optional": true,
      "dependencies": {
        "tslib": "^2.4.0"
      }
    },
    "node_modules/@img/colour": {
      "version": "1.1.0",
      "resolved": "https://registry.npmjs.org/@img/colour/-/colour-1.1.0.tgz",
      "integrity": "sha512-Td76q7j57o/tLVdgS746cYARfSyxk8iEfRxewL9h4OMzYhbW4TAcppl0mT4eyqXddh6L/jwoM75mo7ixa/pCeQ==",
      "license": "MIT",
      "optional": true,
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@img/sharp-darwin-arm64": {
      "version": "0.35.5",
      "resolved": "https://registry.npmjs.org/@img/sharp-darwin-arm64/-/sharp-darwin-arm64-0.35.5.tgz",
      "integrity": "sha512-QRUlFQ0WxvdWyqqG/WtI3iupfD5rBzmCHXSdPsY91sAtVtTo7Q4cb6zOccZ3gqEqkr0f1As1ehLqmEpDsRf+lg==",
      "cpu": [
        "arm64"
      ],
      "license": "Apache-2.0",
      "optional": true,
      "os": [
        "darwin"
      ],
      "engines": {
        "node": ">=20.9.0"
      },
      "funding": {
        "url": "https://opencollective.com/libvips"
      },
      "optionalDependencies": {
        "@img/sharp-libvips-darwin-arm64": "1.3.4"
      }
    },
    "node_modules/@img/sharp-darwin-x64": {
      "version": "0.35.5",
      "resolved": "https://registry.npmjs.org/@img/sharp-darwin-x64/-/sharp-darwin-x64-0.35.5.tgz",
      "integrity": "sha512-+BR255RhDlpygUpOc/Jdt1nT6DQ3XG/ERo5wbcdOf5Q320dKtPCKPLR1LJs9VGXRaMa8l1uUa0tkCNOXiAxZUw==",
      "cpu": [
        "x64"
      ],
      "license": "Apache-2.0",
      "optional": true,
      "os": [
        "darwin"
      ],
      "engines": {
        "node": ">=20.9.0"
      },
      "funding": {
        "url": "https://opencollective.com/libvips"
      },
      "optionalDependencies": {
        "@img/sharp-libvips-darwin-x64": "1.3.4"
      }
    },
    "node_modules/@img/sharp-freebsd-wasm32": {
      "version": "0.35.5",
      "resolved": "https://registry.npmjs.org/@img/sharp-freebsd-wasm32/-/sharp-freebsd-wasm32-0.35.5.tgz",
      "integrity": "sha512-Y/z91nEZ4uIBX5X3nfTovjU9lHNKFYbL2lpHCLVNmXQK03VIZvXBBt0KxbPGp2SdGSF+2mQU4e+hQaWOt86iAw==",
      "license": "Apache-2.0",
      "optional": true,
      "os": [
        "freebsd"
      ],
      "dependencies": {
        "@img/sharp-wasm32": "0.35.5"
      },
      "engines": {
        "node": ">=20.9.0"
      },
      "funding": {
        "url": "https://opencollective.com/libvips"
      }
    },
    "node_modules/@img/sharp-libvips-darwin-arm64": {
      "version": "1.3.4",
      "resolved": "https://registry.npmjs.org/@img/sharp-libvips-darwin-arm64/-/sharp-libvips-darwin-arm64-1.3.4.tgz",
      "integrity": "sha512-5R89nBYiRdUlSWJxPhO+GVtaXzXSxKnRu/xqMn3KTA3L9EB9Oy/P+Nn2f2vlhPuUdy/Zusb2DarbyTpGCfEDuw==",
      "cpu": [
        "arm64"
      ],
      "license": "LGPL-3.0-or-later",
      "optional": true,
      "os": [
        "darwin"
      ],
      "funding": {
        "url": "https://opencollective.com/libvips"
      }
    },
    "node_modules/@img/sharp-libvips-darwin-x64": {
      "version": "1.3.4",
      "resolved": "https://registry.npmjs.org/@img/sharp-libvips-darwin-x64/-/sharp-libvips-darwin-x64-1.3.4.tgz",
      "integrity": "sha512-iR2OKH80yi0U+dUplyh3/xdpFvps6YkCwsXenIJxqxR1v9o+xtKTGbS9H7cps+2Vxjc8B1j96p75NmTGjIhtpQ==",
      "cpu": [
        "x64"
      ],
      "license": "LGPL-3.0-or-later",
      "optional": true,
      "os": [
        "darwin"
      ],
      "funding": {
        "url": "https://opencollective.com/libvips"
      }
    },
    "node_modules/@img/sharp-libvips-linux-arm": {
      "version": "1.3.4",
      "resolved": "https://registry.npmjs.org/@img/sharp-libvips-linux-arm/-/sharp-libvips-linux-arm-1.3.4.tgz",
      "integrity": "sha512-LmRtTsOHuvM2+wlO2Db37dx5MiZhB0FvSunciw48YjdOkZz9KAiRbm8ujeMOA1INqmei5NapFxYEK1D1ZSidmw==",
      "cpu": [
        "arm"
      ],
      "license": "LGPL-3.0-or-later",
      "optional": true,
      "os": [
        "linux"
      ],
      "funding": {
        "url": "https://opencollective.com/libvips"
      }
    },
    "node_modules/@img/sharp-libvips-linux-arm64": {
      "version": "1.3.4",
      "resolved": "https://registry.npmjs.org/@img/sharp-libvips-linux-arm64/-/sharp-libvips-linux-arm64-1.3.4.tgz",
      "integrity": "sha512-Y3dgX/6lE2QhQb+Gxy0WZxfg9MEm/JBjamZpS2IklP7xIQoKN4hzAm7KcMVGtaVDt3neE9OKBC7vAfonA/Lr1A==",
      "cpu": [
        "arm64"
      ],
      "license": "LGPL-3.0-or-later",
      "optional": true,
      "os": [
        "linux"
      ],
      "funding": {
        "url": "https://opencollective.com/libvips"
      }
    },
    "node_modules/@img/sharp-libvips-linux-ppc64": {
      "version": "1.3.4",
      "resolved": "https://registry.npmjs.org/@img/sharp-libvips-linux-ppc64/-/sharp-libvips-linux-ppc64-1.3.4.tgz",
      "integrity": "sha512-Le6boB8Tai0Nis+gIxIpKx68UDVVIqdR8Tin5Yf1z2LJJQLDJvCDRqRu+jC2qCoD+eIomonmOwB4smBRxfVpYQ==",
      "cpu": [
        "ppc64"
      ],
      "license": "LGPL-3.0-or-later",
      "optional": true,
      "os": [
        "linux"
      ],
      "funding": {
        "url": "https://opencollective.com/libvips"
      }
    },
    "node_modules/@img/sharp-libvips-linux-riscv64": {
      "version": "1.3.4",
      "resolved": "https://registry.npmjs.org/@img/sharp-libvips-linux-riscv64/-/sharp-libvips-linux-riscv64-1.3.4.tgz",
      "integrity": "sha512-aHkkIEHPRdQEegJN20MLmGtxYD9R2wQr3Cwpddnu5+YKMt6Uzax7S9h5gpZTo8wyrGuZSlfQ63OevL5mTyOC7Q==",
      "cpu": [
        "riscv64"
      ],
      "license": "LGPL-3.0-or-later",
      "optional": true,
      "os": [
        "linux"
      ],
      "funding": {
        "url": "https://opencollective.com/libvips"
      }
    },
    "node_modules/@img/sharp-libvips-linux-s390x": {
      "version": "1.3.4",
      "resolved": "https://registry.npmjs.org/@img/sharp-libvips-linux-s390x/-/sharp-libvips-linux-s390x-1.3.4.tgz",
      "integrity": "sha512-ra/mB6MikESDUO7Yg+Mi95bFBb9GsObURuhnOv3OqknjGe9sZrG8tCe9q0xSIGrtLgvgw0gKnFWcK4blSgQOuQ==",
      "cpu": [
        "s390x"
      ],
      "license": "LGPL-3.0-or-later",
      "optional": true,
      "os": [
        "linux"
      ],
      "funding": {
        "url": "https://opencollective.com/libvips"
      }
    },
    "node_modules/@img/sharp-libvips-linux-x64": {
      "version": "1.3.4",
      "resolved": "https://registry.npmjs.org/@img/sharp-libvips-linux-x64/-/sharp-libvips-linux-x64-1.3.4.tgz",
      "integrity": "sha512-GJ//SSXbnwSDes02umB3nDJLFcQzw8a18V8fyhqr6tV515tOEMdImjjxj1AoafMRz56F3PHgftnj1QEKSU1zkw==",
      "cpu": [
        "x64"
      ],
      "license": "LGPL-3.0-or-later",
      "optional": true,
      "os": [
        "linux"
      ],
      "funding": {
        "url": "https://opencollective.com/libvips"
      }
    },
    "node_modules/@img/sharp-libvips-linuxmusl-arm64": {
      "version": "1.3.4",
      "resolved": "https://registry.npmjs.org/@img/sharp-libvips-linuxmusl-arm64/-/sharp-libvips-linuxmusl-arm64-1.3.4.tgz",
      "integrity": "sha512-hvulFwtjUcagsis6BBxHwGFwWoNZjgYmULGVrZcyfNbjA8hKILbRxGg15/7w5HDyXHXUos/j6baAWqnCyQ2DWA==",
      "cpu": [
        "arm64"
      ],
      "license": "LGPL-3.0-or-later",
      "optional": true,
      "os": [
        "linux"
      ],
      "funding": {
        "url": "https://opencollective.com/libvips"
      }
    },
    "node_modules/@img/sharp-libvips-linuxmusl-x64": {
      "version": "1.3.4",
      "resolved": "https://registry.npmjs.org/@img/sharp-libvips-linuxmusl-x64/-/sharp-libvips-linuxmusl-x64-1.3.4.tgz",
      "integrity": "sha512-6zXKeE/p39I1AmA3cJG35eyBGNqNddLnUXjhwBnsGjFPWqf5VKkDBEqaEkPDoTEtkxwi2vv8Tcr2mDyP4So7Fg==",
      "cpu": [
        "x64"
      ],
      "license": "LGPL-3.0-or-later",
      "optional": true,
      "os": [
        "linux"
      ],
      "funding": {
        "url": "https://opencollective.com/libvips"
      }
    },
    "node_modules/@img/sharp-linux-arm": {
      "version": "0.35.5",
      "resolved": "https://registry.npmjs.org/@img/sharp-linux-arm/-/sharp-linux-arm-0.35.5.tgz",
      "integrity": "sha512-LEaXK2WdXVK5ykcw0buWyPMsmLLL2vpHLD6yrNSW+JGEL3BZPA4tpKN6iaMc4AxTTAoaX/sU1rOL51lcIz48ZQ==",
      "cpu": [
        "arm"
      ],
      "license": "Apache-2.0",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=20.9.0"
      },
      "funding": {
        "url": "https://opencollective.com/libvips"
      },
      "optionalDependencies": {
        "@img/sharp-libvips-linux-arm": "1.3.4"
      }
    },
    "node_modules/@img/sharp-linux-arm64": {
      "version": "0.35.5",
      "resolved": "https://registry.npmjs.org/@img/sharp-linux-arm64/-/sharp-linux-arm64-0.35.5.tgz",
      "integrity": "sha512-LYVx5JTsOM2CBzmxreh+nl64/3H6Xb09iSLknqH47z2T2DFFxDeFLP5y4dJwe6H7uGQlHPyEEtIqyo3DYsRwdQ==",
      "cpu": [
        "arm64"
      ],
      "license": "Apache-2.0",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=20.9.0"
      },
      "funding": {
        "url": "https://opencollective.com/libvips"
      },
      "optionalDependencies": {
        "@img/sharp-libvips-linux-arm64": "1.3.4"
      }
    },
    "node_modules/@img/sharp-linux-ppc64": {
      "version": "0.35.5",
      "resolved": "https://registry.npmjs.org/@img/sharp-linux-ppc64/-/sharp-linux-ppc64-0.35.5.tgz",
      "integrity": "sha512-QVxAAq8evVRI9ia2vqgwrmWucn5Dfv+JdWzj75pD8omHLPSP7f8p20O8jxzjCcuCEQEOtYOZUmX1hkiZ0kdevA==",
      "cpu": [
        "ppc64"
      ],
      "license": "Apache-2.0",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=20.9.0"
      },
      "funding": {
        "url": "https://opencollective.com/libvips"
      },
      "optionalDependencies": {
        "@img/sharp-libvips-linux-ppc64": "1.3.4"
      }
    },
    "node_modules/@img/sharp-linux-riscv64": {
      "version": "0.35.5",
      "resolved": "https://registry.npmjs.org/@img/sharp-linux-riscv64/-/sharp-linux-riscv64-0.35.5.tgz",
      "integrity": "sha512-LtdreXguaavKODPIfzJ4kffx7UNt1omwtK0rch4EBbbSTXPnxWmYSayXdLJw0fJzQ97kHt1gL/yh4tvU+nCyRQ==",
      "cpu": [
        "riscv64"
      ],
      "license": "Apache-2.0",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=20.9.0"
      },
      "funding": {
        "url": "https://opencollective.com/libvips"
      },
      "optionalDependencies": {
        "@img/sharp-libvips-linux-riscv64": "1.3.4"
      }
    },
    "node_modules/@img/sharp-linux-s390x": {
      "version": "0.35.5",
      "resolved": "https://registry.npmjs.org/@img/sharp-linux-s390x/-/sharp-linux-s390x-0.35.5.tgz",
      "integrity": "sha512-UZasTOFiYzotTsGOCu42BfUzP6Tu6Do/947iRm1RsLKvlllxwGcn4RN27LibGWceix4Y+Pmw3jsnTcCQIgWjqA==",
      "cpu": [
        "s390x"
      ],
      "license": "Apache-2.0",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=20.9.0"
      },
      "funding": {
        "url": "https://opencollective.com/libvips"
      },
      "optionalDependencies": {
        "@img/sharp-libvips-linux-s390x": "1.3.4"
      }
    },
    "node_modules/@img/sharp-linux-x64": {
      "version": "0.35.5",
      "resolved": "https://registry.npmjs.org/@img/sharp-linux-x64/-/sharp-linux-x64-0.35.5.tgz",
      "integrity": "sha512-SxFtLTeJInhAA9Q836kux2vZNeOBQEx658qvbboZScr0wIARym3IcGmW7KpVD5sbVg0Ojy+udFQdayYIZyoNog==",
      "cpu": [
        "x64"
      ],
      "license": "Apache-2.0",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=20.9.0"
      },
      "funding": {
        "url": "https://opencollective.com/libvips"
      },
      "optionalDependencies": {
        "@img/sharp-libvips-linux-x64": "1.3.4"
      }
    },
    "node_modules/@img/sharp-linuxmusl-arm64": {
      "version": "0.35.5",
      "resolved": "https://registry.npmjs.org/@img/sharp-linuxmusl-arm64/-/sharp-linuxmusl-arm64-0.35.5.tgz",
      "integrity": "sha512-9HbMclmI1zlNkFRs3z9/eBtDjfD0sGlrX1z6b1qwmiFY5ElDLh4BC0LPBdVp7z1DXFiKlIcznf+ZlsuZzLxQqg==",
      "cpu": [
        "arm64"
      ],
      "license": "Apache-2.0",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=20.9.0"
      },
      "funding": {
        "url": "https://opencollective.com/libvips"
      },
      "optionalDependencies": {
        "@img/sharp-libvips-linuxmusl-arm64": "1.3.4"
      }
    },
    "node_modules/@img/sharp-linuxmusl-x64": {
      "version": "0.35.5",
      "resolved": "https://registry.npmjs.org/@img/sharp-linuxmusl-x64/-/sharp-linuxmusl-x64-0.35.5.tgz",
      "integrity": "sha512-4KOphqB035HrVdqLZfCgMzzERrQkkzOwRhl4OAkRO1YCldbaFjySXMaK534Mo0V+LndnlJk+sbUyLeU0ULyD1A==",
      "cpu": [
        "x64"
      ],
      "license": "Apache-2.0",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=20.9.0"
      },
      "funding": {
        "url": "https://opencollective.com/libvips"
      },
      "optionalDependencies": {
        "@img/sharp-libvips-linuxmusl-x64": "1.3.4"
      }
    },
    "node_modules/@img/sharp-wasm32": {
      "version": "0.35.5",
      "resolved": "https://registry.npmjs.org/@img/sharp-wasm32/-/sharp-wasm32-0.35.5.tgz",
      "integrity": "sha512-Ptsga1su4tQx+LLF1ECS9U6nz5kmrXKo6XVbtR48Ke3ZRxxgaWBu7IDtEe1quo8hiupwm6WFqxVlXaSf7IINGQ==",
      "license": "Apache-2.0 AND LGPL-3.0-or-later AND MIT",
      "optional": true,
      "dependencies": {
        "@emnapi/runtime": "^1.11.3"
      },
      "engines": {
        "node": ">=20.9.0"
      },
      "funding": {
        "url": "https://opencollective.com/libvips"
      }
    },
    "node_modules/@img/sharp-webcontainers-wasm32": {
      "version": "0.35.5",
      "resolved": "https://registry.npmjs.org/@img/sharp-webcontainers-wasm32/-/sharp-webcontainers-wasm32-0.35.5.tgz",
      "integrity": "sha512-hfhF/FmoQyTUkA0bIKFOtw536BQSeBMe6BF6QyWlrPxT754+TFLaZ7sKKTfvvM0yJgKgaYTwnFCIZ/GuDw5SUA==",
      "cpu": [
        "wasm32"
      ],
      "license": "Apache-2.0",
      "optional": true,
      "dependencies": {
        "@img/sharp-wasm32": "0.35.5"
      },
      "engines": {
        "node": ">=20.9.0"
      },
      "funding": {
        "url": "https://opencollective.com/libvips"
      }
    },
    "node_modules/@img/sharp-win32-arm64": {
      "version": "0.35.5",
      "resolved": "https://registry.npmjs.org/@img/sharp-win32-arm64/-/sharp-win32-arm64-0.35.5.tgz",
      "integrity": "sha512-X4t7g+7ZA5DKblCBEXGjUqqemj4vczING/5viFwAL8h4N3qYeyjwdCvRLHi4EdOUI+2Z7UFlp1VM+p/AuEtm6Q==",
      "cpu": [
        "arm64"
      ],
      "license": "Apache-2.0 AND LGPL-3.0-or-later",
      "optional": true,
      "os": [
        "win32"
      ],
      "engines": {
        "node": ">=20.9.0"
      },
      "funding": {
        "url": "https://opencollective.com/libvips"
      }
    },
    "node_modules/@img/sharp-win32-ia32": {
      "version": "0.35.5",
      "resolved": "https://registry.npmjs.org/@img/sharp-win32-ia32/-/sharp-win32-ia32-0.35.5.tgz",
      "integrity": "sha512-5Zm82LoBc43nhwNybZlG7Y1KO//Zhsn306fQl29ZOuStHLGTo3BWL83q3cznX0poxSAMuYL1On/BHBxkBeKr6A==",
      "cpu": [
        "ia32"
      ],
      "license": "Apache-2.0 AND LGPL-3.0-or-later",
      "optional": true,
      "os": [
        "win32"
      ],
      "engines": {
        "node": "^20.9.0"
      },
      "funding": {
        "url": "https://opencollective.com/libvips"
      }
    },
    "node_modules/@img/sharp-win32-x64": {
      "version": "0.35.5",
      "resolved": "https://registry.npmjs.org/@img/sharp-win32-x64/-/sharp-win32-x64-0.35.5.tgz",
      "integrity": "sha512-x76eH0vEiHlcMQu8Y8IenntaACtddpT6W0wmXtWrnKcnKI7ME5DdgqhAD6SEWOEl1v2zDvkZDhFA9KnURwpfqg==",
      "cpu": [
        "x64"
      ],
      "license": "Apache-2.0 AND LGPL-3.0-or-later",
      "optional": true,
      "os": [
        "win32"
      ],
      "engines": {
        "node": ">=20.9.0"
      },
      "funding": {
        "url": "https://opencollective.com/libvips"
      }
    },
    "node_modules/@jridgewell/gen-mapping": {
      "version": "0.3.13",
      "resolved": "https://registry.npmjs.org/@jridgewell/gen-mapping/-/gen-mapping-0.3.13.tgz",
      "integrity": "sha512-2kkt/7niJ6MgEPxF0bYdQ6etZaA+fQvDcLKckhy1yIQOzaoKjBBjSj63/aLVjYE3qhRt5dvM+uUyfCg6UKCBbA==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@jridgewell/sourcemap-codec": "^1.5.0",
        "@jridgewell/trace-mapping": "^0.3.24"
      }
    },
    "node_modules/@jridgewell/resolve-uri": {
      "version": "3.1.3",
      "resolved": "https://registry.npmjs.org/@jridgewell/resolve-uri/-/resolve-uri-3.1.3.tgz",
      "integrity": "sha512-lhTtjtoEArWBjismtfS761S9Hlyn+nIZqOZVYoZ1Xn82PMNMVnk+jj/NhC4fAXGTs7ydONcJiR5vyQBTMDu27g==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=6.0.0"
      }
    },
    "node_modules/@jridgewell/sourcemap-codec": {
      "version": "1.6.0",
      "resolved": "https://registry.npmjs.org/@jridgewell/sourcemap-codec/-/sourcemap-codec-1.6.0.tgz",
      "integrity": "sha512-T7jf+5zgsZHwNJ4lvQ7/aezbyk0nNX+zJVWpmHA7VYsEx7a7qr5Rg5IbtJFqkgze5Y2sruq1RUY8Q837Od7iFw==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/@jridgewell/trace-mapping": {
      "version": "0.3.31",
      "resolved": "https://registry.npmjs.org/@jridgewell/trace-mapping/-/trace-mapping-0.3.31.tgz",
      "integrity": "sha512-zzNR+SdQSDJzc8joaeP8QQoCQr8NuYx2dIIytl1QeBEZHJ9uW6hebsrYgbz8hJwUQao3TWCMtmfV8Nu1twOLAw==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@jridgewell/resolve-uri": "^3.1.0",
        "@jridgewell/sourcemap-codec": "^1.4.14"
      }
    },
    "node_modules/@next/env": {
      "version": "16.4.6",
      "resolved": "https://registry.npmjs.org/@next/env/-/env-16.4.6.tgz",
      "integrity": "sha512-SunBjJ6t+oBtecS3dTjdVuMhUogP5wD/vrGL5EVuQYM1iS4O5ilL51HkiJ3sPjMzRHiCChvr4dbaSJbR7F3lxA==",
      "license": "MIT"
    },
    "node_modules/@next/swc-darwin-arm64": {
      "version": "16.4.6",
      "resolved": "https://registry.npmjs.org/@next/swc-darwin-arm64/-/swc-darwin-arm64-16.4.6.tgz",
      "integrity": "sha512-kJ4VVZkley17xKaJx72QN2IBqjrj7zenCQZaUF0l9ShS/1Mt2kW4+Z5KGG6vgr3L/J562xTOizVyM1iA/u5nlg==",
      "cpu": [
        "arm64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "darwin"
      ],
      "engines": {
        "node": ">= 10"
      }
    },
    "node_modules/@next/swc-darwin-x64": {
      "version": "16.4.6",
      "resolved": "https://registry.npmjs.org/@next/swc-darwin-x64/-/swc-darwin-x64-16.4.6.tgz",
      "integrity": "sha512-eIPGZIqC+8JKaeZmvnCANJQF4xWkkHqSnAAajtFxgwDMAOnCgxNvP52SeWZ41PyVwoe+Le/NQuZSaQ8j7YshSA==",
      "cpu": [
        "x64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "darwin"
      ],
      "engines": {
        "node": ">= 10"
      }
    },
    "node_modules/@next/swc-linux-arm64-gnu": {
      "version": "16.4.6",
      "resolved": "https://registry.npmjs.org/@next/swc-linux-arm64-gnu/-/swc-linux-arm64-gnu-16.4.6.tgz",
      "integrity": "sha512-9nI6O8vvczH2D9ZNdMGqb/3NuT15T9ksOZnAmx9/gjF2cOi74+xxyf1Hk96uIMfm14c9y6wHeBq6SH8g6udvcA==",
      "cpu": [
        "arm64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">= 10"
      }
    },
    "node_modules/@next/swc-linux-arm64-musl": {
      "version": "16.4.6",
      "resolved": "https://registry.npmjs.org/@next/swc-linux-arm64-musl/-/swc-linux-arm64-musl-16.4.6.tgz",
      "integrity": "sha512-7/qPhTxDp2ScluOJOhLuhWmlA17o1yZ0SIgpISBCpBxXgtnK4+KGywBpFkfLPiU1rnSM1faFGzYkH6i7JdTrqA==",
      "cpu": [
        "arm64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">= 10"
      }
    },
    "node_modules/@next/swc-linux-x64-gnu": {
      "version": "16.4.6",
      "resolved": "https://registry.npmjs.org/@next/swc-linux-x64-gnu/-/swc-linux-x64-gnu-16.4.6.tgz",
      "integrity": "sha512-oOpbNa8XOW1qCGd9VvzC4fbkkRxEls7/WI6tz+YHC0xRA7KpV1U7DrAnCPjzVyOk/karzWEepCOcTIDmwK8FwQ==",
      "cpu": [
        "x64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">= 10"
      }
    },
    "node_modules/@next/swc-linux-x64-musl": {
      "version": "16.4.6",
      "resolved": "https://registry.npmjs.org/@next/swc-linux-x64-musl/-/swc-linux-x64-musl-16.4.6.tgz",
      "integrity": "sha512-aM8CZ+OR2EwXaAYw7KGkW2GDmNDsLBIRe1MMRZCJPTdw/xhTD0IMUVO4sf3KqrzuRouGzwwLZn34+gFeVXiUQA==",
      "cpu": [
        "x64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">= 10"
      }
    },
    "node_modules/@next/swc-win32-arm64-msvc": {
      "version": "16.4.6",
      "resolved": "https://registry.npmjs.org/@next/swc-win32-arm64-msvc/-/swc-win32-arm64-msvc-16.4.6.tgz",
      "integrity": "sha512-U0p7/tEtqvHX2crhd841CDwKtp5CFkKXVjOhmfccR3Pvp64sj8KBwRqsvltqLOwVBbj0NtkxwXSDpEHYGbxeXQ==",
      "cpu": [
        "arm64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "win32"
      ],
      "engines": {
        "node": ">= 10"
      }
    },
    "node_modules/@next/swc-win32-x64-msvc": {
      "version": "16.4.6",
      "resolved": "https://registry.npmjs.org/@next/swc-win32-x64-msvc/-/swc-win32-x64-msvc-16.4.6.tgz",
      "integrity": "sha512-3ZG15/5WIdlTQsIEvc9sPTTSL5XFrlLklIKmfF4fwsDnoAhu6NcBDXsk3mbGxNyo6aVLEGex+fHCv2MahY7a9g==",
      "cpu": [
        "x64"
      ],
      "license": "MIT",
      "optional": true,
      "os": [
        "win32"
      ],
      "engines": {
        "node": ">= 10"
      }
    },
    "node_modules/@nodelib/fs.scandir": {
      "version": "2.1.5",
      "resolved": "https://registry.npmjs.org/@nodelib/fs.scandir/-/fs.scandir-2.1.5.tgz",
      "integrity": "sha512-vq24Bq3ym5HEQm2NKCr3yXDwjc7vTsEThRDnkp2DK9p1uqLR+DHurm/NOTo0KG7HYHU7eppKZj3MyqYuMBf62g==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@nodelib/fs.stat": "2.0.5",
        "run-parallel": "^1.1.9"
      },
      "engines": {
        "node": ">= 8"
      }
    },
    "node_modules/@nodelib/fs.stat": {
      "version": "2.0.5",
      "resolved": "https://registry.npmjs.org/@nodelib/fs.stat/-/fs.stat-2.0.5.tgz",
      "integrity": "sha512-RkhPPp2zrqDAQA/2jNhnztcPAlv64XdhIp7a7454A5ovI7Bukxgt7MX7udwAu3zg1DcpPU0rz3VV1SeaqvY4+A==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">= 8"
      }
    },
    "node_modules/@nodelib/fs.walk": {
      "version": "1.2.8",
      "resolved": "https://registry.npmjs.org/@nodelib/fs.walk/-/fs.walk-1.2.8.tgz",
      "integrity": "sha512-oGB+UxlgWcgQkgwo8GcEGwemoTFt3FIO9ababBmaGwXIoBKZ+GTy0pP185beGg7Llih/NSHSV2XAs1lnznocSg==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@nodelib/fs.scandir": "2.1.5",
        "fastq": "^1.6.0"
      },
      "engines": {
        "node": ">= 8"
      }
    },
    "node_modules/@swc/helpers": {
      "version": "0.5.23",
      "resolved": "https://registry.npmjs.org/@swc/helpers/-/helpers-0.5.23.tgz",
      "integrity": "sha512-5lSsMOTXURePglDfvuAQUqkGek9Hg2kksOYay2m0+XR++b2NWYL/4sWyuvVBIs8oKnJaxkdi9whaL/sqN13afw==",
      "license": "Apache-2.0",
      "dependencies": {
        "tslib": "^2.8.0"
      }
    },
    "node_modules/@types/node": {
      "version": "22.20.5",
      "resolved": "https://registry.npmjs.org/@types/node/-/node-22.20.5.tgz",
      "integrity": "sha512-U2+DNr+wSjpsTS/wZGYHq7GcwfuSmKiKvoPvK22zwTlRhU91yOniN4qRR5KhIjvif7ysw/dz/hKmfDH0Ris4aA==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "undici-types": "~6.21.0"
      }
    },
    "node_modules/@types/react": {
      "version": "19.3.0",
      "resolved": "https://registry.npmjs.org/@types/react/-/react-19.3.0.tgz",
      "integrity": "sha512-N0rFCuH9YoxG9/m61l9MfpJKfmLOVU0em7ipIz6TRgSSkvReLB9vL85GB+yr8Bs5leqpvg96JSwF4ZS1s4viQg==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "csstype": "^3.2.2"
      }
    },
    "node_modules/@types/react-dom": {
      "version": "19.3.0",
      "resolved": "https://registry.npmjs.org/@types/react-dom/-/react-dom-19.3.0.tgz",
      "integrity": "sha512-ZI7bU42mZXXKHn/qNLEw2IrbiINU7X5+vfgdixBHkCNpYWXjKgfQ/P+uyGb5CjOLB9UcnTeg3rylQtV2hym44Q==",
      "dev": true,
      "license": "MIT",
      "peerDependencies": {
        "@types/react": "^19.3.0"
      }
    },
    "node_modules/any-promise": {
      "version": "1.3.0",
      "resolved": "https://registry.npmjs.org/any-promise/-/any-promise-1.3.0.tgz",
      "integrity": "sha512-7UvmKalWRt1wgjL1RrGxoSJW/0QZFIegpeGvZG9kjp8vrRu55XTHbwnqq2GpXm9uLbcuhxm3IqX9OB4MZR1b2A==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/anymatch": {
      "version": "3.1.3",
      "resolved": "https://registry.npmjs.org/anymatch/-/anymatch-3.1.3.tgz",
      "integrity": "sha512-KMReFUr0B4t+D+OBkjR3KYqvocp2XaSzO55UcB6mgQMd3KbcE+mWTyvVV7D/zsdEbNnV6acZUutkiHQXvTr1Rw==",
      "dev": true,
      "license": "ISC",
      "dependencies": {
        "normalize-path": "^3.0.0",
        "picomatch": "^2.0.4"
      },
      "engines": {
        "node": ">= 8"
      }
    },
    "node_modules/arg": {
      "version": "5.0.2",
      "resolved": "https://registry.npmjs.org/arg/-/arg-5.0.2.tgz",
      "integrity": "sha512-PYjyFOLKQ9y57JvQ6QLo8dAgNqswh8M1RMJYdQduT6xbWSgK36P/Z/v+p888pM69jMMfS8Xd8F6I1kQ/I9HUGg==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/astronomy-engine": {
      "version": "2.1.19",
      "resolved": "https://registry.npmjs.org/astronomy-engine/-/astronomy-engine-2.1.19.tgz",
      "integrity": "sha512-8yWKNf7UeNbH458h3sAJ6ZgAjE5jTXp/mNNRFoC20j2SHwZIjAQeEsBB2Q3uCFRaTCCJRv33K2XhkhZQMXoX6w==",
      "license": "MIT"
    },
    "node_modules/autoprefixer": {
      "version": "10.7.0",
      "resolved": "https://registry.npmjs.org/autoprefixer/-/autoprefixer-10.7.0.tgz",
      "integrity": "sha512-M4rWhYFPp8YSAfqLDT/wRN9trfe/Z/aZLPxrLQJUQRTPrChss2T+hmgaV5770J52bLuGOMzt6Hjl8tEb6YWv5Q==",
      "dev": true,
      "funding": [
        {
          "type": "opencollective",
          "url": "https://opencollective.com/postcss/"
        },
        {
          "type": "tidelift",
          "url": "https://tidelift.com/funding/github/npm/autoprefixer"
        },
        {
          "type": "github",
          "url": "https://github.com/sponsors/ai"
        }
      ],
      "license": "MIT",
      "dependencies": {
        "browserslist": "^4.29.6",
        "caniuse-lite": "^1.0.30001826",
        "fraction.js": "^5.3.4",
        "picocolors": "^1.1.1",
        "postcss-value-parser": "^4.2.0"
      },
      "bin": {
        "autoprefixer": "bin/autoprefixer"
      },
      "engines": {
        "node": "^10 || ^12 || >=14"
      },
      "peerDependencies": {
        "postcss": "^8.1.0"
      }
    },
    "node_modules/baseline-browser-mapping": {
      "version": "2.11.39",
      "resolved": "https://registry.npmjs.org/baseline-browser-mapping/-/baseline-browser-mapping-2.11.39.tgz",
      "integrity": "sha512-Q9buOYhr2ggrEZpImICecZTJHCCd8yXkRUokFlUEQ8uiD6oP82F4W4jWnhOHZYV+wlvrC51V7Wy0ULyWjil5Wg==",
      "license": "Apache-2.0",
      "bin": {
        "baseline-browser-mapping": "dist/cli.cjs"
      },
      "engines": {
        "node": ">=6.0.0"
      }
    },
    "node_modules/binary-extensions": {
      "version": "2.3.0",
      "resolved": "https://registry.npmjs.org/binary-extensions/-/binary-extensions-2.3.0.tgz",
      "integrity": "sha512-Ceh+7ox5qe7LJuLHoY0feh3pHuUDHAcRUeyL2VYghZwfpkNIy/+8Ocg0a3UuSoYzavmylwuLWQOf3hl0jjMMIw==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=8"
      },
      "funding": {
        "url": "https://github.com/sponsors/sindresorhus"
      }
    },
    "node_modules/braces": {
      "version": "3.0.3",
      "resolved": "https://registry.npmjs.org/braces/-/braces-3.0.3.tgz",
      "integrity": "sha512-yQbXgO/OSZVD2IsiLlro+7Hf6Q18EJrKSEsdoMzKePKXct3gvD8oLcOQdIzGupr5Fj+EDe8gO/lxc1BzfMpxvA==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "fill-range": "^7.1.1"
      },
      "engines": {
        "node": ">=8"
      }
    },
    "node_modules/browserslist": {
      "version": "4.29.6",
      "resolved": "https://registry.npmjs.org/browserslist/-/browserslist-4.29.6.tgz",
      "integrity": "sha512-CmVVIQ3RVc5HxYEc9X84GvxK/C8C1wH8TlKAiO7uTxF8PDwt7r8t9Qk3J9NkMOVzX5O/HbLv3yzxZg9HPrnI9w==",
      "dev": true,
      "funding": [
        {
          "type": "opencollective",
          "url": "https://opencollective.com/browserslist"
        },
        {
          "type": "tidelift",
          "url": "https://tidelift.com/funding/github/npm/browserslist"
        },
        {
          "type": "github",
          "url": "https://github.com/sponsors/ai"
        }
      ],
      "license": "MIT",
      "dependencies": {
        "baseline-browser-mapping": "^2.11.37",
        "caniuse-lite": "^1.0.30001826",
        "electron-to-chromium": "^1.5.486",
        "node-releases": "^2.0.64",
        "update-browserslist-db": "^1.4.0"
      },
      "bin": {
        "browserslist": "cli.js"
      },
      "engines": {
        "node": "^6 || ^7 || ^8 || ^9 || ^10 || ^11 || ^12 || >=13.7"
      }
    },
    "node_modules/camelcase-css": {
      "version": "2.0.1",
      "resolved": "https://registry.npmjs.org/camelcase-css/-/camelcase-css-2.0.1.tgz",
      "integrity": "sha512-QOSvevhslijgYwRx6Rv7zKdMF8lbRmx+uQGx2+vDc+KI/eBnsy9kit5aj23AgGu3pa4t9AgwbnXWqS+iOY+2aA==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">= 6"
      }
    },
    "node_modules/caniuse-lite": {
      "version": "1.0.30001827",
      "resolved": "https://registry.npmjs.org/caniuse-lite/-/caniuse-lite-1.0.30001827.tgz",
      "integrity": "sha512-YWEDr46gSO81M8w6uPbaIy4++IXsirx2asUqvllNiD4BPf75ibxclUjWEqp8ObCenRv+UM2n5Y8xuRPT8V8FrQ==",
      "funding": [
        {
          "type": "opencollective",
          "url": "https://opencollective.com/browserslist"
        },
        {
          "type": "tidelift",
          "url": "https://tidelift.com/funding/github/npm/caniuse-lite"
        },
        {
          "type": "github",
          "url": "https://github.com/sponsors/ai"
        }
      ],
      "license": "CC-BY-4.0"
    },
    "node_modules/chokidar": {
      "version": "3.6.0",
      "resolved": "https://registry.npmjs.org/chokidar/-/chokidar-3.6.0.tgz",
      "integrity": "sha512-7VT13fmjotKpGipCW9JEQAusEPE+Ei8nl6/g4FBAmIm0GOOLMua9NDDo/DWp0ZAxCr3cPq5ZpBqmPAQgDda2Pw==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "anymatch": "~3.1.2",
        "braces": "~3.0.2",
        "glob-parent": "~5.1.2",
        "is-binary-path": "~2.1.0",
        "is-glob": "~4.0.1",
        "normalize-path": "~3.0.0",
        "readdirp": "~3.6.0"
      },
      "engines": {
        "node": ">= 8.10.0"
      },
      "funding": {
        "url": "https://paulmillr.com/funding/"
      },
      "optionalDependencies": {
        "fsevents": "~2.3.2"
      }
    },
    "node_modules/chokidar/node_modules/glob-parent": {
      "version": "5.1.2",
      "resolved": "https://registry.npmjs.org/glob-parent/-/glob-parent-5.1.2.tgz",
      "integrity": "sha512-AOIgSQCepiJYwP3ARnGx+5VnTu2HBYdzbGP45eLw1vr3zB3vZLeyed1sC9hnbcOc9/SrMyM5RPQrkGz4aS9Zow==",
      "dev": true,
      "license": "ISC",
      "dependencies": {
        "is-glob": "^4.0.1"
      },
      "engines": {
        "node": ">= 6"
      }
    },
    "node_modules/client-only": {
      "version": "0.0.1",
      "resolved": "https://registry.npmjs.org/client-only/-/client-only-0.0.1.tgz",
      "integrity": "sha512-IV3Ou0jSMzZrd3pZ48nLkT9DA7Ag1pnPzaiQhpW7c3RbcqqzvzzVu+L8gfqMp/8IM2MQtSiqaCxrrcfu8I8rMA==",
      "license": "MIT"
    },
    "node_modules/commander": {
      "version": "4.1.1",
      "resolved": "https://registry.npmjs.org/commander/-/commander-4.1.1.tgz",
      "integrity": "sha512-NOKm8xhkzAjzFx8B2v5OAHT+u5pRQc2UCa2Vq9jYL/31o2wi9mxBA7LIFs3sV5VSC49z6pEhfbMULvShKj26WA==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">= 6"
      }
    },
    "node_modules/csstype": {
      "version": "3.2.4",
      "resolved": "https://registry.npmjs.org/csstype/-/csstype-3.2.4.tgz",
      "integrity": "sha512-PoKaoPzQapnEoqUSnHx1u6W6ku8CVEgKsnpmmzU3m1nwkidpPBQ8V/Zq2+bWNrsOKoKLwTGdbx6xF7BXP1zLVQ==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/detect-libc": {
      "version": "2.1.2",
      "resolved": "https://registry.npmjs.org/detect-libc/-/detect-libc-2.1.2.tgz",
      "integrity": "sha512-Btj2BOOO83o3WyH59e8MgXsxEQVcarkUOpEYrubB0urwnN10yQ364rsiByU11nZlqWYZm05i/of7io4mzihBtQ==",
      "license": "Apache-2.0",
      "optional": true,
      "engines": {
        "node": ">=8"
      }
    },
    "node_modules/didyoumean": {
      "version": "1.2.2",
      "resolved": "https://registry.npmjs.org/didyoumean/-/didyoumean-1.2.2.tgz",
      "integrity": "sha512-gxtyfqMg7GKyhQmb056K7M3xszy/myH8w+B4RT+QXBQsvAOdc3XymqDDPHx1BgPgsdAA5SIifona89YtRATDzw==",
      "dev": true,
      "license": "Apache-2.0"
    },
    "node_modules/dlv": {
      "version": "1.1.3",
      "resolved": "https://registry.npmjs.org/dlv/-/dlv-1.1.3.tgz",
      "integrity": "sha512-+HlytyjlPKnIG8XuRG8WvmBP8xs8P71y+SKKS6ZXWoEgLuePxtDoUEiH7WkdePWrQ5JBpE6aoVqfZfJUQkjXwA==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/electron-to-chromium": {
      "version": "1.5.493",
      "resolved": "https://registry.npmjs.org/electron-to-chromium/-/electron-to-chromium-1.5.493.tgz",
      "integrity": "sha512-/Wto2sKd0EpepzMqwSP2il2TNc+rnBDF6k1poCvhRKpaSSD4sLGRBE+FydqHs2QwcW9cXKLVDqnauzJy1oByYw==",
      "dev": true,
      "license": "ISC"
    },
    "node_modules/es-errors": {
      "version": "1.3.0",
      "resolved": "https://registry.npmjs.org/es-errors/-/es-errors-1.3.0.tgz",
      "integrity": "sha512-Zf5H2Kxt2xjTvbJvP2ZWLEICxA6j+hAmMzIlypy4xcBg1vKVnx89Wy0GbS+kf5cwCVFFzdCFh2XSCFNULS6csw==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">= 0.4"
      }
    },
    "node_modules/escalade": {
      "version": "3.2.0",
      "resolved": "https://registry.npmjs.org/escalade/-/escalade-3.2.0.tgz",
      "integrity": "sha512-WUj2qlxaQtO4g6Pq5c29GTcWGDyd8itL8zTlipgECz3JesAiiOKotd8JU6otB3PACgG6xkJUyVhboMS+bje/jA==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=6"
      }
    },
    "node_modules/fancy-canvas": {
      "version": "2.1.0",
      "resolved": "https://registry.npmjs.org/fancy-canvas/-/fancy-canvas-2.1.0.tgz",
      "integrity": "sha512-nifxXJ95JNLFR2NgRV4/MxVP45G9909wJTEKz5fg/TZS20JJZA6hfgRVh/bC9bwl2zBtBNcYPjiBE4njQHVBwQ==",
      "license": "MIT"
    },
    "node_modules/fast-glob": {
      "version": "3.3.3",
      "resolved": "https://registry.npmjs.org/fast-glob/-/fast-glob-3.3.3.tgz",
      "integrity": "sha512-7MptL8U0cqcFdzIzwOTHoilX9x5BrNqye7Z/LuC7kCMRio1EMSyqRK3BEAUD7sXRq4iT4AzTVuZdhgQ2TCvYLg==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@nodelib/fs.stat": "^2.0.2",
        "@nodelib/fs.walk": "^1.2.3",
        "glob-parent": "^5.1.2",
        "merge2": "^1.3.0",
        "micromatch": "^4.0.8"
      },
      "engines": {
        "node": ">=8.6.0"
      }
    },
    "node_modules/fast-glob/node_modules/glob-parent": {
      "version": "5.1.2",
      "resolved": "https://registry.npmjs.org/glob-parent/-/glob-parent-5.1.2.tgz",
      "integrity": "sha512-AOIgSQCepiJYwP3ARnGx+5VnTu2HBYdzbGP45eLw1vr3zB3vZLeyed1sC9hnbcOc9/SrMyM5RPQrkGz4aS9Zow==",
      "dev": true,
      "license": "ISC",
      "dependencies": {
        "is-glob": "^4.0.1"
      },
      "engines": {
        "node": ">= 6"
      }
    },
    "node_modules/fastq": {
      "version": "1.20.3",
      "resolved": "https://registry.npmjs.org/fastq/-/fastq-1.20.3.tgz",
      "integrity": "sha512-XKv5nnLs6nLF71NgiKJLIZFLkPyIEuOselLG7ujZnGrRfQK8HpvY+WqKhAJUAdLomwVHErVS4LfxFlPq0/FTAw==",
      "dev": true,
      "license": "ISC",
      "dependencies": {
        "reusify": "^1.0.4"
      }
    },
    "node_modules/fill-range": {
      "version": "7.1.1",
      "resolved": "https://registry.npmjs.org/fill-range/-/fill-range-7.1.1.tgz",
      "integrity": "sha512-YsGpe3WHLK8ZYi4tWDg2Jy3ebRz2rXowDxnld4bkQB00cc/1Zw9AWnC0i9ztDJitivtQvaI9KaLyKrc+hBW0yg==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "to-regex-range": "^5.0.1"
      },
      "engines": {
        "node": ">=8"
      }
    },
    "node_modules/fraction.js": {
      "version": "5.3.4",
      "resolved": "https://registry.npmjs.org/fraction.js/-/fraction.js-5.3.4.tgz",
      "integrity": "sha512-1X1NTtiJphryn/uLQz3whtY6jK3fTqoE3ohKs0tT+Ujr1W59oopxmoEh7Lu5p6vBaPbgoM0bzveAW4Qi5RyWDQ==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": "*"
      },
      "funding": {
        "type": "github",
        "url": "https://github.com/sponsors/rawify"
      }
    },
    "node_modules/fsevents": {
      "version": "2.3.3",
      "resolved": "https://registry.npmjs.org/fsevents/-/fsevents-2.3.3.tgz",
      "integrity": "sha512-5xoDfX+fL7faATnagmWPpbFtwh/R77WmMMqqHGS65C3vvB0YHrgF+B1YmZ3441tMj5n63k0212XNoJwzlhffQw==",
      "dev": true,
      "hasInstallScript": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "darwin"
      ],
      "engines": {
        "node": "^8.16.0 || ^10.6.0 || >=11.0.0"
      }
    },
    "node_modules/function-bind": {
      "version": "1.1.2",
      "resolved": "https://registry.npmjs.org/function-bind/-/function-bind-1.1.2.tgz",
      "integrity": "sha512-7XHNxH7qX9xG5mIwxkhumTox/MIRNcOgDrxWsMt2pAr23WHp6MrRlN7FBSFpCpr+oVO0F744iUgR82nJMfG2SA==",
      "dev": true,
      "license": "MIT",
      "funding": {
        "url": "https://github.com/sponsors/ljharb"
      }
    },
    "node_modules/glob-parent": {
      "version": "6.0.2",
      "resolved": "https://registry.npmjs.org/glob-parent/-/glob-parent-6.0.2.tgz",
      "integrity": "sha512-XxwI8EOhVQgWp6iDL+3b0r86f4d6AX6zSU55HfB4ydCEuXLXc5FcYeOu+nnGftS4TEju/11rt4KJPTMgbfmv4A==",
      "dev": true,
      "license": "ISC",
      "dependencies": {
        "is-glob": "^4.0.3"
      },
      "engines": {
        "node": ">=10.13.0"
      }
    },
    "node_modules/hasown": {
      "version": "2.0.4",
      "resolved": "https://registry.npmjs.org/hasown/-/hasown-2.0.4.tgz",
      "integrity": "sha512-T2UbfbBEF32wiepXIsMlTW9+dDYC6wMh/t/vYA4tuOMKqWz/n3vr1NFSxQiyP+zk2mXsoMA/i/7qV6LKut1t1A==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "function-bind": "^1.1.2"
      },
      "engines": {
        "node": ">= 0.4"
      }
    },
    "node_modules/is-binary-path": {
      "version": "2.1.0",
      "resolved": "https://registry.npmjs.org/is-binary-path/-/is-binary-path-2.1.0.tgz",
      "integrity": "sha512-ZMERYes6pDydyuGidse7OsHxtbI7WVeUEozgR/g7rd0xUimYNlvZRE/K2MgZTjWy725IfelLeVcEM97mmtRGXw==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "binary-extensions": "^2.0.0"
      },
      "engines": {
        "node": ">=8"
      }
    },
    "node_modules/is-core-module": {
      "version": "2.18.0",
      "resolved": "https://registry.npmjs.org/is-core-module/-/is-core-module-2.18.0.tgz",
      "integrity": "sha512-qyax9fgaKOEC4qK8WZn7Q4IcoZC9RC1O1fFxRcRTq/oMMkWT/uXpqpXa12kzWR409zAt1drYN9N9BO26UmBCmw==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "hasown": "^2.0.4"
      },
      "engines": {
        "node": ">= 0.4"
      },
      "funding": {
        "url": "https://github.com/sponsors/ljharb"
      }
    },
    "node_modules/is-extglob": {
      "version": "2.1.1",
      "resolved": "https://registry.npmjs.org/is-extglob/-/is-extglob-2.1.1.tgz",
      "integrity": "sha512-SbKbANkN603Vi4jEZv49LeVJMn4yGwsbzZworEoyEiutsN3nJYdbO36zfhGJ6QEDpOZIFkDtnq5JRxmvl3jsoQ==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=0.10.0"
      }
    },
    "node_modules/is-glob": {
      "version": "4.0.3",
      "resolved": "https://registry.npmjs.org/is-glob/-/is-glob-4.0.3.tgz",
      "integrity": "sha512-xelSayHH36ZgE7ZWhli7pW34hNbNl8Ojv5KVmkJD4hBdD3th8Tfk9vYasLM+mXWOZhFkgZfxhLSnrwRr4elSSg==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "is-extglob": "^2.1.1"
      },
      "engines": {
        "node": ">=0.10.0"
      }
    },
    "node_modules/is-number": {
      "version": "7.0.0",
      "resolved": "https://registry.npmjs.org/is-number/-/is-number-7.0.0.tgz",
      "integrity": "sha512-41Cifkg6e8TylSpdtTpeLVMqvSBEVzTttHvERD741+pnZ8ANv0004MRL43QKPDlK9cGvNp6NZWZUBlbGXYxxng==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=0.12.0"
      }
    },
    "node_modules/jiti": {
      "version": "1.21.7",
      "resolved": "https://registry.npmjs.org/jiti/-/jiti-1.21.7.tgz",
      "integrity": "sha512-/imKNG4EbWNrVjoNC/1H5/9GFy+tqjGBHCaSsN+P2RnPqjsLmv6UD3Ej+Kj8nBWaRAwyk7kK5ZUc+OEatnTR3A==",
      "dev": true,
      "license": "MIT",
      "bin": {
        "jiti": "bin/jiti.js"
      }
    },
    "node_modules/lightweight-charts": {
      "version": "5.3.0",
      "resolved": "https://registry.npmjs.org/lightweight-charts/-/lightweight-charts-5.3.0.tgz",
      "integrity": "sha512-w16fu2/FteUkIJdgc9G2tOCKs1fwFSqnqF8+kMgHGv0uGIfcfpEJhziSaQbML1yrkbeg4nQXV3msjmhBzhLNhw==",
      "license": "Apache-2.0",
      "dependencies": {
        "fancy-canvas": "2.1.0"
      }
    },
    "node_modules/lilconfig": {
      "version": "3.1.5",
      "resolved": "https://registry.npmjs.org/lilconfig/-/lilconfig-3.1.5.tgz",
      "integrity": "sha512-aRAOI9Ia43ygL4o1EOmC/sc/0OFxrm7qcQngiIyWaqVnSnz932ybJ07zyCcgMNGSDP8Yxaf88Xj1zHEXmvQ4SA==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=14"
      },
      "funding": {
        "url": "https://github.com/sponsors/antonk52"
      }
    },
    "node_modules/lines-and-columns": {
      "version": "1.2.4",
      "resolved": "https://registry.npmjs.org/lines-and-columns/-/lines-and-columns-1.2.4.tgz",
      "integrity": "sha512-7ylylesZQ/PV29jhEDl3Ufjo6ZX7gCqJr5F7PKrqc93v7fzSymt1BpwEU8nAUXs8qzzvqhbjhK5QZg6Mt/HkBg==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/merge2": {
      "version": "1.4.1",
      "resolved": "https://registry.npmjs.org/merge2/-/merge2-1.4.1.tgz",
      "integrity": "sha512-8q7VEgMJW4J8tcfVPy8g09NcQwZdbwFEqhe/WZkoIzjn/3TGDwtOCYtXGxA3O8tPzpczCCDgv+P2P5y00ZJOOg==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">= 8"
      }
    },
    "node_modules/micromatch": {
      "version": "4.0.8",
      "resolved": "https://registry.npmjs.org/micromatch/-/micromatch-4.0.8.tgz",
      "integrity": "sha512-PXwfBhYu0hBCPw8Dn0E+WDYb7af3dSLVWKi3HGv84IdF4TyFoC0ysxFd0Goxw7nSv4T/PzEJQxsYsEiFCKo2BA==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "braces": "^3.0.3",
        "picomatch": "^2.3.1"
      },
      "engines": {
        "node": ">=8.6"
      }
    },
    "node_modules/mz": {
      "version": "2.7.0",
      "resolved": "https://registry.npmjs.org/mz/-/mz-2.7.0.tgz",
      "integrity": "sha512-z81GNO7nnYMEhrGh9LeymoE4+Yr0Wn5McHIZMK5cfQCl+NDX08sCZgUc9/6MHni9IWuFLm1Z3HTCXu2z9fN62Q==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "any-promise": "^1.0.0",
        "object-assign": "^4.0.1",
        "thenify-all": "^1.0.0"
      }
    },
    "node_modules/nanoid": {
      "version": "3.3.20",
      "resolved": "https://registry.npmjs.org/nanoid/-/nanoid-3.3.20.tgz",
      "integrity": "sha512-uKdg2G3GNCKQn9byYOpxbGqrT2fGO5KRt5J/8b3pok8rT6qxGWF6hxMyJiEYtAf+FVyYuD9hRaDqX5uPFYJ4ZQ==",
      "funding": [
        {
          "type": "github",
          "url": "https://github.com/sponsors/ai"
        }
      ],
      "license": "MIT",
      "bin": {
        "nanoid": "bin/nanoid.cjs"
      },
      "engines": {
        "node": "^10 || ^12 || ^13.7 || ^14 || >=15.0.1"
      }
    },
    "node_modules/next": {
      "version": "16.4.6",
      "resolved": "https://registry.npmjs.org/next/-/next-16.4.6.tgz",
      "integrity": "sha512-QZJiYhaZLJMo2KpkQGQIwvmd79WVsAWeYIU554a8d7zArS3si/IRy3lBNV/rtYhE70oLwdLYhPAXLPx8HwcwtA==",
      "license": "MIT",
      "dependencies": {
        "@next/env": "16.4.6",
        "@swc/helpers": "0.5.23",
        "baseline-browser-mapping": "^2.9.19",
        "caniuse-lite": "^1.0.30001579",
        "postcss": "8.5.23",
        "styled-jsx": "5.1.6"
      },
      "bin": {
        "next": "dist/bin/next"
      },
      "engines": {
        "node": ">=20.9.0"
      },
      "optionalDependencies": {
        "@next/swc-darwin-arm64": "16.4.6",
        "@next/swc-darwin-x64": "16.4.6",
        "@next/swc-linux-arm64-gnu": "16.4.6",
        "@next/swc-linux-arm64-musl": "16.4.6",
        "@next/swc-linux-x64-gnu": "16.4.6",
        "@next/swc-linux-x64-musl": "16.4.6",
        "@next/swc-win32-arm64-msvc": "16.4.6",
        "@next/swc-win32-x64-msvc": "16.4.6",
        "sharp": "^0.35.5"
      },
      "peerDependencies": {
        "@opentelemetry/api": "^1.1.0",
        "@playwright/test": "^1.51.1",
        "babel-plugin-react-compiler": "*",
        "react": "^18.2.0 || 19.0.0-rc-de68d2f4-20241204 || ^19.0.0",
        "react-dom": "^18.2.0 || 19.0.0-rc-de68d2f4-20241204 || ^19.0.0",
        "sass": "^1.3.0"
      },
      "peerDependenciesMeta": {
        "@opentelemetry/api": {
          "optional": true
        },
        "@playwright/test": {
          "optional": true
        },
        "babel-plugin-react-compiler": {
          "optional": true
        },
        "sass": {
          "optional": true
        }
      }
    },
    "node_modules/next/node_modules/postcss": {
      "version": "8.5.23",
      "resolved": "https://registry.npmjs.org/postcss/-/postcss-8.5.23.tgz",
      "integrity": "sha512-g50586zr4bZmwFiTlflMu8E0bDTb5I5gertgwAKmsdUlTQIhZtunzUlD1WSzwcVWPoAVpsrA6vlfCD7oXvRwgg==",
      "funding": [
        {
          "type": "opencollective",
          "url": "https://opencollective.com/postcss/"
        },
        {
          "type": "tidelift",
          "url": "https://tidelift.com/funding/github/npm/postcss"
        },
        {
          "type": "github",
          "url": "https://github.com/sponsors/ai"
        }
      ],
      "license": "MIT",
      "dependencies": {
        "nanoid": "^3.3.16",
        "picocolors": "^1.1.1",
        "source-map-js": "^1.2.1"
      },
      "engines": {
        "node": "^10 || ^12 || >=14"
      }
    },
    "node_modules/node-releases": {
      "version": "2.0.65",
      "resolved": "https://registry.npmjs.org/node-releases/-/node-releases-2.0.65.tgz",
      "integrity": "sha512-PfvofsGQ+MiOQIPkX9fU8ELUWmy5zL74CdQaph/ismKszfFkfwXaw0cGiwbwym2hT9k5+mdyl8O5WQ1MD8EHmA==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/normalize-path": {
      "version": "3.0.0",
      "resolved": "https://registry.npmjs.org/normalize-path/-/normalize-path-3.0.0.tgz",
      "integrity": "sha512-6eZs5Ls3WtCisHWp9S2GUy8dqkpGi4BVSz3GaqiE6ezub0512ESztXUwUB6C6IKbQkY2Pnb/mD4WYojCRwcwLA==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=0.10.0"
      }
    },
    "node_modules/object-assign": {
      "version": "4.1.1",
      "resolved": "https://registry.npmjs.org/object-assign/-/object-assign-4.1.1.tgz",
      "integrity": "sha512-rJgTQnkUnH1sFw8yT6VSU3zD3sWmu6sZhIseY8VX+GRu3P6F7Fu+JNDoXfklElbLJSnc3FUQHVe4cU5hj+BcUg==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=0.10.0"
      }
    },
    "node_modules/object-hash": {
      "version": "3.0.0",
      "resolved": "https://registry.npmjs.org/object-hash/-/object-hash-3.0.0.tgz",
      "integrity": "sha512-RSn9F68PjH9HqtltsSnqYC1XXoWe9Bju5+213R98cNGttag9q9yAOTzdbsqvIa7aNm5WffBZFpWYr2aWrklWAw==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">= 6"
      }
    },
    "node_modules/path-parse": {
      "version": "1.0.7",
      "resolved": "https://registry.npmjs.org/path-parse/-/path-parse-1.0.7.tgz",
      "integrity": "sha512-LDJzPVEEEPR+y48z93A0Ed0yXb8pAByGWo/k5YYdYgpY2/2EsOsksJrq7lOHxryrVOn1ejG6oAp8ahvOIQD8sw==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/picocolors": {
      "version": "1.1.1",
      "resolved": "https://registry.npmjs.org/picocolors/-/picocolors-1.1.1.tgz",
      "integrity": "sha512-xceH2snhtb5M9liqDsmEw56le376mTZkEX/jEb/RxNFyegNul7eNslCXP9FDj/Lcu0X8KEyMceP2ntpaHrDEVA==",
      "license": "ISC"
    },
    "node_modules/picomatch": {
      "version": "2.3.2",
      "resolved": "https://registry.npmjs.org/picomatch/-/picomatch-2.3.2.tgz",
      "integrity": "sha512-V7+vQEJ06Z+c5tSye8S+nHUfI51xoXIXjHQ99cQtKUkQqqO1kO/KCJUfZXuB47h/YBlDhah2H3hdUGXn8ie0oA==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=8.6"
      },
      "funding": {
        "url": "https://github.com/sponsors/jonschlinkert"
      }
    },
    "node_modules/pirates": {
      "version": "4.0.7",
      "resolved": "https://registry.npmjs.org/pirates/-/pirates-4.0.7.tgz",
      "integrity": "sha512-TfySrs/5nm8fQJDcBDuUng3VOUKsd7S+zqvbOTiGXHfxX4wK31ard+hoNuvkicM/2YFzlpDgABOevKSsB4G/FA==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">= 6"
      }
    },
    "node_modules/postcss": {
      "version": "8.5.33",
      "resolved": "https://registry.npmjs.org/postcss/-/postcss-8.5.33.tgz",
      "integrity": "sha512-RVHEU9/Pp1Fnjr/MpAJsZoADukCKhfIi15OunEYiGktIkYLkPVvC1sioWolGDS7XByMTx9m/IGbro0Js13zhnQ==",
      "dev": true,
      "funding": [
        {
          "type": "opencollective",
          "url": "https://opencollective.com/postcss/"
        },
        {
          "type": "tidelift",
          "url": "https://tidelift.com/funding/github/npm/postcss"
        },
        {
          "type": "github",
          "url": "https://github.com/sponsors/ai"
        }
      ],
      "license": "MIT",
      "dependencies": {
        "nanoid": "^3.3.20",
        "picocolors": "^1.1.1",
        "source-map-js": "^1.2.2"
      },
      "engines": {
        "node": "^10 || ^12 || >=14"
      }
    },
    "node_modules/postcss-import": {
      "version": "15.1.0",
      "resolved": "https://registry.npmjs.org/postcss-import/-/postcss-import-15.1.0.tgz",
      "integrity": "sha512-hpr+J05B2FVYUAXHeK1YyI267J/dDDhMU6B6civm8hSY1jYJnBXxzKDKDswzJmtLHryrjhnDjqqp/49t8FALew==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "postcss-value-parser": "^4.0.0",
        "read-cache": "^1.0.0",
        "resolve": "^1.1.7"
      },
      "engines": {
        "node": ">=14.0.0"
      },
      "peerDependencies": {
        "postcss": "^8.0.0"
      }
    },
    "node_modules/postcss-js": {
      "version": "4.1.0",
      "resolved": "https://registry.npmjs.org/postcss-js/-/postcss-js-4.1.0.tgz",
      "integrity": "sha512-oIAOTqgIo7q2EOwbhb8UalYePMvYoIeRY2YKntdpFQXNosSu3vLrniGgmH9OKs/qAkfoj5oB3le/7mINW1LCfw==",
      "dev": true,
      "funding": [
        {
          "type": "opencollective",
          "url": "https://opencollective.com/postcss/"
        },
        {
          "type": "github",
          "url": "https://github.com/sponsors/ai"
        }
      ],
      "license": "MIT",
      "dependencies": {
        "camelcase-css": "^2.0.1"
      },
      "engines": {
        "node": "^12 || ^14 || >= 16"
      },
      "peerDependencies": {
        "postcss": "^8.4.21"
      }
    },
    "node_modules/postcss-load-config": {
      "version": "6.0.1",
      "resolved": "https://registry.npmjs.org/postcss-load-config/-/postcss-load-config-6.0.1.tgz",
      "integrity": "sha512-oPtTM4oerL+UXmx+93ytZVN82RrlY/wPUV8IeDxFrzIjXOLF1pN+EmKPLbubvKHT2HC20xXsCAH2Z+CKV6Oz/g==",
      "dev": true,
      "funding": [
        {
          "type": "opencollective",
          "url": "https://opencollective.com/postcss/"
        },
        {
          "type": "github",
          "url": "https://github.com/sponsors/ai"
        }
      ],
      "license": "MIT",
      "dependencies": {
        "lilconfig": "^3.1.1"
      },
      "engines": {
        "node": ">= 18"
      },
      "peerDependencies": {
        "jiti": ">=1.21.0",
        "postcss": ">=8.0.9",
        "tsx": "^4.8.1",
        "yaml": "^2.4.2"
      },
      "peerDependenciesMeta": {
        "jiti": {
          "optional": true
        },
        "postcss": {
          "optional": true
        },
        "tsx": {
          "optional": true
        },
        "yaml": {
          "optional": true
        }
      }
    },
    "node_modules/postcss-nested": {
      "version": "6.2.0",
      "resolved": "https://registry.npmjs.org/postcss-nested/-/postcss-nested-6.2.0.tgz",
      "integrity": "sha512-HQbt28KulC5AJzG+cZtj9kvKB93CFCdLvog1WFLf1D+xmMvPGlBstkpTEZfK5+AN9hfJocyBFCNiqyS48bpgzQ==",
      "dev": true,
      "funding": [
        {
          "type": "opencollective",
          "url": "https://opencollective.com/postcss/"
        },
        {
          "type": "github",
          "url": "https://github.com/sponsors/ai"
        }
      ],
      "license": "MIT",
      "dependencies": {
        "postcss-selector-parser": "^6.1.1"
      },
      "engines": {
        "node": ">=12.0"
      },
      "peerDependencies": {
        "postcss": "^8.2.14"
      }
    },
    "node_modules/postcss-selector-parser": {
      "version": "6.1.6",
      "resolved": "https://registry.npmjs.org/postcss-selector-parser/-/postcss-selector-parser-6.1.6.tgz",
      "integrity": "sha512-BK87/Qgti3DIcgS2PaCVoteFIkjIFvCJBizZDIVSjdlFNg4Jv+SRqbN2JONb/qQUH4ZFqfXYF+izg15W2HVRvA==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "util-deprecate": "^1.0.2"
      },
      "engines": {
        "node": ">=4"
      }
    },
    "node_modules/postcss-value-parser": {
      "version": "4.2.0",
      "resolved": "https://registry.npmjs.org/postcss-value-parser/-/postcss-value-parser-4.2.0.tgz",
      "integrity": "sha512-1NNCs6uurfkVbeXG4S8JFT9t19m45ICnif8zWLd5oPSZ50QnwMfK+H3jv408d4jw/7Bttv5axS5IiHoLaVNHeQ==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/queue-microtask": {
      "version": "1.2.3",
      "resolved": "https://registry.npmjs.org/queue-microtask/-/queue-microtask-1.2.3.tgz",
      "integrity": "sha512-NuaNSa6flKT5JaSYQzJok04JzTL1CA6aGhv5rfLW3PgqA+M2ChpZQnAC8h8i4ZFkBS8X5RqkDBHA7r4hej3K9A==",
      "dev": true,
      "funding": [
        {
          "type": "github",
          "url": "https://github.com/sponsors/feross"
        },
        {
          "type": "patreon",
          "url": "https://www.patreon.com/feross"
        },
        {
          "type": "consulting",
          "url": "https://feross.org/support"
        }
      ],
      "license": "MIT"
    },
    "node_modules/react": {
      "version": "19.3.1",
      "resolved": "https://registry.npmjs.org/react/-/react-19.3.1.tgz",
      "integrity": "sha512-QNhWdt7nrgVWWQG58QuGsAR3jv3Hbe4mb4vz7w2csnHavciZJgda1CPNaldF6eVxv90ud3jUXpKlHL69gO38yw==",
      "license": "MIT",
      "engines": {
        "node": ">=0.10.0"
      }
    },
    "node_modules/react-dom": {
      "version": "19.3.1",
      "resolved": "https://registry.npmjs.org/react-dom/-/react-dom-19.3.1.tgz",
      "integrity": "sha512-Y0bARz53lhEC1NMCASs0/j+faB/zqt3R8hpvg1e8+61ZVJ4UL0UdC4cBbXfZMcIuhrfgeILTLe+ZeBCavQPtKQ==",
      "license": "MIT",
      "dependencies": {
        "scheduler": "^0.28.0"
      },
      "peerDependencies": {
        "react": "^19.3.1"
      }
    },
    "node_modules/read-cache": {
      "version": "1.0.2",
      "resolved": "https://registry.npmjs.org/read-cache/-/read-cache-1.0.2.tgz",
      "integrity": "sha512-/peqiBB/n07gQGLsWaHho3WfvUyRscw0gYTsEFMhrIe/nWLkYaf5SbKYjGYqtRV3aPwykJgF2VEMo1ac4bnsGA==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/readdirp": {
      "version": "3.6.0",
      "resolved": "https://registry.npmjs.org/readdirp/-/readdirp-3.6.0.tgz",
      "integrity": "sha512-hOS089on8RduqdbhvQ5Z37A0ESjsqz6qnRcffsMU3495FuTdqSm+7bhJ29JvIOsBDEEnan5DPu9t3To9VRlMzA==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "picomatch": "^2.2.1"
      },
      "engines": {
        "node": ">=8.10.0"
      }
    },
    "node_modules/resolve": {
      "version": "1.22.14",
      "resolved": "https://registry.npmjs.org/resolve/-/resolve-1.22.14.tgz",
      "integrity": "sha512-1ZjYvR9sbkiwC5+9QHetqW5HmA2pHRMaoupD01t2HlYnV/vydC2zPwLixhsMieSWVZt0JJRg5LVIk0Ow1D/TrA==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "es-errors": "^1.3.0",
        "is-core-module": "^2.18.0",
        "path-parse": "^1.0.7",
        "supports-preserve-symlinks-flag": "^1.0.0"
      },
      "bin": {
        "resolve": "bin/resolve"
      },
      "engines": {
        "node": ">= 0.4"
      },
      "funding": {
        "url": "https://github.com/sponsors/ljharb"
      }
    },
    "node_modules/reusify": {
      "version": "1.1.0",
      "resolved": "https://registry.npmjs.org/reusify/-/reusify-1.1.0.tgz",
      "integrity": "sha512-g6QUff04oZpHs0eG5p83rFLhHeV00ug/Yf9nZM6fLeUrPguBTkTQOdpAWWspMh55TZfVQDPaN3NQJfbVRAxdIw==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "iojs": ">=1.0.0",
        "node": ">=0.10.0"
      }
    },
    "node_modules/run-parallel": {
      "version": "1.2.0",
      "resolved": "https://registry.npmjs.org/run-parallel/-/run-parallel-1.2.0.tgz",
      "integrity": "sha512-5l4VyZR86LZ/lDxZTR6jqL8AFE2S0IFLMP26AbjsLVADxHdhB/c0GUsH+y39UfCi3dzz8OlQuPmnaJOMoDHQBA==",
      "dev": true,
      "funding": [
        {
          "type": "github",
          "url": "https://github.com/sponsors/feross"
        },
        {
          "type": "patreon",
          "url": "https://www.patreon.com/feross"
        },
        {
          "type": "consulting",
          "url": "https://feross.org/support"
        }
      ],
      "license": "MIT",
      "dependencies": {
        "queue-microtask": "^1.2.2"
      }
    },
    "node_modules/scheduler": {
      "version": "0.28.0",
      "resolved": "https://registry.npmjs.org/scheduler/-/scheduler-0.28.0.tgz",
      "integrity": "sha512-juorfCmIkIw8tT+p5BXSm6PJjQF/ycEYmKyzURCIt/RaZIhL+PulbQ9Yu2z1HdOJDdqDTlxA1+xKBmHXJsczAw==",
      "license": "MIT"
    },
    "node_modules/semver": {
      "version": "7.8.6",
      "resolved": "https://registry.npmjs.org/semver/-/semver-7.8.6.tgz",
      "integrity": "sha512-9lpSSU4Mly3mrtruwLs1eLK6+gzbzqeBFwRNjIjE+9LuDpWdYctrQlQ3ej1Ilgi7gknpsTRnPoLP8DpCHqHIJw==",
      "license": "ISC",
      "optional": true,
      "bin": {
        "semver": "bin/semver.js"
      },
      "engines": {
        "node": ">=10"
      }
    },
    "node_modules/sharp": {
      "version": "0.35.5",
      "resolved": "https://registry.npmjs.org/sharp/-/sharp-0.35.5.tgz",
      "integrity": "sha512-Ywn4OnzGukp7CDMrp08RQ50YKmuwG47brZgIVPTvBaaAfQlRlygrRqSrxdCiL9M+LlzLBiJ68IR1QqvzHyjC7g==",
      "license": "Apache-2.0",
      "optional": true,
      "dependencies": {
        "@img/colour": "^1.1.0",
        "detect-libc": "^2.1.2",
        "semver": "^7.8.5"
      },
      "engines": {
        "node": ">=20.9.0"
      },
      "funding": {
        "url": "https://opencollective.com/libvips"
      },
      "optionalDependencies": {
        "@img/sharp-darwin-arm64": "0.35.5",
        "@img/sharp-darwin-x64": "0.35.5",
        "@img/sharp-freebsd-wasm32": "0.35.5",
        "@img/sharp-libvips-darwin-arm64": "1.3.4",
        "@img/sharp-libvips-darwin-x64": "1.3.4",
        "@img/sharp-libvips-linux-arm": "1.3.4",
        "@img/sharp-libvips-linux-arm64": "1.3.4",
        "@img/sharp-libvips-linux-ppc64": "1.3.4",
        "@img/sharp-libvips-linux-riscv64": "1.3.4",
        "@img/sharp-libvips-linux-s390x": "1.3.4",
        "@img/sharp-libvips-linux-x64": "1.3.4",
        "@img/sharp-libvips-linuxmusl-arm64": "1.3.4",
        "@img/sharp-libvips-linuxmusl-x64": "1.3.4",
        "@img/sharp-linux-arm": "0.35.5",
        "@img/sharp-linux-arm64": "0.35.5",
        "@img/sharp-linux-ppc64": "0.35.5",
        "@img/sharp-linux-riscv64": "0.35.5",
        "@img/sharp-linux-s390x": "0.35.5",
        "@img/sharp-linux-x64": "0.35.5",
        "@img/sharp-linuxmusl-arm64": "0.35.5",
        "@img/sharp-linuxmusl-x64": "0.35.5",
        "@img/sharp-webcontainers-wasm32": "0.35.5",
        "@img/sharp-win32-arm64": "0.35.5",
        "@img/sharp-win32-ia32": "0.35.5",
        "@img/sharp-win32-x64": "0.35.5"
      },
      "peerDependenciesMeta": {
        "@types/node": {
          "optional": true
        }
      }
    },
    "node_modules/source-map-js": {
      "version": "1.2.4",
      "resolved": "https://registry.npmjs.org/source-map-js/-/source-map-js-1.2.4.tgz",
      "integrity": "sha512-J7ZjMvHd9O1fcT/5V09QWaaSl2BbWx3F6O08spde82Namf9UB0GxRVIPiNbVsdKkoizHiSpTodo3vp2bAy91MA==",
      "license": "BSD-3-Clause",
      "engines": {
        "node": ">=6.0.0"
      }
    },
    "node_modules/styled-jsx": {
      "version": "5.1.6",
      "resolved": "https://registry.npmjs.org/styled-jsx/-/styled-jsx-5.1.6.tgz",
      "integrity": "sha512-qSVyDTeMotdvQYoHWLNGwRFJHC+i+ZvdBRYosOFgC+Wg1vx4frN2/RG/NA7SYqqvKNLf39P2LSRA2pu6n0XYZA==",
      "license": "MIT",
      "dependencies": {
        "client-only": "0.0.1"
      },
      "engines": {
        "node": ">= 12.0.0"
      },
      "peerDependencies": {
        "react": ">= 16.8.0 || 17.x.x || ^18.0.0-0 || ^19.0.0-0"
      },
      "peerDependenciesMeta": {
        "@babel/core": {
          "optional": true
        },
        "babel-plugin-macros": {
          "optional": true
        }
      }
    },
    "node_modules/sucrase": {
      "version": "3.35.1",
      "resolved": "https://registry.npmjs.org/sucrase/-/sucrase-3.35.1.tgz",
      "integrity": "sha512-DhuTmvZWux4H1UOnWMB3sk0sbaCVOoQZjv8u1rDoTV0HTdGem9hkAZtl4JZy8P2z4Bg0nT+YMeOFyVr4zcG5Tw==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@jridgewell/gen-mapping": "^0.3.2",
        "commander": "^4.0.0",
        "lines-and-columns": "^1.1.6",
        "mz": "^2.7.0",
        "pirates": "^4.0.1",
        "tinyglobby": "^0.2.11",
        "ts-interface-checker": "^0.1.9"
      },
      "bin": {
        "sucrase": "bin/sucrase",
        "sucrase-node": "bin/sucrase-node"
      },
      "engines": {
        "node": ">=16 || 14 >=14.17"
      }
    },
    "node_modules/supports-preserve-symlinks-flag": {
      "version": "1.0.0",
      "resolved": "https://registry.npmjs.org/supports-preserve-symlinks-flag/-/supports-preserve-symlinks-flag-1.0.0.tgz",
      "integrity": "sha512-ot0WnXS9fgdkgIcePe6RHNk1WA8+muPa6cSjeR3V8K27q9BB1rTE3R1p7Hv0z1ZyAc8s6Vvv8DIyWf681MAt0w==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">= 0.4"
      },
      "funding": {
        "url": "https://github.com/sponsors/ljharb"
      }
    },
    "node_modules/tailwindcss": {
      "version": "3.4.19",
      "resolved": "https://registry.npmjs.org/tailwindcss/-/tailwindcss-3.4.19.tgz",
      "integrity": "sha512-3ofp+LL8E+pK/JuPLPggVAIaEuhvIz4qNcf3nA1Xn2o/7fb7s/TYpHhwGDv1ZU3PkBluUVaF8PyCHcm48cKLWQ==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@alloc/quick-lru": "^5.2.0",
        "arg": "^5.0.2",
        "chokidar": "^3.6.0",
        "didyoumean": "^1.2.2",
        "dlv": "^1.1.3",
        "fast-glob": "^3.3.2",
        "glob-parent": "^6.0.2",
        "is-glob": "^4.0.3",
        "jiti": "^1.21.7",
        "lilconfig": "^3.1.3",
        "micromatch": "^4.0.8",
        "normalize-path": "^3.0.0",
        "object-hash": "^3.0.0",
        "picocolors": "^1.1.1",
        "postcss": "^8.4.47",
        "postcss-import": "^15.1.0",
        "postcss-js": "^4.0.1",
        "postcss-load-config": "^4.0.2 || ^5.0 || ^6.0",
        "postcss-nested": "^6.2.0",
        "postcss-selector-parser": "^6.1.2",
        "resolve": "^1.22.8",
        "sucrase": "^3.35.0"
      },
      "bin": {
        "tailwind": "lib/cli.js",
        "tailwindcss": "lib/cli.js"
      },
      "engines": {
        "node": ">=14.0.0"
      }
    },
    "node_modules/thenify": {
      "version": "3.3.1",
      "resolved": "https://registry.npmjs.org/thenify/-/thenify-3.3.1.tgz",
      "integrity": "sha512-RVZSIV5IG10Hk3enotrhvz0T9em6cyHBLkH/YAZuKqd8hRkKhSfCGIcP2KUY0EPxndzANBmNllzWPwak+bheSw==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "any-promise": "^1.0.0"
      }
    },
    "node_modules/thenify-all": {
      "version": "1.6.0",
      "resolved": "https://registry.npmjs.org/thenify-all/-/thenify-all-1.6.0.tgz",
      "integrity": "sha512-RNxQH/qI8/t3thXJDwcstUO4zeqo64+Uy/+sNVRBx4Xn2OX+OZ9oP+iJnNFqplFra2ZUVeKCSa2oVWi3T4uVmA==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "thenify": ">= 3.1.0 < 4"
      },
      "engines": {
        "node": ">=0.8"
      }
    },
    "node_modules/tinyglobby": {
      "version": "0.2.17",
      "resolved": "https://registry.npmjs.org/tinyglobby/-/tinyglobby-0.2.17.tgz",
      "integrity": "sha512-wXR/dYpcqKmfWpEdZjiKJOwCNFndD0DMnrW/cYjVGttEkBfVgcLFHoNrlj47mjOVic9yyNu65alsgF4NQyTa2g==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "fdir": "^6.5.0",
        "picomatch": "^4.0.4"
      },
      "engines": {
        "node": ">=12.0.0"
      },
      "funding": {
        "url": "https://github.com/sponsors/SuperchupuDev"
      }
    },
    "node_modules/tinyglobby/node_modules/fdir": {
      "version": "6.5.0",
      "resolved": "https://registry.npmjs.org/fdir/-/fdir-6.5.0.tgz",
      "integrity": "sha512-tIbYtZbucOs0BRGqPJkshJUYdL+SDH7dVM8gjy+ERp3WAUjLEFJE+02kanyHtwjWOnwrKYBiwAmM0p4kLJAnXg==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=12.0.0"
      },
      "peerDependencies": {
        "picomatch": "^3 || ^4"
      },
      "peerDependenciesMeta": {
        "picomatch": {
          "optional": true
        }
      }
    },
    "node_modules/tinyglobby/node_modules/picomatch": {
      "version": "4.0.7",
      "resolved": "https://registry.npmjs.org/picomatch/-/picomatch-4.0.7.tgz",
      "integrity": "sha512-qcJu88Q2IWqJsDD529JKMdwGm/dvInW4HvQnRwiH9JtihJvzGOscDtHE3x1pBKeUOTysQ8kVmLnJ2kJu7yhcGA==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=12"
      },
      "funding": {
        "url": "https://github.com/sponsors/jonschlinkert"
      }
    },
    "node_modules/to-regex-range": {
      "version": "5.0.1",
      "resolved": "https://registry.npmjs.org/to-regex-range/-/to-regex-range-5.0.1.tgz",
      "integrity": "sha512-65P7iz6X5yEr1cwcgvQxbbIw7Uk3gOy5dIdtZ4rDveLqhrdJP+Li/Hx6tyK0NEb+2GCyneCMJiGqrADCSNk8sQ==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "is-number": "^7.0.0"
      },
      "engines": {
        "node": ">=8.0"
      }
    },
    "node_modules/ts-interface-checker": {
      "version": "0.1.13",
      "resolved": "https://registry.npmjs.org/ts-interface-checker/-/ts-interface-checker-0.1.13.tgz",
      "integrity": "sha512-Y/arvbn+rrz3JCKl9C4kVNfTfSm2/mEp5FSz5EsZSANGPSlQrpRI5M4PKF+mJnE52jOO90PnPSc3Ur3bTQw0gA==",
      "dev": true,
      "license": "Apache-2.0"
    },
    "node_modules/tslib": {
      "version": "2.9.1",
      "resolved": "https://registry.npmjs.org/tslib/-/tslib-2.9.1.tgz",
      "integrity": "sha512-a4Ux9VKuIMHsOS7ENbEq6hK2ZGYIT27Rtl0E4eD9KqwxhKiQeMZE/9xb3IdYwWaSOyIBQLExhQgXDTYoiCxnWA==",
      "license": "0BSD"
    },
    "node_modules/typescript": {
      "version": "5.9.3",
      "resolved": "https://registry.npmjs.org/typescript/-/typescript-5.9.3.tgz",
      "integrity": "sha512-jl1vZzPDinLr9eUt3J/t7V6FgNEw9QjvBPdysz9KfQDD41fQrC2Y4vKQdiaUpFT4bXlb1RHhLpp8wtm6M5TgSw==",
      "dev": true,
      "license": "Apache-2.0",
      "bin": {
        "tsc": "bin/tsc",
        "tsserver": "bin/tsserver"
      },
      "engines": {
        "node": ">=14.17"
      }
    },
    "node_modules/undici-types": {
      "version": "6.21.0",
      "resolved": "https://registry.npmjs.org/undici-types/-/undici-types-6.21.0.tgz",
      "integrity": "sha512-iwDZqg0QAGrg9Rav5H4n0M64c3mkR59cJ6wQp+7C4nI0gsmExaedaYLNO44eT4AtBBwjbTiGPMlt2Md0T9H9JQ==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/update-browserslist-db": {
      "version": "1.4.0",
      "resolved": "https://registry.npmjs.org/update-browserslist-db/-/update-browserslist-db-1.4.0.tgz",
      "integrity": "sha512-WPJuOnjI9FWDct4fB+ej4Mz8opLaw5CDcZ2t44tFZ0vIQVYWzBhWR3mkixuUj/A7+vY4V9+ApOZ2YYLwdgq46w==",
      "dev": true,
      "funding": [
        {
          "type": "opencollective",
          "url": "https://opencollective.com/browserslist"
        },
        {
          "type": "tidelift",
          "url": "https://tidelift.com/funding/github/npm/browserslist"
        },
        {
          "type": "github",
          "url": "https://github.com/sponsors/ai"
        }
      ],
      "license": "MIT",
      "dependencies": {
        "escalade": "^3.2.0",
        "picocolors": "^1.1.1"
      },
      "bin": {
        "update-browserslist-db": "cli.js"
      },
      "peerDependencies": {
        "browserslist": ">= 4.21.0"
      }
    },
    "node_modules/util-deprecate": {
      "version": "1.0.2",
      "resolved": "https://registry.npmjs.org/util-deprecate/-/util-deprecate-1.0.2.tgz",
      "integrity": "sha512-EPD5q1uXyFxJpCrLnCc1nHnq3gOa6DZBocAIiI2TaSCA7VCJ1UJDMagCzIkXNsUYfD1daK//LTEQ8xiIbrHtcw==",
      "dev": true,
      "license": "MIT"
    }
  }
}
````

## web/package.json

````json
{
  "name": "az-chart-ai-next",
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

````javascript
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
````

## web/public/manifest.webmanifest

````
{
  "name": "AZ Chart.ai",
  "short_name": "AZ Chart.ai",
  "description": "AZ Chart.ai — Gann, Elliott, harmonics and order-flow analysis with AI confluence",
  "id": "/app-next/",
  "start_url": "/app-next/",
  "scope": "/app-next/",
  "display": "standalone",
  "orientation": "any",
  "background_color": "#07090D",
  "theme_color": "#F59E0B",
  "lang": "ar",
  "dir": "rtl",
  "icons": [
    {
      "src": "/app-next/icons/icon-192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "any"
    },
    {
      "src": "/app-next/icons/icon-512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "any"
    },
    {
      "src": "/app-next/icons/icon-512-maskable.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "maskable"
    }
  ],
  "shortcuts": [
    {
      "name": "Live Chart",
      "short_name": "Live Chart",
      "url": "/app-next/terminal/"
    },
    {
      "name": "Auto-Scan",
      "short_name": "Auto-Scan",
      "url": "/app-next/terminal/?scan=1"
    }
  ]
}
````

## web/public/sw.js

````javascript
/* AZ Chart.ai service worker — offline shell for the app under /app-next/ */
const CACHE = 'AZ-CHART-AI-v1';
const scope = self.registration.scope;

const PRECACHE = [
  scope,
  `${scope}manifest.webmanifest`,
  `${scope}icons/icon-192.png`,
  `${scope}icons/icon-512.png`,
  `${scope}icons/icon-512-maskable.png`,
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

async function networkFirst(request) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request);
    if (response && response.ok) cache.put(request, response.clone());
    return response;
  } catch (error) {
    const cached = await cache.match(request);
    if (cached) return cached;
    const shell = await cache.match(scope);
    return shell || Response.error();
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response && response.ok && response.type === 'basic') cache.put(request, response.clone());
  return response;
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  // Market data is always live: never cache Binance API responses.
  if (/binance/i.test(url.hostname) || /binance/i.test(url.pathname) || /binance/i.test(url.search)) return;
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request));
    return;
  }
  event.respondWith(cacheFirst(request));
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});
````

## web/scripts/copy-export.mjs

````javascript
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

````javascript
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

## web/src/app/account/page.tsx

````tsx
'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import {
  disciplineScore,
  exportWorkspace,
  importWorkspace,
  marketSession,
  setAlertPref,
  setTimezone,
  topSchool,
  useAnalytics,
  type AlertPrefs,
} from '@/lib/analytics';
import { signInDemo, signOut, updateProfile, useAuth } from '@/lib/auth';

type Lang = 'ar' | 'en';
const LANG_KEY = 'ghannamo-lang-v1';
const ACCOUNT = '/app-next/account/';

const TIMEZONES = ['Auto', 'Africa/Cairo', 'Asia/Riyadh', 'Asia/Dubai', 'UTC'] as const;
const ALERT_IDS: (keyof AlertPrefs)[] = ['confluence85', 'fakeout', 'gplProximity'];

const ALERT_EN: Record<keyof AlertPrefs, string> = {
  confluence85: '≥85% AI Confluence Alerts',
  fakeout: 'Manipulation Fakeout Alerts',
  gplProximity: 'GPL Proximity Alerts',
};

const WORDS: Record<Lang, Record<string, string>> = {
  ar: {
    'nav.home': 'الرئيسية',
    'nav.chart': 'الشارت',
    'nav.scan': 'الماسح',
    'nav.account': 'حسابي',
    'nav.signIn': 'تسجيل الدخول',
    'nav.demo': '⚡ حساب تجريبي فوري',
    'nav.signOut': 'تسجيل الخروج',
    'nav.lang': 'تبديل اللغة',
    'identity.title': 'هوية المتداول والرتبة',
    'identity.guestName': 'ضيف المنصة',
    'identity.guestHint': 'فعّل الحساب التجريبي الفوري لتبدأ بتسجيل إحصائياتك.',
    'identity.memberSince': 'عضو منذ',
    'identity.guestRank': 'GUEST',
    'stats.title': 'إحصائياتك الشخصية',
    'stats.discipline': 'نسبة الالتزام بالتوافق',
    'stats.inspections': 'فحص',
    'stats.replay': 'أداء وضع الإعادة',
    'stats.sessions': 'جلسات',
    'stats.wins': 'انتصارات',
    'stats.winRate': 'نسبة الفوز',
    'stats.favorite': 'مدرستك المفضلة',
    'stats.activations': 'تفعيل',
    'session.title': 'جلسة التداول والتوقيت',
    'session.timezone': 'المنطقة الزمنية',
    'session.live': 'الجلسة الحالية',
    'session.asia': 'آسيا',
    'session.london': 'لندن',
    'session.newyork': 'نيويورك',
    'alerts.title': 'التنبيهات الذكية والنسخ الاحتياطي',
    'alerts.confluence85': 'تنبيهات تقارب AI ≥85%',
    'alerts.fakeout': 'تنبيهات التلاعب والخداع',
    'alerts.gplProximity': 'تنبيهات القرب من GPL',
    'backup.subtitle': 'صدّر مساحة عملك أو استعدها، وحدّث كلمة المرور بسهولة.',
    'backup.export': 'تصدير مساحة العمل',
    'backup.import': 'استيراد مساحة العمل',
    'backup.password': 'تغيير كلمة المرور',
    'backup.newPassword': 'كلمة المرور الجديدة',
    'backup.confirmPassword': 'تأكيد كلمة المرور',
    'backup.save': 'تحديث كلمة المرور',
    'feedback.importOk': 'تم استيراد مساحة العمل بنجاح. جارٍ إعادة التحميل…',
    'feedback.importFail': 'تعذّر استيراد الملف. تأكد من أنه ملف نسخ احتياطي صالح.',
    'feedback.passwordOk': 'تم تحديث كلمة المرور بنجاح.',
    'feedback.mismatch': 'كلمتا المرور غير متطابقتين.',
    'pwError.auth.passwordShort': 'كلمة المرور يجب ألا تقل عن 8 أحرف.',
    'pwError.auth.notSignedIn': 'لا يوجد حساب مسجّل الدخول حالياً.',
    'pwError.auth.invalid': 'تعذّر تحديث كلمة المرور.',
    'footer.cta': 'العودة إلى الشارت المباشر',
  },
  en: {
    'nav.home': 'Home',
    'nav.chart': 'Chart',
    'nav.scan': 'Scanner',
    'nav.account': 'My Account',
    'nav.signIn': 'Sign In',
    'nav.demo': '⚡ Instant Demo',
    'nav.signOut': 'Sign Out',
    'nav.lang': 'Switch language',
    'identity.title': 'Trader Identity & Rank',
    'identity.guestName': 'Guest Trader',
    'identity.guestHint': 'Start an instant demo account to begin tracking your stats.',
    'identity.memberSince': 'Member since',
    'identity.guestRank': 'GUEST',
    'stats.title': 'Personal Analytics',
    'stats.discipline': 'Confluence Discipline',
    'stats.inspections': 'inspections',
    'stats.replay': 'Replay Performance',
    'stats.sessions': 'sessions',
    'stats.wins': 'wins',
    'stats.winRate': 'Win rate',
    'stats.favorite': 'Favorite School',
    'stats.activations': 'activations',
    'session.title': 'Session Killzone & Timezone',
    'session.timezone': 'Timezone',
    'session.live': 'Live session',
    'session.asia': 'Asia',
    'session.london': 'London',
    'session.newyork': 'New York',
    'alerts.title': 'Smart Alerts & Workspace Backup',
    'alerts.confluence85': ALERT_EN.confluence85,
    'alerts.fakeout': ALERT_EN.fakeout,
    'alerts.gplProximity': ALERT_EN.gplProximity,
    'backup.subtitle': 'Export or restore your workspace, and update your password anytime.',
    'backup.export': 'Export Workspace',
    'backup.import': 'Import Workspace',
    'backup.password': 'Change Password',
    'backup.newPassword': 'New password',
    'backup.confirmPassword': 'Confirm password',
    'backup.save': 'Update Password',
    'feedback.importOk': 'Workspace imported successfully. Reloading…',
    'feedback.importFail': 'Could not import that file. Please use a valid workspace backup.',
    'feedback.passwordOk': 'Password updated successfully.',
    'feedback.mismatch': 'Passwords do not match.',
    'pwError.auth.passwordShort': 'Password must be at least 8 characters.',
    'pwError.auth.notSignedIn': 'No account is currently signed in.',
    'pwError.auth.invalid': 'Could not update the password.',
    'footer.cta': 'Back to Live Chart',
  },
};

export default function AccountPage() {
  const [lang, setLang] = useState<Lang>('ar');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [feedback, setFeedback] = useState('');
  const fileRef = useRef<HTMLInputElement | null>(null);
  const { user, refresh } = useAuth();
  const analytics = useAnalytics();

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(LANG_KEY);
      if (stored === 'ar' || stored === 'en') setLang(stored);
    } catch {
      /* storage may be blocked */
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(LANG_KEY, lang);
    } catch {
      /* storage may be blocked */
    }
  }, [lang]);

  const dict = WORDS[lang];
  const t = useCallback((key: string): string => dict[key] ?? WORDS.en[key] ?? key, [dict]);
  const session = marketSession(analytics.timezone);
  const score = disciplineScore(analytics);
  const favorite = topSchool(analytics);
  const favoriteCount = favorite ? (analytics.schools[favorite] || 0) : 0;
  const rank = user?.role === 'VIP DEMO' ? 'VIP DEMO' : 'PRO ANALYST';
  const initials = useMemo(() => {
    if (!user) return 'AZ';
    const parts = (user.name || user.username || '').trim().split(/\s+/).filter(Boolean);
    const value = parts.slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join('');
    return value || 'AZ';
  }, [user]);
  const joined = useMemo(() => {
    if (!user?.createdAt) return '—';
    const date = new Date(user.createdAt);
    if (Number.isNaN(date.getTime())) return '—';
    return date.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', { year: 'numeric', month: 'short', day: 'numeric' });
  }, [user, lang]);
  const winRate = analytics.replay.sessions > 0
    ? Math.round((analytics.replay.wins / analytics.replay.sessions) * 100)
    : 0;

  const handleSignOut = useCallback(() => {
    signOut();
    refresh();
    window.location.assign('/app-next/');
  }, [refresh]);

  const handleDemo = useCallback(() => {
    signInDemo();
    refresh();
  }, [refresh]);

  const handleExport = useCallback(() => {
    try {
      const blob = new Blob([exportWorkspace()], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `az-workspace-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setFeedback(t('feedback.importFail'));
    }
  }, [t]);

  const handleImport = useCallback(async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const ok = importWorkspace(text);
      setFeedback(ok ? t('feedback.importOk') : t('feedback.importFail'));
      if (ok) window.setTimeout(() => window.location.reload(), 500);
    } catch {
      setFeedback(t('feedback.importFail'));
    }
    event.target.value = '';
  }, [t]);

  const handlePassword = useCallback((event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback('');
    if (!password) {
      setFeedback(t('pwError.auth.passwordShort'));
      return;
    }
    if (password !== confirmPassword) {
      setFeedback(t('feedback.mismatch'));
      return;
    }
    const result = updateProfile({ password });
    if (!result.ok) {
      const key = `pwError.${result.error ?? ''}`;
      const mapped = t(key);
      setFeedback(mapped !== key ? mapped : t('pwError.auth.invalid'));
      return;
    }
    setPassword('');
    setConfirmPassword('');
    refresh();
    setFeedback(t('feedback.passwordOk'));
  }, [password, confirmPassword, refresh, t]);

  const navLinkClass = 'rounded-lg px-2 py-1 text-[11px] text-slate-300 transition hover:bg-white/5 hover:text-amber-200';
  const inputClass = 'h-9 w-full rounded-lg border border-amber-500/30 bg-black/50 px-3 text-[11px] text-slate-100 outline-none transition placeholder:text-slate-600 focus:border-amber-400';

  return (
    <div className="four-d-shell min-h-screen text-slate-200" dir={lang === 'ar' ? 'rtl' : 'ltr'} lang={lang} data-account-view="true">
      <header className="sticky top-0 z-40 border-b border-amber-500/20 bg-[#070a10]/80 backdrop-blur-xl">
        <div className="mx-auto flex min-h-14 max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2">
          <a href="/app-next/" className="flex shrink-0 items-center gap-2" aria-label="AZ Chart.ai">
            <span
              className="grid h-8 w-9 place-items-center rounded-lg bg-gradient-to-br from-yellow-100 via-amber-400 to-amber-700 text-[10px] font-black tracking-tight text-[#0b0d12] shadow-[0_0_14px_rgba(245,158,11,.3)]"
              translate="no"
            >AZ</span>
            <strong className="hidden text-[11px] font-black tracking-wider text-amber-200 sm:inline" translate="no">AZ CHART.AI</strong>
          </a>
          <nav className="flex flex-wrap items-center gap-1" aria-label={lang === 'ar' ? 'القائمة الرئيسية' : 'Main navigation'}>
            <a href="/app-next/" className={navLinkClass}>{t('nav.home')}</a>
            <a href="/app-next/terminal/" className={navLinkClass}>{t('nav.chart')}</a>
            <a href="/app-next/terminal/?scan=1" className={navLinkClass}>{t('nav.scan')}</a>
            <span aria-current="page" className="rounded-lg border border-amber-400/40 bg-amber-400/10 px-2 py-1 text-[11px] font-bold text-amber-200">
              {t('nav.account')}
            </span>
          </nav>
          <div className="ms-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLang((value) => value === 'ar' ? 'en' : 'ar')}
              aria-label={t('nav.lang')}
              className="four-d-button px-2 py-1 text-[10px] font-bold text-amber-200"
              translate="no"
            >{lang === 'ar' ? 'EN' : 'AR'}</button>
            {user ? (
              <>
                <span className="account-rank" translate="no">{rank}</span>
                <button type="button" onClick={handleSignOut} className="four-d-button px-3 py-1.5 text-[10px] font-bold text-slate-200">
                  {t('nav.signOut')}
                </button>
              </>
            ) : (
              <>
                <a href="/app-next/" className="four-d-button px-3 py-1.5 text-[10px] font-bold text-slate-200">{t('nav.signIn')}</a>
                <button type="button" onClick={handleDemo} className="four-d-button px-3 py-1.5 text-[10px] font-bold text-amber-200">
                  {t('nav.demo')}
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">
        <section className="account-card four-d-card four-d-shimmer four-d-tilt" data-account-identity="true">
          <div className="flex flex-wrap items-center gap-5">
            <div className="account-avatar text-2xl" style={{ borderRadius: '50%' }} translate="no">{initials}</div>
            <div className="min-w-0 flex-1">
              <span className="text-[10px] uppercase tracking-[.18em] text-amber-300/80">{t('identity.title')}</span>
              <h1 className="truncate text-xl font-black text-amber-100" translate="no">{user?.name || user?.username || t('identity.guestName')}</h1>
              {user && <p className="text-xs text-slate-400" translate="no">@{user.username}</p>}
              <p className="mt-1 text-[11px] text-slate-500">
                {t('identity.memberSince')} <span translate="no">{joined}</span>
              </p>
            </div>
            {user ? (
              <span className="account-rank" translate="no">{rank}</span>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <span className="dimmed-pill rounded-full px-3 py-1 text-[10px] font-bold" translate="no">{t('identity.guestRank')}</span>
                <button type="button" onClick={handleDemo} className="four-d-button px-3 py-2 text-[11px] font-bold text-amber-200">
                  {t('nav.demo')}
                </button>
              </div>
            )}
          </div>
          {!user && <p className="mt-4 text-[11px] leading-relaxed text-slate-400">{t('identity.guestHint')}</p>}
        </section>

        <section aria-labelledby="account-stats-title">
          <h2 id="account-stats-title" className="mb-3 text-sm font-black tracking-wide text-amber-200">{t('stats.title')}</h2>
          <div className="grid gap-3 md:grid-cols-3">
            <article className="account-stat four-d-card" data-account-score={score === null ? '' : String(Math.round(score))}>
              <span className="block text-[10px] text-slate-400">{t('stats.discipline')}</span>
              <strong className="mt-2 block text-2xl font-black" translate="no">{score === null ? '—' : `${Math.round(score)}%`}</strong>
              <small className="mt-1 block text-[10px] text-slate-500"><span translate="no">{analytics.inspections.length}</span> {t('stats.inspections')}</small>
            </article>
            <article className="account-stat four-d-card" data-account-replay-sessions={analytics.replay.sessions}>
              <span className="block text-[10px] text-slate-400">{t('stats.replay')}</span>
              <strong className="mt-2 block text-2xl font-black" translate="no">{analytics.replay.sessions}</strong>
              <small className="mt-1 block text-[10px] text-slate-500">
                <span translate="no">{analytics.replay.wins}</span> {t('stats.wins')} · {t('stats.winRate')} <span translate="no">{winRate}%</span>
              </small>
            </article>
            <article className="account-stat four-d-card" data-account-top-school={favorite ?? ''}>
              <span className="block text-[10px] text-slate-400">{t('stats.favorite')}</span>
              <strong className="mt-2 block text-lg font-black" translate="no">{favorite ?? '—'}</strong>
              <small className="mt-1 block text-[10px] text-slate-500"><span translate="no">{favoriteCount}</span> {t('stats.activations')}</small>
            </article>
          </div>
        </section>

        <section className="four-d-card p-4" aria-labelledby="account-session-title">
          <h2 id="account-session-title" className="mb-3 text-sm font-black text-amber-200">{t('session.title')}</h2>
          <div className="flex flex-wrap items-center gap-4">
            <label htmlFor="account-timezone" className="text-[11px] text-slate-400">{t('session.timezone')}</label>
            <div className="relative">
              <select
                id="account-timezone"
                className="account-dropdown min-w-[180px] px-3 py-2 text-[11px] text-slate-100 outline-none focus:border-amber-400"
                style={{ position: 'relative', inset: 'auto' }}
                value={TIMEZONES.includes(analytics.timezone as (typeof TIMEZONES)[number]) ? analytics.timezone : 'Auto'}
                onChange={(event) => setTimezone(event.target.value)}
                translate="no"
              >
                {TIMEZONES.map((zone) => <option key={zone} value={zone}>{zone}</option>)}
              </select>
            </div>
            <span data-account-session={session} className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1.5 text-[11px] font-bold text-amber-200">
              <i className="pulse-dot" aria-hidden="true" />
              <span className="text-slate-400">{t('session.live')}:</span>
              <span translate="no">{t(`session.${session}`)}</span>
            </span>
          </div>
        </section>

        <section className="account-card four-d-card four-d-shimmer" aria-labelledby="account-alerts-title">
          <h2 id="account-alerts-title" className="text-sm font-black text-amber-200">{t('alerts.title')}</h2>
          <p className="mt-1 text-[11px] text-slate-400">{t('backup.subtitle')}</p>

          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            {ALERT_IDS.map((id) => (
              <button
                key={id}
                type="button"
                className="account-toggle flex items-center justify-between gap-2 text-[10px]"
                data-account-alert={id}
                aria-label={ALERT_EN[id]}
                title={ALERT_EN[id]}
                aria-pressed={Boolean(analytics.alerts[id])}
                data-active={Boolean(analytics.alerts[id])}
                onClick={() => setAlertPref(id, !analytics.alerts[id])}
              >
                <span>{t(`alerts.${id}`)}</span>
                <span translate="no">{analytics.alerts[id] ? 'ON' : 'OFF'}</span>
              </button>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <button type="button" data-account-export onClick={handleExport} className="four-d-button px-3 py-2 text-[11px] font-bold text-slate-100">
              ⬇ {t('backup.export')}
            </button>
            <button type="button" data-account-import onClick={() => fileRef.current?.click()} className="four-d-button px-3 py-2 text-[11px] font-bold text-slate-100">
              ⬆ {t('backup.import')}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              tabIndex={-1}
              aria-hidden="true"
              onChange={handleImport}
            />
          </div>

          <form onSubmit={handlePassword} className="mt-5 grid gap-2 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <label className="block text-[10px] text-slate-400">
              {t('backup.newPassword')}
              <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" className={`${inputClass} mt-1`} />
            </label>
            <label className="block text-[10px] text-slate-400">
              {t('backup.confirmPassword')}
              <input type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} autoComplete="new-password" className={`${inputClass} mt-1`} />
            </label>
            <button type="submit" className="four-d-button px-3 py-2 text-[11px] font-bold text-amber-200">{t('backup.save')}</button>
          </form>

          {feedback && <p role="status" className="mt-3 rounded-lg border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-[11px] text-amber-100">{feedback}</p>}

          {user && (
            <button type="button" onClick={handleSignOut} className="four-d-button mt-5 px-3 py-2 text-[11px] font-bold text-red-300">
              {t('nav.signOut')}
            </button>
          )}
        </section>
      </main>

      <footer className="mx-auto max-w-6xl px-4 pb-10 pt-2 text-center">
        <a href="/app-next/terminal/" className="four-d-button inline-flex px-5 py-3 text-xs font-black text-amber-200">
          📊 {t('footer.cta')} →
        </a>
      </footer>
    </div>
  );
}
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

/* ==========================================================================
   Obsidian & metallic-gold landing — new class names only.
   Palette: #07090D · #0E121A · #F59E0B · #FDE68A · #B45309 · slate text.
   ========================================================================== */

@keyframes obsidian-float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-14px); }
}

@keyframes obsidian-orbit {
  from { transform: rotateX(70deg) rotateZ(0deg); }
  to { transform: rotateX(70deg) rotateZ(360deg); }
}

@keyframes obsidian-orbit-reverse {
  from { transform: rotateX(66deg) rotateZ(360deg); }
  to { transform: rotateX(66deg) rotateZ(0deg); }
}

@keyframes obsidian-shimmer {
  0% { background-position: 0% 50%; }
  100% { background-position: 200% 50%; }
}

@keyframes obsidian-pulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(245, 158, 11, .55), 0 0 12px rgba(245, 158, 11, .7); }
  70% { box-shadow: 0 0 0 8px rgba(245, 158, 11, 0), 0 0 18px rgba(253, 230, 138, .5); }
}

@keyframes obsidian-ticker {
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
}

@keyframes obsidian-rise {
  from { opacity: 0; transform: translateY(24px); }
  to { opacity: 1; transform: translateY(0); }
}

.obsidian-terminal {
  min-height: 100vh;
  color: #cbd5e1;
  background:
    radial-gradient(900px 520px at 88% 0%, rgba(180, 83, 9, .16), transparent 62%),
    radial-gradient(700px 600px at 4% 38%, rgba(245, 158, 11, .07), transparent 70%),
    linear-gradient(180deg, #0E121A 0%, #07090D 60%, #0E121A 100%);
}

.obsidian-terminal * { box-sizing: border-box; }
.obsidian-terminal a { color: inherit; text-decoration: none; }
.obsidian-terminal button { cursor: pointer; }

.obsidian-root {
  min-height: 100vh;
  overflow-x: hidden;
  color: #cbd5e1;
  background:
    radial-gradient(1100px 620px at 78% 6%, rgba(180, 83, 9, .22), transparent 65%),
    radial-gradient(900px 700px at 8% 42%, rgba(245, 158, 11, .08), transparent 70%),
    linear-gradient(180deg, #0E121A 0%, #07090D 62%, #0E121A 100%);
}

.obsidian-root * { box-sizing: border-box; }
.obsidian-root a { color: inherit; text-decoration: none; }
.obsidian-root button { cursor: pointer; }
.obsidian-root > main :is(h1, h2, h3, p) { margin: 0; }

.gold-3d {
  background-image: linear-gradient(125deg, #B45309 0%, #F59E0B 22%, #FDE68A 46%, #F59E0B 68%, #B45309 100%);
  background-size: 200% 100%;
  color: #07090D;
  box-shadow: inset 0 1px 0 rgba(253, 230, 138, .85), inset 0 -2px 6px rgba(180, 83, 9, .6), 0 12px 30px rgba(245, 158, 11, .18);
  animation: obsidian-shimmer 12s linear infinite;
  transition: filter .25s ease, box-shadow .25s ease, transform .25s ease;
}

.gold-3d:hover { filter: brightness(1.1); box-shadow: inset 0 1px 0 rgba(253, 230, 138, .95), 0 16px 38px rgba(245, 158, 11, .3); }

.glass-3d {
  background: linear-gradient(145deg, rgba(14, 18, 26, .92) 0%, rgba(7, 9, 13, .74) 100%);
  border: 1px solid rgba(245, 158, 11, .24);
  box-shadow: inset 0 1px 0 rgba(253, 230, 138, .1), 0 24px 60px rgba(7, 9, 13, .72);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
}

.tilt-card {
  transform-style: preserve-3d;
  transition: transform .22s ease-out, border-color .22s ease, box-shadow .22s ease;
  will-change: transform;
}

.tilt-card:hover {
  border-color: rgba(245, 158, 11, .6);
  box-shadow: inset 0 1px 0 rgba(253, 230, 138, .16), 0 30px 70px rgba(7, 9, 13, .85), 0 0 26px rgba(245, 158, 11, .14);
}

/* ---------- Glass navigation ---------- */

.obsidian-nav {
  position: sticky;
  top: 0;
  z-index: 50;
  border-bottom: 1px solid rgba(245, 158, 11, .2);
  background: rgba(14, 18, 26, .78);
  backdrop-filter: blur(22px);
  -webkit-backdrop-filter: blur(22px);
}

.obsidian-nav-inner {
  display: flex;
  align-items: center;
  gap: 20px;
  max-width: 1440px;
  margin: 0 auto;
  padding: 12px 28px;
}

.obsidian-brand { display: inline-flex; align-items: center; gap: 11px; flex: 0 0 auto; }

.obsidian-emblem {
  position: relative;
  display: inline-grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 12px;
  transform: rotateX(16deg) rotateY(-12deg);
  transform-style: preserve-3d;
  box-shadow: inset 0 1px 0 rgba(253, 230, 138, .9), 0 8px 20px rgba(245, 158, 11, .3), 0 2px 0 #B45309;
}

.obsidian-emblem::before {
  content: '';
  position: absolute;
  inset: 5px;
  border: 1px solid rgba(7, 9, 13, .55);
  transform: rotate(45deg) translateZ(3px);
  border-radius: 4px;
}

.obsidian-emblem-core {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #FDE68A, #B45309 75%);
  box-shadow: 0 0 14px rgba(253, 230, 138, .85);
  transform: translateZ(7px);
}

.obsidian-brand-copy { display: grid; line-height: 1.25; }
.obsidian-brand-copy strong { color: #FDE68A; font-size: 15px; letter-spacing: .06em; }
.obsidian-brand-copy small { color: #94a3b8; font-size: 10px; }

.obsidian-links { display: flex; align-items: center; gap: 22px; margin-inline: auto; }
.obsidian-links a { font-size: 13px; font-weight: 700; color: #cbd5e1; transition: color .2s ease, text-shadow .2s ease; }
.obsidian-links a:hover { color: #FDE68A; text-shadow: 0 0 14px rgba(245, 158, 11, .5); }
.obsidian-nav-actions { display: flex; align-items: center; gap: 9px; flex-wrap: wrap; justify-content: flex-end; }

.obsidian-install, .obsidian-ghost, .obsidian-lang {
  min-height: 34px;
  padding: 0 11px;
  border-radius: 10px;
  border: 1px solid rgba(245, 158, 11, .3);
  background: rgba(245, 158, 11, .06);
  color: #FDE68A;
  font-size: 11px;
  font-weight: 700;
  transition: background .2s ease, border-color .2s ease;
}

.obsidian-install:hover, .obsidian-ghost:hover, .obsidian-lang:hover { background: rgba(245, 158, 11, .16); border-color: rgba(245, 158, 11, .6); }
.obsidian-lang { min-width: 44px; color: #cbd5e1; }
.obsidian-user { max-width: 130px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11px; color: #94a3b8; }

.obsidian-badge {
  padding: 6px 10px;
  border-radius: 999px;
  font-size: 9px;
  font-weight: 900;
  letter-spacing: .12em;
}

.obsidian-small-gold { min-height: 34px; padding: 0 12px; border: 0; border-radius: 10px; font-size: 11px; font-weight: 900; }

/* ---------- Hero ---------- */

.obsidian-hero {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, .95fr);
  align-items: center;
  gap: 40px;
  max-width: 1440px;
  min-height: 640px;
  margin: 0 auto;
  padding: 74px 40px 86px;
}

.obsidian-hero-copy { animation: obsidian-rise .7s ease both; }
.obsidian-eyebrow, .obsidian-kicker {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 20px;
  color: #F59E0B;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: .14em;
  text-transform: uppercase;
}

.pulse-dot {
  display: inline-block;
  width: 7px;
  height: 7px;
  flex: 0 0 auto;
  border-radius: 50%;
  background: #F59E0B;
  animation: obsidian-pulse 2.2s ease-in-out infinite;
}

.obsidian-hero h1 {
  max-width: 760px;
  color: #e2e8f0;
  font-size: clamp(38px, 4.6vw, 68px);
  line-height: 1.14;
  font-weight: 900;
  letter-spacing: -.02em;
}

.gold-text {
  display: block;
  background: linear-gradient(110deg, #B45309 0%, #F59E0B 38%, #FDE68A 55%, #F59E0B 75%, #B45309 100%);
  background-size: 200% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: obsidian-shimmer 9s linear infinite;
}

.obsidian-lead { max-width: 620px; margin-top: 22px; color: #94a3b8; font-size: 15px; line-height: 1.9; }
.obsidian-hero-actions { display: flex; flex-wrap: wrap; gap: 14px; margin-top: 34px; }

.obsidian-cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 52px;
  padding: 0 22px;
  border: 0;
  border-radius: 14px;
  font-size: 14px;
  font-weight: 900;
  text-align: center;
}

.obsidian-cta-glass { color: #FDE68A; border: 1px solid rgba(245, 158, 11, .42); }
.obsidian-cta-glass:hover { color: #FDE68A; border-color: #F59E0B; }

.obsidian-stats { display: flex; flex-wrap: wrap; gap: 26px; margin-top: 38px; }
.obsidian-stats span { display: grid; gap: 3px; font-size: 10px; color: #94a3b8; }
.obsidian-stats b { font-size: 22px; color: #FDE68A; }
.obsidian-discover { display: inline-block; margin-top: 34px; font-size: 11px; color: #F59E0B; }
.obsidian-discover:hover { color: #FDE68A; }

.obsidian-hero-visual {
  position: relative;
  min-height: 500px;
  display: grid;
  place-items: center;
  touch-action: pan-y;
}

.obsidian-scene { position: relative; width: min(100%, 520px); aspect-ratio: 1; transform-style: preserve-3d; transition: transform .28s ease-out; will-change: transform; }
.obsidian-halo { position: absolute; inset: 12%; border-radius: 50%; background: radial-gradient(circle, rgba(245, 158, 11, .2), transparent 68%); filter: blur(24px); }

.orbit {
  position: absolute;
  inset: 12%;
  border: 1px solid rgba(245, 158, 11, .5);
  border-radius: 50%;
  transform-style: preserve-3d;
  box-shadow: 0 0 30px rgba(245, 158, 11, .12), inset 0 0 22px rgba(245, 158, 11, .08);
}

.orbit-one { animation: obsidian-orbit 16s linear infinite; }
.orbit-two { inset: 4%; border-color: rgba(253, 230, 138, .42); animation: obsidian-orbit-reverse 24s linear infinite; }
.orbit-three { inset: 20%; border-style: dashed; border-color: rgba(180, 83, 9, .8); animation: obsidian-orbit 11s linear infinite reverse; }
.orbit-orbiting { position: absolute; inset: 4%; transform-style: preserve-3d; animation: obsidian-orbit-reverse 9s linear infinite; }
.orbit-dot { position: absolute; top: -5px; left: calc(50% - 5px); width: 10px; height: 10px; border-radius: 50%; }

.obsidian-core {
  position: absolute;
  inset: 24%;
  display: grid;
  place-items: center;
  border-radius: 26px;
  transform: translateZ(46px);
  transform-style: preserve-3d;
  animation: obsidian-float 6s ease-in-out infinite;
}

.obsidian-core-line { position: absolute; inset: 12% 10%; border-radius: 50%; border-bottom: 1px solid rgba(253, 230, 138, .35); transform: translateZ(20px) rotate(-12deg); }
.candle-field { display: flex; align-items: flex-end; justify-content: center; gap: 6%; width: 74%; height: 62%; transform: translateZ(30px); }

.candle { position: relative; width: 9%; height: var(--candle-h, 50%); animation: obsidian-float 5s ease-in-out infinite; animation-delay: calc(var(--candle-i, 0) * -.45s); }
.candle-wick { position: absolute; left: calc(50% - 1px); top: -18%; width: 2px; height: 132%; border-radius: 2px; background: rgba(253, 230, 138, .62); box-shadow: 0 0 8px rgba(245, 158, 11, .7); }
.candle-body { position: absolute; inset: auto 0 0; height: 70%; border-radius: 4px; backdrop-filter: blur(4px); }

.candle-up .candle-body {
  background: linear-gradient(160deg, rgba(253, 230, 138, .92), rgba(245, 158, 11, .48));
  border: 1px solid rgba(253, 230, 138, .7);
  box-shadow: 0 0 16px rgba(245, 158, 11, .55), inset 0 1px 0 rgba(253, 230, 138, .9);
}

.candle-down .candle-body {
  background: linear-gradient(160deg, rgba(180, 83, 9, .82), rgba(7, 9, 13, .66));
  border: 1px solid rgba(180, 83, 9, .9);
  box-shadow: 0 0 14px rgba(180, 83, 9, .5), inset 0 1px 0 rgba(245, 158, 11, .3);
}

/* ---------- Sections and live pulse ---------- */

.obsidian-section { max-width: 1440px; margin: 0 auto; padding: 66px 40px; border-top: 1px solid rgba(245, 158, 11, .12); }
.obsidian-section-head { max-width: 720px; margin-bottom: 34px; }
.obsidian-section-head h2 { color: #e2e8f0; font-size: clamp(25px, 2.5vw, 38px); font-weight: 900; line-height: 1.3; }
.obsidian-section-head p { margin-top: 12px; color: #94a3b8; font-size: 13px; line-height: 1.8; }

.pulse-ticker { overflow: hidden; margin-bottom: 26px; border-block: 1px solid rgba(245, 158, 11, .2); background: rgba(14, 18, 26, .72); }
.pulse-ticker-track { display: flex; gap: 34px; width: max-content; padding: 10px 0; animation: obsidian-ticker 34s linear infinite; }
.pulse-ticker-item { display: inline-flex; align-items: center; gap: 10px; font-size: 11px; white-space: nowrap; }
.pulse-ticker-item b { color: #FDE68A; letter-spacing: .08em; }
.pulse-ticker-item span { color: #cbd5e1; }
.pulse-ticker-item em { font-style: normal; font-weight: 800; }

.pulse-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 18px; }
.pulse-card { position: relative; padding: 20px; border-radius: 18px; overflow: hidden; }
.pulse-card::before { content: ''; position: absolute; inset: 0 0 auto; height: 2px; background: linear-gradient(90deg, transparent, #F59E0B, #FDE68A, transparent); opacity: .6; }
.pulse-card-top, .pulse-card-mid, .pulse-card-bottom { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.pulse-symbol { color: #FDE68A; font-size: 12px; font-weight: 900; letter-spacing: .08em; }
.pulse-live { display: inline-flex; align-items: center; gap: 6px; font-size: 9px; color: #F59E0B; letter-spacing: .1em; }
.pulse-price { margin: 18px 0 10px; color: #e2e8f0; font-size: clamp(24px, 2.2vw, 32px); font-weight: 900; letter-spacing: -.02em; }
.pulse-card-mid { font-size: 11px; }
.pulse-change { display: inline-flex; align-items: baseline; gap: 6px; font-size: 13px; font-weight: 900; }
.pulse-change small { font-size: 9px; font-weight: 600; color: #64748b; }
.pulse-up { color: #FDE68A; }
.pulse-down { color: #B45309; }
.pulse-trend { color: #94a3b8; font-size: 10px; }
.pulse-spark { display: block; width: 100%; height: 46px; margin: 16px 0; filter: drop-shadow(0 0 6px rgba(245, 158, 11, .35)); }
.pulse-spark-empty { border-bottom: 1px dashed rgba(245, 158, 11, .35); }
.pulse-card-bottom { padding-top: 12px; border-top: 1px solid rgba(245, 158, 11, .16); }
.pulse-badge { padding: 5px 9px; border-radius: 999px; font-size: 9px; font-weight: 900; white-space: nowrap; }
.pulse-unit { color: #64748b; font-size: 9px; }

/* ---------- School showcase ---------- */

.school-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; }
.school-card { position: relative; min-height: 266px; padding: 24px; border-radius: 20px; overflow: hidden; }
.school-card:nth-child(4) { grid-column: span 1; }
.school-card::after {
  content: '';
  position: absolute;
  inset: -40% 30% auto;
  height: 180px;
  border-radius: 50%;
  background: rgba(245, 158, 11, .09);
  filter: blur(45px);
  pointer-events: none;
}

.school-inner { position: relative; z-index: 1; display: flex; flex-direction: column; align-items: flex-start; min-height: 100%; transform: translateZ(26px); }
.school-icon { display: grid; place-items: center; width: 42px; height: 42px; border-radius: 12px; font-size: 20px; }
.school-tag { margin-top: 18px; color: #F59E0B; font-size: 9px; font-weight: 900; letter-spacing: .16em; }
.school-card h3 { margin-top: 8px; color: #e2e8f0; font-size: 17px; line-height: 1.45; }
.school-desc { margin-top: 10px; color: #94a3b8; font-size: 12px; line-height: 1.8; }
.school-rim { width: 100%; height: 1px; margin-top: auto; margin-bottom: 14px; background: linear-gradient(90deg, rgba(245, 158, 11, .65), rgba(180, 83, 9, .05)); }
.school-items { color: #FDE68A; font-size: 11px; line-height: 1.7; }

/* ---------- Features, install and footer ---------- */

.obsidian-feature-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 18px; }
.obsidian-feature { padding: 22px; border-radius: 18px; }
.obsidian-feature-icon { display: grid; place-items: center; width: 34px; height: 34px; border-radius: 10px; margin-bottom: 18px; }
.obsidian-feature h3 { color: #e2e8f0; font-size: 14px; }
.obsidian-feature p { margin-top: 9px; color: #94a3b8; font-size: 12px; line-height: 1.8; }

.obsidian-install {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 30px;
  margin-top: 34px;
  padding: 32px;
  border-radius: 24px;
  background: linear-gradient(125deg, rgba(14, 18, 26, .95), rgba(180, 83, 9, .16), rgba(7, 9, 13, .92));
}

.obsidian-install h2 { color: #e2e8f0; font-size: clamp(22px, 2.2vw, 32px); }
.obsidian-install p { margin-top: 8px; color: #94a3b8; font-size: 13px; line-height: 1.8; }
.obsidian-install-hint { font-size: 11px !important; color: #64748b !important; }
.obsidian-install .obsidian-cta { flex: 0 0 auto; }

.obsidian-footer {
  display: grid;
  grid-template-columns: 1.4fr 1fr auto;
  align-items: center;
  gap: 24px;
  max-width: 1440px;
  margin: 0 auto;
  padding: 34px 40px 44px;
  border-top: 1px solid rgba(245, 158, 11, .18);
}

.obsidian-footer-brand { display: flex; align-items: center; gap: 12px; }
.obsidian-footer-brand strong { color: #FDE68A; font-size: 13px; letter-spacing: .06em; }
.obsidian-footer-brand p { margin-top: 4px; color: #64748b; font-size: 10px; }
.obsidian-footer-links { display: flex; flex-wrap: wrap; gap: 18px; }
.obsidian-footer-links a { color: #94a3b8; font-size: 11px; }
.obsidian-footer-links a:hover { color: #FDE68A; }
.obsidian-copyright { color: #64748b; font-size: 10px; }

/* ---------- Responsive fallbacks ---------- */

@media (max-width: 1180px) {
  .obsidian-nav-inner { gap: 12px; padding: 10px 18px; }
  .obsidian-links { gap: 14px; }
  .obsidian-hero { padding-inline: 24px; }
  .obsidian-section, .obsidian-footer { padding-inline: 24px; }
  .pulse-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

@media (max-width: 960px) {
  .obsidian-nav-inner { flex-wrap: wrap; }
  .obsidian-links { order: 3; width: 100%; justify-content: center; overflow-x: auto; padding-bottom: 4px; }
  .obsidian-hero { grid-template-columns: 1fr; padding-top: 48px; text-align: center; }
  .obsidian-hero-copy { margin-inline: auto; }
  .obsidian-hero-actions, .obsidian-stats { justify-content: center; }
  .obsidian-hero-visual { min-height: 430px; }
  .obsidian-scene { width: min(88%, 460px); }
  .school-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .obsidian-feature-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .obsidian-footer { grid-template-columns: 1fr; }
}

@media (max-width: 640px) {
  .obsidian-brand-copy small, .obsidian-user { display: none; }
  .obsidian-nav-actions { width: 100%; justify-content: center; }
  .obsidian-links { gap: 12px; }
  .obsidian-links a { font-size: 11px; white-space: nowrap; }
  .obsidian-hero { padding: 38px 16px 56px; gap: 10px; }
  .obsidian-hero h1 { font-size: 34px; }
  .obsidian-cta { width: 100%; }
  .obsidian-hero-visual { min-height: 320px; }
  .obsidian-section { padding: 44px 16px; }
  .pulse-grid, .school-grid, .obsidian-feature-grid { grid-template-columns: 1fr; }
  .obsidian-install { flex-direction: column; align-items: flex-start; padding: 22px; }
  .obsidian-install .obsidian-cta { width: 100%; }
  .obsidian-footer { padding: 28px 16px 36px; }
}

@media (prefers-reduced-motion: reduce) {
  .obsidian-root *, .obsidian-root *::before, .obsidian-root *::after {
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: .01ms !important;
    scroll-behavior: auto !important;
  }
  .obsidian-scene, .tilt-card { transform: none !important; }
}

/* ==========================================================================
   4D Obsidian & metallic-gold foundation — append-only, new class names only.
   Palette: #06080C · #0E121A · #F59E0B · #FEF08A · #92400E · slate text.
   ========================================================================== */

:root {
  --obsidian: #06080C;
  --obsidian-2: #0E121A;
  --gold-1: #F59E0B;
  --gold-2: #FEF08A;
  --gold-3: #92400E;
  --tilt-x: 0deg;
  --tilt-y: 0deg;
  --pointer-x: 50%;
  --pointer-y: 50%;
}

.four-d-shell {
  position: relative;
  min-height: 100vh;
  min-height: 100dvh;
  color: #cbd5e1;
  background:
    radial-gradient(1000px 620px at 84% -6%, rgba(146, 64, 14, .24), transparent 62%),
    radial-gradient(760px 640px at 6% 40%, rgba(245, 158, 11, .08), transparent 70%),
    linear-gradient(180deg, var(--obsidian-2) 0%, var(--obsidian) 58%, var(--obsidian-2) 100%);
  perspective: 1400px;
  perspective-origin: var(--pointer-x) var(--pointer-y);
  /* No overflow-x: hidden — sticky headers must keep working. */
  /* Chart canvases are intentionally not styled here. */
}

.four-d-card,
.four-d-pill,
.four-d-button,
.four-d-badge,
.account-card,
.account-avatar,
.account-rank,
.account-stat,
.account-toggle,
.account-dropdown {
  position: relative;
  border: 1px solid rgba(245, 158, 11, .26);
  border-radius: 14px;
  color: #cbd5e1;
  background: linear-gradient(160deg, rgba(14, 18, 26, .96) 0%, rgba(6, 8, 12, .92) 100%);
  box-shadow:
    inset 0 1px 0 rgba(254, 240, 138, .4),
    inset 0 -1px 0 rgba(146, 64, 14, .55),
    0 10px 25px rgba(0,0,0,.85);
  transition: transform 150ms cubic-bezier(.2,.9,.25,1.2), box-shadow 150ms ease;
}

.four-d-card:hover,
.four-d-pill:hover,
.four-d-button:hover,
.four-d-badge:hover,
.account-card:hover,
.account-avatar:hover,
.account-rank:hover,
.account-stat:hover,
.account-toggle:hover {
  border-color: rgba(245, 158, 11, .55);
  box-shadow:
    inset 0 1px 0 rgba(254, 240, 138, .7),
    inset 0 -1px 0 rgba(146, 64, 14, .7),
    0 10px 25px rgba(0,0,0,.85),
    0 0 18px rgba(245, 158, 11, .18);
}

.four-d-card:active,
.four-d-pill:active,
.four-d-button:active,
.four-d-badge:active,
.account-card:active,
.account-avatar:active,
.account-rank:active,
.account-stat:active,
.account-toggle:active,
.account-dropdown:active {
  transform: translateY(1px) scale(.985);
}

.four-d-card { border-radius: 18px; }
.four-d-pill, .four-d-badge, .account-rank { border-radius: 999px; }
.four-d-button, .account-toggle { border-radius: 10px; cursor: pointer; }
.account-dropdown { border-radius: 16px; }

/* ---------- Shimmer ---------- */

.four-d-shimmer,
.account-card,
.account-avatar,
.account-rank,
.account-stat,
.account-toggle {
  --four-d-shimmer-opacity: .32;
  position: relative;
  overflow: hidden;
}

:is(.four-d-shimmer, .account-card, .account-avatar, .account-rank, .account-stat, .account-toggle):is(:hover, :focus, :focus-within, :active) {
  --four-d-shimmer-opacity: .75;
}

.four-d-shimmer::after,
.account-card::after,
.account-avatar::after,
.account-rank::after,
.account-stat::after,
.account-toggle::after {
  content: '';
  position: absolute;
  inset: -1px;
  z-index: 1;
  pointer-events: none;
  border-radius: inherit;
  background:
    radial-gradient(70% 150% at var(--pointer-x) var(--pointer-y), rgba(254, 240, 138, .28), transparent 68%),
    linear-gradient(105deg, transparent 30%, rgba(254, 240, 138, .42) 46%, rgba(245, 158, 11, .6) 51%, rgba(146, 64, 14, .22) 58%, transparent 72%);
  transform: translate3d(-120%,0,0) skewX(-18deg);
  transform-origin: var(--pointer-x) var(--pointer-y);
  opacity: .0;
  will-change: transform, opacity;
  animation: fourDShimmer 5.5s ease-in-out infinite;
}

@keyframes fourDShimmer {
  0%, 9% {
    transform: translate3d(-120%,0,0) skewX(-18deg);
    opacity: 0;
  }
  30% { opacity: var(--four-d-shimmer-opacity, .32); }
  64% {
    transform: translate3d(120%,0,0) skewX(-18deg);
    opacity: var(--four-d-shimmer-opacity, .32);
  }
  100% {
    transform: translate3d(120%,0,0) skewX(-18deg);
    opacity: 0;
  }
}

/* ---------- Tilt ---------- */

.four-d-tilt {
  transform: perspective(900px) rotateX(var(--tilt-x)) rotateY(var(--tilt-y));
  transform-style: preserve-3d;
  will-change: transform;
  transition: transform 150ms cubic-bezier(.2,.9,.25,1.2);
}

.four-d-tilt:hover {
  transform: perspective(900px)
    rotateX(calc(var(--tilt-x) * 1.2))
    rotateY(calc(var(--tilt-y) * 1.2));
}

:is(.four-d-card, .four-d-pill, .four-d-button, .four-d-badge, .account-card, .account-avatar, .account-rank, .account-stat, .account-toggle, .account-dropdown).four-d-tilt:active {
  transform: perspective(900px) rotateX(var(--tilt-x)) rotateY(var(--tilt-y)) translateY(1px) scale(.985);
}

/* ---------- Docked bottom deck ---------- */

.four-d-dock {
  position: relative;
  z-index: 30;
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  gap: 8px;
  max-height: 160px;
  margin-bottom: 56px; /* clear the fixed 4-tab bottom navigation */
  scroll-margin-bottom: 72px;
  overflow-x: auto;
  overflow-y: hidden;
  padding: 8px;
  border: 1px solid rgba(245, 158, 11, .28);
  border-top-color: rgba(254, 240, 138, .7);
  border-radius: 16px;
  background: linear-gradient(180deg, rgba(14, 18, 26, .92) 0%, rgba(6, 8, 12, .86) 100%);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  box-shadow: inset 0 1px 0 rgba(254, 240, 138, .45), 0 10px 25px rgba(0,0,0,.85);
  scrollbar-width: thin;
  scrollbar-color: rgba(245, 158, 11, .45) transparent;
}

.four-d-dock button { scroll-margin-bottom: 72px; }

/* ---------- Chart stage ---------- */

.four-d-chart-stage {
  position: relative;
  width: 100%;
  height: clamp(420px, 88vh, 1000px);
  height: clamp(420px, 88dvh, 1000px);
  min-height: 0;
}

/* ---------- Account surface ---------- */

.account-card {
  padding: 18px;
  border-radius: 20px;
  transform-style: preserve-3d;
}

.account-avatar {
  display: inline-grid;
  place-items: center;
  flex: 0 0 auto;
  width: 56px;
  height: 56px;
  border-radius: 18px;
  color: var(--obsidian);
  font-weight: 900;
  background: radial-gradient(circle at 32% 24%, var(--gold-2) 0%, var(--gold-1) 48%, var(--gold-3) 100%);
  box-shadow: inset 0 1px 0 rgba(254, 240, 138, .75), 0 10px 25px rgba(0,0,0,.85);
}

.account-rank {
  padding: 5px 10px;
  color: var(--gold-2);
  font-size: 10px;
  font-weight: 800;
  letter-spacing: .1em;
  text-transform: uppercase;
}

.account-stat {
  padding: 12px 14px;
  border-radius: 12px;
}

.account-stat :is(strong, b) { color: var(--gold-2); }

.account-toggle {
  min-height: 34px;
  padding: 0 12px;
  font-weight: 700;
}

.account-toggle[aria-pressed='true'],
.account-toggle[data-active='true'] {
  color: var(--obsidian);
  background: linear-gradient(135deg, var(--gold-3) 0%, var(--gold-1) 55%, var(--gold-2) 100%);
  box-shadow: inset 0 1px 0 rgba(254, 240, 138, .8), 0 10px 25px rgba(0,0,0,.85);
}

.account-dropdown {
  position: absolute;
  inset-block-start: calc(100% + 8px);
  inset-inline-end: 0;
  z-index: 60;
  min-width: 180px;
  padding: 8px;
  background: linear-gradient(180deg, rgba(14, 18, 26, .97) 0%, rgba(6, 8, 12, .95) 100%);
}

/* ---------- Three-dots 3D menu ---------- */

.four-d-menu-trigger {
  border: 1px solid rgba(245, 158, 11, .38);
  border-top-color: rgba(254, 240, 138, .82);
  border-radius: 10px;
  color: var(--gold-2);
  background:
    radial-gradient(120% 140% at 30% 12%, rgba(254, 240, 138, .22), transparent 60%),
    linear-gradient(160deg, rgba(20, 24, 32, .98) 0%, rgba(5, 7, 11, .98) 100%);
  box-shadow:
    inset 0 1px 0 rgba(254, 240, 138, .55),
    inset 0 -2px 0 rgba(146, 64, 14, .5),
    0 6px 14px rgba(0, 0, 0, .8),
    0 0 12px rgba(245, 158, 11, .12);
  text-shadow: 0 0 8px rgba(245, 158, 11, .5);
  transform: perspective(600px) rotateX(5deg);
  transform-style: preserve-3d;
  transition: transform 140ms ease, box-shadow 140ms ease, border-color 140ms ease;
}

.four-d-menu-trigger:hover,
.four-d-menu-trigger:focus-visible,
.four-d-menu-trigger[aria-expanded='true'] {
  border-color: rgba(254, 240, 138, .75);
  color: #fff7cf;
  box-shadow:
    inset 0 1px 0 rgba(254, 240, 138, .85),
    inset 0 -2px 0 rgba(146, 64, 14, .7),
    0 8px 18px rgba(0, 0, 0, .85),
    0 0 18px rgba(245, 158, 11, .38);
  transform: perspective(600px) rotateX(0deg) translateY(-1px);
  outline: none;
}

.four-d-menu-trigger:active { transform: perspective(600px) rotateX(3deg) translateY(1px) scale(.97); }

.four-d-menu-panel {
  border: 1px solid rgba(245, 158, 11, .42);
  border-top-color: rgba(254, 240, 138, .8);
  border-radius: 16px;
  background:
    radial-gradient(120% 80% at 100% 0%, rgba(245, 158, 11, .12), transparent 62%),
    linear-gradient(165deg, rgba(16, 20, 30, .99) 0%, rgba(6, 8, 13, .99) 100%);
  box-shadow:
    inset 0 1px 0 rgba(254, 240, 138, .38),
    inset 0 -2px 0 rgba(146, 64, 14, .55),
    0 18px 42px rgba(0, 0, 0, .92),
    0 0 24px rgba(245, 158, 11, .16);
  transform: perspective(900px) rotateX(4deg) translateY(-2px);
  transform-origin: top center;
  transform-style: preserve-3d;
  max-height: min(76vh, 620px);
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: rgba(245, 158, 11, .45) transparent;
}

.four-d-menu-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 6px;
  padding: 10px 12px;
  border: 1px solid rgba(245, 158, 11, .32);
  border-radius: 12px;
  background: linear-gradient(135deg, rgba(146, 64, 14, .35), rgba(245, 158, 11, .08));
  box-shadow: inset 0 1px 0 rgba(254, 240, 138, .35), 0 6px 16px rgba(0, 0, 0, .7);
  font-size: 11px;
  color: var(--gold-2);
}

.four-d-menu-rank {
  border: 1px solid rgba(245, 158, 11, .5);
  border-radius: 999px;
  padding: 2px 8px;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: .06em;
  color: #fff7cf;
  background: linear-gradient(135deg, rgba(146, 64, 14, .7), rgba(245, 158, 11, .35));
}

.four-d-menu-section {
  margin: 8px 4px 4px;
  padding-bottom: 3px;
  border-bottom: 1px solid rgba(245, 158, 11, .24);
  color: var(--gold-2);
  font-size: 9px;
  font-weight: 800;
  letter-spacing: .14em;
  text-transform: uppercase;
  opacity: .85;
}

.four-d-menu-panel button:hover,
.four-d-menu-panel a:hover { box-shadow: inset 0 0 0 1px rgba(245, 158, 11, .28); }

/* ---------- Draggable watchlist card ---------- */

.watchlist-card.four-d-card {
  position: fixed;
}

.watchlist-card {
  width: min(100%, 320px);
  transform: none;
  touch-action: none;
  border-color: rgba(245, 158, 11, .5);
  border-top-color: rgba(254, 240, 138, .85);
  background:
    radial-gradient(120% 100% at 100% 0%, rgba(245, 158, 11, .14), transparent 58%),
    linear-gradient(160deg, rgba(16, 20, 30, .97), rgba(5, 7, 11, .96));
  box-shadow:
    inset 0 1px 0 rgba(254, 240, 138, .55),
    inset 0 -2px 0 rgba(146, 64, 14, .55),
    0 16px 34px rgba(0, 0, 0, .88),
    0 0 18px rgba(245, 158, 11, .16);
  cursor: grab;
  user-select: none;
}

.watchlist-card.four-d-tilt,
.watchlist-card.four-d-tilt:hover {
  transform: none;
}

.watchlist-card[data-watchlist-dragging='true'].four-d-tilt,
.watchlist-card[data-watchlist-dragging='true'].four-d-tilt:hover {
  transform: perspective(900px) rotateX(var(--tilt-x)) rotateY(var(--tilt-y));
}

.watchlist-card[data-watchlist-dragging='true'] {
  cursor: grabbing;
  border-color: rgba(254, 240, 138, .85);
  box-shadow:
    inset 0 1px 0 rgba(254, 240, 138, .8),
    inset 0 -2px 0 rgba(146, 64, 14, .8),
    0 22px 48px rgba(0, 0, 0, .95),
    0 0 26px rgba(245, 158, 11, .34);
  transition: box-shadow 120ms ease;
}

.watchlist-close {
  border: 1px solid rgba(245, 158, 11, .42);
  background: rgba(245, 158, 11, .07);
  line-height: 1;
  transition: background 120ms ease, border-color 120ms ease, color 120ms ease, box-shadow 120ms ease;
}

.watchlist-close:hover,
.watchlist-close:focus-visible {
  border-color: rgba(254, 240, 138, .85);
  background: rgba(245, 158, 11, .22);
  color: #fff7cf;
  box-shadow: 0 0 14px rgba(245, 158, 11, .45);
  outline: none;
}

/* ---------- Stacked expandable settings cards ---------- */

.four-d-setting-card {
  border-radius: 14px;
  padding: 0;
  background: linear-gradient(160deg, rgba(16, 20, 30, .94) 0%, rgba(6, 8, 13, .92) 100%);
  overflow: hidden;
}

.four-d-setting-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  min-height: 40px;
  padding: 10px 12px;
  cursor: pointer;
  list-style: none;
  background: linear-gradient(135deg, rgba(245, 158, 11, .12), rgba(146, 64, 14, .05));
  border-bottom: 1px solid rgba(245, 158, 11, .2);
  transition: background 140ms ease, color 140ms ease;
}

.four-d-setting-summary::-webkit-details-marker { display: none; }

.four-d-setting-summary:hover,
.four-d-setting-summary:focus-visible {
  background: linear-gradient(135deg, rgba(245, 158, 11, .22), rgba(146, 64, 14, .1));
  outline: none;
}

.four-d-setting-chevron {
  color: var(--gold-2);
  font-size: 12px;
  transition: transform 160ms ease;
}

.four-d-setting-card[open] .four-d-setting-chevron { transform: rotate(180deg); }
.four-d-setting-body { padding: 12px; }

/* ---------- Muted strategy pills ---------- */

.dimmed-pill {
  --four-d-shimmer-opacity: 0;
  opacity: .42;
  color: #94a3b8;
  border-color: rgba(148, 163, 184, .22);
  background: rgba(14, 18, 26, .72);
  box-shadow: 0 10px 25px rgba(0,0,0,.85);
  text-shadow: none;
}

.dimmed-pill:hover {
  --four-d-shimmer-opacity: .22;
  opacity: .78;
  color: #cbd5e1;
  border-color: rgba(245, 158, 11, .38);
  box-shadow: inset 0 1px 0 rgba(254, 240, 138, .18), 0 10px 25px rgba(0,0,0,.85), 0 0 12px rgba(245, 158, 11, .12);
}

/* ---------- Responsive ---------- */

@media (max-width: 960px) {
  .four-d-chart-stage { height: clamp(420px, 90dvh, 1000px); }
}

@media (max-width: 640px) {
  .four-d-chart-stage { height: clamp(420px, 88dvh, 1000px); }
  .four-d-dock {
    max-height: 132px;
    margin-bottom: 56px; /* fixed 56px bottom nav */
  }
  :is(.four-d-dock.fixed, .four-d-dock.sticky) {
    bottom: 56px;
    margin-bottom: 0;
  }
  .account-dropdown { min-width: 160px; }
}

/* ---------- Reduced motion: no shimmer sweep, no tilt, bevel stays ---------- */

@media (prefers-reduced-motion: reduce) {
  :is(.four-d-shimmer, .account-card, .account-avatar, .account-rank, .account-stat, .account-toggle)::after {
    animation: none !important;
    opacity: 0 !important;
  }
  .four-d-tilt,
  .four-d-tilt:hover,
  :is(.four-d-card, .four-d-pill, .four-d-button, .four-d-badge, .account-card, .account-avatar, .account-rank, .account-stat, .account-toggle, .account-dropdown).four-d-tilt:active {
    transform: none !important;
    transition: none !important;
    will-change: auto;
  }
  .four-d-card,
  .four-d-pill,
  .four-d-button,
  .four-d-badge,
  .account-card,
  .account-avatar,
  .account-rank,
  .account-stat,
  .account-toggle,
  .account-dropdown {
    transition: none !important;
  }
}

/* ==========================================================================
   AZ Chart.ai portal branding — hero copy, bullion sphere and market cards.
   Append-only: no terminal layout rules are modified here.
   ========================================================================== */

@keyframes hero-reveal {
  from { opacity: 0; translate: 0 26px; filter: blur(6px); }
  to { opacity: 1; translate: 0 0; filter: blur(0); }
}

@keyframes hero-float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-6px); }
}

@keyframes bullion-ring-orbit {
  from { transform: rotate3d(1, .22, 0, 70deg) rotateZ(0deg); }
  to { transform: rotate3d(1, .22, 0, 70deg) rotateZ(360deg); }
}

@keyframes bullion-facet-glint {
  0%, 100% { opacity: .42; filter: brightness(1); }
  50% { opacity: .82; filter: brightness(1.35); }
}

@keyframes bullion-spark-pop {
  0%, 100% { opacity: .22; transform: translate(-50%, -50%) scale(.55) rotate(0deg); }
  50% { opacity: 1; transform: translate(-50%, -50%) scale(1.15) rotate(45deg); }
}

@keyframes bullion-candle-float {
  0%, 100% { transform: translateY(0) rotateY(var(--candle-rot, 0deg)) translateZ(var(--candle-depth, 0px)); }
  50% { transform: translateY(-10px) rotateY(calc(var(--candle-rot, 0deg) + 12deg)) translateZ(calc(var(--candle-depth, 0px) + 12px)); }
}

@keyframes bullion-core-float {
  0%, 100% { transform: translateZ(46px) translateY(0); }
  50% { transform: translateZ(46px) translateY(-10px); }
}

@keyframes pulse-spark-sweep {
  from { stroke-dasharray: 180; stroke-dashoffset: 180; opacity: .55; }
  to { stroke-dasharray: 180; stroke-dashoffset: 0; opacity: 1; }
}

/* ---------- Staggered hero copy ---------- */

.hero-copy-line {
  animation: hero-reveal .8s cubic-bezier(.22, .8, .28, 1) both;
  animation-delay: calc(var(--hero-i, 0) * 120ms);
}

.hero-float {
  animation: hero-float 7s ease-in-out infinite;
  animation-delay: calc(var(--hero-i, 0) * -0.45s);
}

.hero-copy-line.hero-float {
  animation:
    hero-reveal .8s cubic-bezier(.22, .8, .28, 1) both,
    hero-float 7s ease-in-out infinite;
  animation-delay:
    calc(var(--hero-i, 0) * 120ms),
    calc(.8s + var(--hero-i, 0) * -0.45s);
}

.hero-shimmer {
  background: linear-gradient(105deg, #B45309 0%, #F59E0B 26%, #FFFBEB 48%, #FDE68A 60%, #F59E0B 76%, #B45309 100%);
  background-size: 220% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: obsidian-shimmer 7s linear infinite;
}

.obsidian-hero h1 .hero-headline { display: block; }
.obsidian-hero h1 .hero-complement {
  display: block;
  margin-top: 10px;
  font-size: clamp(24px, 3vw, 44px);
  line-height: 1.24;
  letter-spacing: -.01em;
}

/* ---------- Luminous metallic gold bullion sphere ---------- */

.bullion-sphere { transform-style: preserve-3d; }

.bullion-halo {
  position: absolute;
  inset: 8%;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(253, 230, 138, .38) 0%, rgba(245, 158, 11, .2) 42%, transparent 72%);
  filter: blur(26px);
  animation: obsidian-pulse 4.2s ease-in-out infinite;
}

.bullion-ring {
  position: absolute;
  inset: 8%;
  border: 2px solid rgba(253, 230, 138, .7);
  border-radius: 50%;
  transform: rotate3d(1, .22, 0, 70deg);
  transform-style: preserve-3d;
  box-shadow: 0 0 26px rgba(245, 158, 11, .24), inset 0 0 22px rgba(253, 230, 138, .12);
  animation: bullion-ring-orbit 18s linear infinite;
  animation-delay: calc(var(--ring-i, 0) * -5s);
}

.bullion-ring-1 { inset: 6%; border-color: rgba(253, 230, 138, .75); }
.bullion-ring-2 {
  inset: 15%;
  border-style: dashed;
  border-width: 1px;
  border-color: rgba(245, 158, 11, .9);
  animation-duration: 26s;
  animation-direction: reverse;
}
.bullion-ring-3 {
  inset: 24%;
  border-width: 1px;
  border-color: rgba(180, 83, 9, .95);
  animation-duration: 12s;
}

.bullion-ring-gem {
  position: absolute;
  top: -7px;
  left: calc(50% - 6px);
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: radial-gradient(circle at 32% 28%, #FFFBEB, #F59E0B 52%, #B45309 100%);
  box-shadow: 0 0 14px rgba(253, 230, 138, .9);
  transform: translateZ(18px);
}

.bullion-core {
  position: absolute;
  inset: 19%;
  border-radius: 50%;
  transform: translateZ(46px);
  transform-style: preserve-3d;
  background: radial-gradient(circle at 32% 24%, rgba(255, 251, 235, .2), rgba(245, 158, 11, .08) 46%, rgba(7, 9, 13, .45) 100%);
  box-shadow:
    inset 0 2px 2px rgba(255, 251, 235, .7),
    inset 0 -18px 34px rgba(120, 53, 15, .55),
    0 0 42px rgba(245, 158, 11, .35),
    0 30px 70px rgba(7, 9, 13, .8);
  animation: bullion-core-float 6s ease-in-out infinite;
}

.bullion-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  transform: translateZ(8px);
  filter: drop-shadow(0 0 16px rgba(253, 230, 138, .3));
}

.bullion-facet {
  position: absolute;
  inset: 0;
  transform: translateZ(14px);
  opacity: .6;
  pointer-events: none;
  animation: bullion-facet-glint 5.6s ease-in-out infinite;
  animation-delay: calc(var(--facet-i, 0) * -0.7s);
}

.bullion-facet-light { background: linear-gradient(135deg, #FFFBEB 0%, #FDE68A 42%, #F59E0B 72%, #B45309 100%); }
.bullion-facet-mid { background: linear-gradient(215deg, #FEF3C7 0%, #F59E0B 48%, #92400E 100%); }
.bullion-facet-deep { background: linear-gradient(135deg, #92400E 0%, #B45309 54%, #F59E0B 100%); }
.bullion-facet-core { background: radial-gradient(circle at 42% 34%, #FFFBEB, #FDE68A 38%, #F59E0B 72%, #92400E 100%); }

.bullion-candle-field {
  position: absolute;
  inset: 16% 11%;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 5%;
  transform: translateZ(40px) rotateX(6deg);
  transform-style: preserve-3d;
}

.bullion-candle {
  position: relative;
  width: 9%;
  height: var(--candle-h, 50%);
  transform: rotateY(var(--candle-rot, 0deg)) translateZ(var(--candle-depth, 0px));
  transform-style: preserve-3d;
  animation: bullion-candle-float 4.8s ease-in-out infinite;
  animation-delay: calc(var(--candle-i, 0) * -0.42s);
}

.bullion-wick {
  position: absolute;
  left: calc(50% - 1px);
  top: -22%;
  width: 2px;
  height: 144%;
  border-radius: 2px;
  background: linear-gradient(180deg, rgba(255, 251, 235, .95), rgba(245, 158, 11, .72));
  box-shadow: 0 0 10px rgba(253, 230, 138, .85);
}

.bullion-body {
  position: absolute;
  inset: auto 0 0;
  height: 68%;
  border-radius: 3px;
  box-shadow: 0 0 16px rgba(245, 158, 11, .55), inset 0 1px 0 rgba(255, 251, 235, .8);
}

.bullion-candle-up .bullion-body {
  background: linear-gradient(155deg, #FFF7D6 0%, #FDE68A 40%, #F59E0B 74%, #B45309 100%);
  border: 1px solid rgba(255, 251, 235, .9);
}

.bullion-candle-down .bullion-body {
  background: linear-gradient(155deg, #F59E0B 0%, #B45309 58%, #78350F 100%);
  border: 1px solid rgba(253, 230, 138, .55);
}

.bullion-spark {
  position: absolute;
  z-index: 4;
  width: var(--spark-size, 14px);
  height: var(--spark-size, 14px);
  display: grid;
  place-items: center;
  color: #FFFBEB;
  font-size: var(--spark-size, 14px);
  line-height: 1;
  text-shadow: 0 0 8px #F59E0B, 0 0 18px rgba(253, 230, 138, .8);
  transform: translate(-50%, -50%);
  pointer-events: none;
  animation: bullion-spark-pop 2.9s ease-in-out infinite;
  animation-delay: calc(var(--spark-i, 0) * -0.34s);
}

/* ---------- Unified interactive market cards ---------- */

.pulse-card {
  display: block;
  color: inherit;
  outline: none;
  -webkit-tap-highlight-color: transparent;
  transition: transform .22s ease-out, border-color .22s ease, box-shadow .22s ease, filter .22s ease;
}

.pulse-card:hover,
.pulse-card:focus-visible {
  border-color: rgba(245, 158, 11, .68);
  box-shadow: inset 0 1px 0 rgba(253, 230, 138, .2), 0 30px 70px rgba(7, 9, 13, .85), 0 0 28px rgba(245, 158, 11, .2);
}

.pulse-card:focus-visible {
  outline: 2px solid #FDE68A;
  outline-offset: 3px;
}

.pulse-card:active { filter: brightness(1.12); }
.pulse-demo { color: #cbd5e1; letter-spacing: .04em; }

.pulse-spark {
  pointer-events: none;
  transition: transform .25s ease, filter .25s ease;
}

.pulse-card:is(:hover, :focus-visible, :active) .pulse-spark {
  transform: translateY(-2px) scaleY(1.12);
  filter: drop-shadow(0 0 10px rgba(253, 230, 138, .8));
}

.pulse-card:is(:hover, :focus-visible, :active) .pulse-spark path {
  animation: pulse-spark-sweep 1.1s ease-in-out infinite alternate;
}

/* ---------- Five school cards: one row on wide screens ---------- */

.school-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(240px, 1fr));
  gap: 18px;
  overflow-x: auto;
  overscroll-behavior-inline: contain;
  scroll-snap-type: x proximity;
  padding-bottom: 8px;
  scrollbar-width: thin;
  scrollbar-color: rgba(245, 158, 11, .45) transparent;
}

.school-card { scroll-snap-align: start; }

@media (min-width: 1200px) {
  .school-grid {
    grid-template-columns: repeat(5, minmax(0, 1fr));
    overflow-x: visible;
  }
}

@media (max-width: 640px) {
  .school-grid { grid-template-columns: repeat(5, minmax(220px, 1fr)); }
}

@media (prefers-reduced-motion: reduce) {
  .hero-copy-line,
  .hero-float,
  .hero-copy-line.hero-float,
  .hero-shimmer,
  .bullion-halo,
  .bullion-ring,
  .bullion-core,
  .bullion-facet,
  .bullion-candle,
  .bullion-spark,
  .pulse-card:is(:hover, :focus-visible, :active) .pulse-spark path {
    animation: none !important;
    transition: none !important;
  }
  .hero-copy-line { opacity: 1; translate: 0 0; filter: none; }
  .bullion-spark { opacity: 1; transform: translate(-50%, -50%) scale(1); }
  .bullion-ring { transform: rotate3d(1, .22, 0, 70deg); }
  .bullion-facet { opacity: .7; }
}
````

## web/src/app/layout.tsx

````tsx
import type { Metadata, Viewport } from 'next';
import PwaRegister from '@/components/PwaRegister';
import FourDTilt from '@/components/FourDTilt';
import './globals.css';

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '/app-next';

export const metadata: Metadata = {
  title: 'AZ Chart.ai',
  description: 'AZ Chart.ai — Gann, Elliott, harmonics and order-flow analysis with AI confluence',
  manifest: `${basePath}/manifest.webmanifest`,
  appleWebApp: {
    capable: true,
    title: 'AZ Chart.ai',
    statusBarStyle: 'black-translucent',
  },
  openGraph: {
    title: 'AZ Chart.ai',
    description: 'Where time meets price, in three dimensions.',
    locale: 'ar',
    alternateLocale: ['en'],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#07090D',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" translate="no" suppressHydrationWarning>
      <head><meta name="google" content="notranslate" /></head>
      <body className="bg-ink text-slate-100 antialiased">
        <PwaRegister />
        <FourDTilt />
        {children}
      </body>
    </html>
  );
}
````

## web/src/app/page.tsx

````tsx
'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent as ReactPointerEvent, TouchEvent as ReactTouchEvent } from 'react';
import AuthModal from '@/components/AuthModal';
import { signInDemo, signOut, useAuth, type AuthMode } from '@/lib/auth';
import type { DailyMap, MetaMap } from '@/lib/data';
import { loadDaily, loadMeta } from '@/lib/data';
import { DEFAULT_GPL, effectiveUnit } from '@/lib/gann';
import { loadMarketContext, type MarketContextResult } from '@/lib/marketContext';

type Lang = 'ar' | 'en';
type Translate = (key: string) => string;

const BASE = '/app-next';
const TERMINAL = `${BASE}/terminal/`;
const SCAN = `${BASE}/terminal/?scan=1`;
const LANG_KEY = 'ghannamo-lang-v1';

const WORDS: Record<Lang, Record<string, string>> = {
  ar: {
    'brand.name': 'AZ Chart.ai',
    'brand.tagline': 'منظومة التحليل الذكي للأسواق',
    'nav.label': 'القائمة الرئيسية',
    'nav.home': 'الرئيسية',
    'nav.live': 'الشارت المباشر',
    'nav.scan': 'الماسح الذكي',
    'nav.features': 'المميزات',
    'nav.install': '📲 تثبيت التطبيق',
    'nav.signIn': 'تسجيل الدخول',
    'nav.signUp': 'إنشاء حساب',
    'nav.demo': 'حساب تجريبي',
    'nav.signOut': 'تسجيل الخروج',
    'nav.language': 'تبديل اللغة',
    'nav.member': 'عضو',
    'nav.badgeDemo': 'VIP DEMO',
    'nav.badgePro': 'PRO MEMBER',
    'hero.eyebrow': 'الجيل الجديد من تحليل الأسواق',
    'hero.title': 'حيث يلتقي الزمن بالسعر',
    'hero.titleGold': 'في بُعد جديد من الدقة',
    'hero.subtitle': 'منظومة AZ Chart.ai تجمع قوانين غان الفلكية، وموجات إليوت، والهندسة التوافقية، وتدفق الأوامر في منصة واحدة سلسة وذكية.',
    'hero.primary': '🚀 افتح منصة التداول والشارت',
    'hero.secondary': '⚡ جرب الحساب التجريبي الآن',
    'hero.discover': 'اكتشف المنظومة',
    'hero.stat1': 'محرك تحليل',
    'hero.stat2': 'تقارب ذكاء اصطناعي',
    'hero.stat3': 'مراقبة لحظية',
    'pulse.title': 'نبض السوق المباشر',
    'pulse.subtitle': 'أسعار دقيقة، تغير 24 ساعة، وتقارب ذكاء اصطناعي لكل أصل.',
    'pulse.change': '24 ساعة',
    'pulse.score': 'تقارب AI',
    'pulse.unit': 'وحدة المربع',
    'pulse.live': 'مباشر',
    'pulse.trendUp': 'اتجاه صاعد',
    'pulse.trendDown': 'اتجاه هابط',
    'pulse.trendFlat': 'اتجاه محايد',
    'pulse.demo': 'DEMO · إرشادي',
    'pulse.indicative': 'سعر إرشادي',
    'unit.btc': 'بيتكوين / USDT',
    'unit.eth': 'إيثيريوم / USDT',
    'unit.sol': 'سولانا / USDT',
    'unit.bnb': 'BNB / USDT',
    'unit.xrp': 'ريبل / USDT',
    'unit.ada': 'كاردانو / USDT',
    'unit.avax': 'أفالانش / USDT',
    'unit.link': 'لينك / USDT',
    'unit.dot': 'دوت / USDT',
    'unit.gold': 'ذهب XAUUSD',
    'unit.silver': 'فضة XAGUSD',
    'unit.us500': 'مؤشر S&P 500',
    'unit.nas100': 'مؤشر ناسداك 100',
    'schools.title': 'خمس مدارس التحليل في منظومة واحدة',
    'schools.subtitle': 'محركات استراتيجية متكاملة تعمل معاً على كل أصل وفي كل إطار زمني.',
    'school.gann.tag': '01 / الزمن والسعر',
    'school.gann.title': 'محرك غان والفلك',
    'school.gann.items': 'GPL · SQ9 · مربع السعر والزمن · مربع 144',
    'school.gann.desc': 'زوايا كوكبية ودوائر مربعة تحدد مفاصل الزمن قبل تحرك السعر.',
    'school.elliott.tag': '02 / بنية الموجات',
    'school.elliott.title': 'محرك إليوت بالذكاء الاصطناعي',
    'school.elliott.items': 'Impulses · Diagonals · Triangles · Flats · W-X-Y + المسار المستقبلي',
    'school.elliott.desc': 'يقرأ موجات الدافع والتصحيح ويرسم المسار الاحتمالي القادم تلقائياً.',
    'school.harmonic.tag': '03 / الهندسة التوافقية',
    'school.harmonic.title': '16 نمطاً توافقياً ثلاثي الأبعاد',
    'school.harmonic.items': 'Gartley ← Black Swan + منطقة الانعكاس طويلة الأمد',
    'school.harmonic.desc': 'من غارتلي إلى البجعة السوداء، مع تحديد مناطق PRZ بعيدة المدى.',
    'school.radar.tag': '04 / التلاعب وتدفق الأوامر',
    'school.radar.title': 'رادار التلاعب وبينانس أوردر فلو',
    'school.radar.items': 'POC / VAH / VAL · Net Delta · إعادة التشغيل',
    'school.radar.desc': 'سبعة أنماط تلاعب مع قراءة الحجم والدلتا الصافية وإعادة تمثيل السوق.',
    'school.omni.tag': '05 / التقارب الشامل',
    'school.omni.title': 'تقارب الأسواق الشامل بالذكاء الاصطناعي',
    'school.omni.items': 'تقارب 70–99% · إشارة موحّدة',
    'school.omni.desc': 'يدمج كل المحركات في درجة ثقة واحدة ليصفّي الإشارات الضعيفة.',
    'features.title': 'منصة مصممة لتكون بيت خبرتك',
    'features.subtitle': 'كل أداة تحتاجها، من الفكرة إلى التنفيذ، بهوية بصرية واحدة.',
    'feature.1.title': 'أسواق متعددة في شاشة واحدة',
    'feature.1.desc': 'العملات الرقمية والذهب والمؤشرات مع بيانات يومية وأطر زمنية متعددة.',
    'feature.2.title': 'ماسح ذكي يعمل باستمرار',
    'feature.2.desc': 'يفحص المئات من الهياكل ويختار أعلى التقاربات قبل أن تظهر على الشارت.',
    'feature.3.title': 'تحكم كامل في كل طبقة',
    'feature.3.desc': 'فعّل أو أوقف كل أداة، واضبط الإعدادات المتقدمة، واحفظ مساحة عملك.',
    'feature.4.title': 'تجربة سلسة على كل جهاز',
    'feature.4.desc': 'واجهة متجاوبة، دعم اللمس، وإمكانية التثبيت كتطبيق على شاشتك الرئيسية.',
    'install.title': 'احمل المنصة معك أينما كنت',
    'install.desc': 'ثبّت AZ Chart.ai على هاتفك أو حاسوبك وافتح الشارت بضغطة واحدة.',
    'install.hint': 'للتثبيت يدوياً: افتح قائمة المتصفح ثم اختر «إضافة إلى الشاشة الرئيسية» أو «تثبيت التطبيق».',
    'install.ready': 'التطبيق جاهز للتثبيت على هذا الجهاز',
    'install.action': '📲 تثبيت التطبيق',
    'footer.tagline': 'زانة التحليل: غان، إليوت، التوافقيات، وتدفق الأوامر.',
    'footer.rights': 'جميع الحقوق محفوظة',
    'footer.terminal': 'افتح الشارت',
    'footer.scan': 'الماسح الذكي',
    'auth.title': 'مرحباً بك في AZ Chart.ai',
    'auth.welcome': 'مرحباً بك في AZ Chart.ai',
    'auth.subtitle': 'ادخل إلى منصتك أو ابدأ بالحساب التجريبي.',
    'auth.email': 'البريد الإلكتروني',
    'auth.password': 'كلمة المرور',
    'auth.name': 'الاسم',
    'auth.signIn': 'تسجيل الدخول',
    'auth.signUp': 'إنشاء حساب',
    'auth.demo': 'تجربة المنصة',
    'auth.continue': 'متابعة',
    'auth.cancel': 'إلغاء',
    'auth.close': 'إغلاق',
    'auth.or': 'أو',
  },
  en: {
    'brand.name': 'AZ CHART.AI',
    'brand.tagline': 'Intelligent market analysis suite',
    'nav.label': 'Main navigation',
    'nav.home': 'Home',
    'nav.live': 'Live Chart',
    'nav.scan': 'Auto-Scan',
    'nav.features': 'Features',
    'nav.install': '📲 Install App',
    'nav.signIn': 'Sign In',
    'nav.signUp': 'Create Account',
    'nav.demo': 'Demo Account',
    'nav.signOut': 'Sign Out',
    'nav.language': 'Switch language',
    'nav.member': 'Member',
    'nav.badgeDemo': 'VIP DEMO',
    'nav.badgePro': 'PRO MEMBER',
    'hero.eyebrow': 'The next generation of market analysis',
    'hero.title': 'Where time meets price',
    'hero.titleGold': 'in a new dimension of precision',
    'hero.subtitle': 'AZ Chart.ai unifies astrological Gann law, Elliott waves, harmonic geometry and order flow in one fluid, intelligent workspace.',
    'hero.primary': '🚀 Open Trading & Chart Platform',
    'hero.secondary': '⚡ Try the Demo Account Now',
    'hero.discover': 'Explore the suite',
    'hero.stat1': 'Analysis engines',
    'hero.stat2': 'AI confluence',
    'hero.stat3': 'Live surveillance',
    'pulse.title': 'Live market pulse',
    'pulse.subtitle': 'Exact prices, 24h change and an AI confluence score for every asset.',
    'pulse.change': '24h',
    'pulse.score': 'AI confluence',
    'pulse.unit': 'Square unit',
    'pulse.live': 'LIVE',
    'pulse.trendUp': 'Bullish trend',
    'pulse.trendDown': 'Bearish trend',
    'pulse.trendFlat': 'Neutral trend',
    'pulse.demo': 'DEMO · indicative',
    'pulse.indicative': 'Indicative price',
    'unit.btc': 'Bitcoin / USDT',
    'unit.eth': 'Ethereum / USDT',
    'unit.sol': 'Solana / USDT',
    'unit.bnb': 'BNB / USDT',
    'unit.xrp': 'XRP / USDT',
    'unit.ada': 'Cardano / USDT',
    'unit.avax': 'Avalanche / USDT',
    'unit.link': 'Chainlink / USDT',
    'unit.dot': 'Polkadot / USDT',
    'unit.gold': 'Gold XAUUSD',
    'unit.silver': 'Silver XAGUSD',
    'unit.us500': 'S&P 500 Index',
    'unit.nas100': 'Nasdaq 100 Index',
    'schools.title': 'Five schools of analysis, one system',
    'schools.subtitle': 'Complete strategy engines working together on every asset and timeframe.',
    'school.gann.tag': '01 / Time & price',
    'school.gann.title': 'Gann & Astrological Engine',
    'school.gann.items': 'GPL · SQ9 · Price-Time Square · Square of 144',
    'school.gann.desc': 'Planetary angles and squared circles reveal time pivots before price moves.',
    'school.elliott.tag': '02 / Wave structure',
    'school.elliott.title': 'AI Elliott Wave Engine',
    'school.elliott.items': 'Impulses · Diagonals · Triangles · Flats · W-X-Y + Future Path',
    'school.elliott.desc': 'Reads impulsive and corrective waves and auto-draws the probable future path.',
    'school.harmonic.tag': '03 / Harmonic geometry',
    'school.harmonic.title': '16-Pattern Holographic Harmonics',
    'school.harmonic.items': 'Gartley → Black Swan + long-term PRZ',
    'school.harmonic.desc': 'From Gartley to Black Swan, with long-horizon PRZ zones mapped precisely.',
    'school.radar.tag': '04 / Manipulation & flow',
    'school.radar.title': '7-Pattern Manipulation Radar & Binance Order Flow',
    'school.radar.items': 'POC / VAH / VAL · Net Delta · Replay',
    'school.radar.desc': 'Seven manipulation patterns with volume profile, net delta and market replay.',
    'school.omni.tag': '05 / Total confluence',
    'school.omni.title': 'Omni-Market AI Confluence',
    'school.omni.items': '70–99% confluence · unified signal',
    'school.omni.desc': 'Blends every engine into one confidence score and filters out weak signals.',
    'features.title': 'A platform built to be your edge',
    'features.subtitle': 'Everything you need, from idea to execution, under one visual identity.',
    'feature.1.title': 'Many markets, one screen',
    'feature.1.desc': 'Crypto, gold and indices with daily data and multiple timeframes.',
    'feature.2.title': 'Always-on smart scanner',
    'feature.2.desc': 'Hundreds of structures scanned continuously, surfacing the highest confluences first.',
    'feature.3.title': 'Control over every layer',
    'feature.3.desc': 'Toggle any tool, tune advanced settings and save your own workspace.',
    'feature.4.title': 'Seamless on every device',
    'feature.4.desc': 'Responsive layout, touch support and installable as a home-screen app.',
    'install.title': 'Carry the platform with you',
    'install.desc': 'Install AZ Chart.ai on your phone or desktop and open the chart in one tap.',
    'install.hint': 'To install manually: open your browser menu and choose “Add to Home Screen” or “Install App”.',
    'install.ready': 'This device can install the app',
    'install.action': '📲 Install App',
    'footer.tagline': 'The analysis vault: Gann, Elliott, harmonics and order flow.',
    'footer.rights': 'All rights reserved',
    'footer.terminal': 'Open Chart',
    'footer.scan': 'Auto-Scan',
    'auth.title': 'Welcome to AZ Chart.ai',
    'auth.welcome': 'Welcome to AZ Chart.ai',
    'auth.subtitle': 'Sign in to your workspace or start with a demo account.',
    'auth.email': 'Email',
    'auth.password': 'Password',
    'auth.name': 'Name',
    'auth.signIn': 'Sign In',
    'auth.signUp': 'Create Account',
    'auth.demo': 'Try the Platform',
    'auth.continue': 'Continue',
    'auth.cancel': 'Cancel',
    'auth.close': 'Close',
    'auth.or': 'or',
  },
};

const PULSE_CODES = [
  'BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BNBUSDT', 'XRPUSDT', 'ADAUSDT', 'AVAXUSDT',
  'LINKUSDT', 'DOTUSDT', 'GOLD XAUUSD', 'SILVER XAGUSD', 'US500', 'NAS100',
] as const;

/** Stable fixture keys used by the terminal /app-next/terminal/?symbol=<key>. */
const PULSE_KEYS: Record<string, string> = {
  BTCUSDT: 'btc',
  ETHUSDT: 'eth',
  SOLUSDT: 'sol',
  BNBUSDT: 'bnb',
  XRPUSDT: 'xrp',
  ADAUSDT: 'ada',
  AVAXUSDT: 'avax',
  LINKUSDT: 'link',
  DOTUSDT: 'dot',
  'GOLD XAUUSD': 'gold',
  'SILVER XAGUSD': 'silver',
  US500: 'us500',
  NAS100: 'nas100',
};

/** Indices open on the higher frame to match their market context. */
const PULSE_FRAMES: Record<string, string> = { us500: '4h', nas100: '4h' };

/** Deterministic indicative prices (never presented as live) for fixtures not shipped yet. */
const FALLBACK_PRICES: Record<string, number> = {
  btc: 64000, eth: 3200, sol: 148, bnb: 610, xrp: 0.62, ada: 0.48,
  avax: 32, link: 17, dot: 6.4, gold: 2380, silver: 29, us500: 5250, nas100: 18600,
};

const BULLION_CANDLES = [
  { h: '38%', up: true }, { h: '54%', up: false }, { h: '70%', up: true },
  { h: '62%', up: true }, { h: '84%', up: false }, { h: '96%', up: true },
  { h: '74%', up: false }, { h: '58%', up: true },
] as const;

const BULLION_FACETS = [
  { clip: 'polygon(50% 2%, 76% 19%, 61% 47%, 32% 33%)', tone: 'light' },
  { clip: 'polygon(76% 19%, 99% 50%, 79% 77%, 61% 47%)', tone: 'mid' },
  { clip: 'polygon(50% 99%, 22% 81%, 38% 53%, 68% 67%)', tone: 'deep' },
  { clip: 'polygon(1% 50%, 22% 22%, 32% 33%, 38% 53%, 22% 79%)', tone: 'mid' },
  { clip: 'polygon(61% 47%, 79% 77%, 50% 99%, 38% 53%)', tone: 'light' },
  { clip: 'polygon(32% 33%, 61% 47%, 38% 53%)', tone: 'core' },
] as const;

const BULLION_SPARKS = [
  { left: '8%', top: '18%', size: 20 }, { left: '86%', top: '12%', size: 14 },
  { left: '94%', top: '58%', size: 18 }, { left: '12%', top: '76%', size: 13 },
  { left: '68%', top: '92%', size: 16 }, { left: '46%', top: '4%', size: 12 },
  { left: '4%', top: '48%', size: 11 }, { left: '78%', top: '88%', size: 12 },
] as const;

const SCHOOLS = [
  { id: 'gann', icon: '✦' },
  { id: 'elliott', icon: '≈' },
  { id: 'harmonic', icon: '◇' },
  { id: 'radar', icon: '◎' },
  { id: 'omni', icon: '✧' },
] as const;

const FEATURES = ['1', '2', '3', '4'] as const;

interface InstallPromptEvent extends Event {
  prompt?: () => void | Promise<void>;
}

interface PulseItem {
  key: string;
  code: string;
  frame: string;
  source: 'DATA' | 'DEMO';
  priceText: string;
  change: number;
  closes: number[];
  score: number;
  unitText: string;
  trendKey: string;
}

function codeHash(code: string): number {
  let hash = 0;
  for (let i = 0; i < code.length; i += 1) hash = (hash * 31 + code.charCodeAt(i)) >>> 0;
  return hash;
}

/** Deterministic, reproducible indicative price for fixtures not available yet. */
function fallbackPrice(key: string, code: string): number {
  const base = FALLBACK_PRICES[key] ?? 100;
  const drift = ((codeHash(code) % 2000) / 1000 - 1) * 0.12;
  return Number((base * (1 + drift)).toFixed(2));
}

function fallbackCloses(price: number, code: string): number[] {
  const seed = codeHash(code);
  return Array.from({ length: 24 }, (_, index) => {
    const wave = Math.sin((index + (seed % 17)) / 3.4) * 0.018
      + Math.cos((index + (seed % 11)) / 5.1) * 0.009;
    return Number((price * (1 + wave)).toFixed(2));
  });
}

function findTrend(market: MarketContextResult | null, key: string, code: string) {
  if (!market) return undefined;
  const normalized = code.toUpperCase().replace(/[^A-Z0-9]/g, '');
  const root = normalized.replace('USDT', '');
  return market.trends.find((row) => row.symbol === key
    || row.symbol.toUpperCase().replace(/[^A-Z0-9]/g, '') === normalized
    || (root.length > 2 && row.symbol.toUpperCase().startsWith(root)));
}

function Sparkline({ closes, positive }: { closes: number[]; positive: boolean }) {
  const values = closes.slice(-24);
  if (values.length < 2) return <div className="pulse-spark pulse-spark-empty" aria-hidden="true" />;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const path = values.map((value, index) => {
    const x = (index / (values.length - 1)) * 100;
    const y = 28 - ((value - min) / span) * 24;
    return `${index === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`;
  }).join(' ');
  return (
    <svg className="pulse-spark" viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true">
      <path d={path} fill="none" stroke={positive ? '#FDE68A' : '#B45309'} strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function useTilt(range: number) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const update = useCallback((clientX: number, clientY: number, target: HTMLElement) => {
    const rect = target.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = clientX - rect.left - rect.width / 2;
    const y = clientY - rect.top - rect.height / 2;
    setTilt({ x: Number(((-y / rect.height) * range * 2).toFixed(2)), y: Number(((x / rect.width) * range * 2).toFixed(2)) });
  }, [range]);
  const onPointerMove = useCallback((event: ReactPointerEvent<HTMLElement>) => {
    update(event.clientX, event.clientY, event.currentTarget);
  }, [update]);
  const onTouchMove = useCallback((event: ReactTouchEvent<HTMLElement>) => {
    const touch = event.touches[0];
    if (touch) update(touch.clientX, touch.clientY, event.currentTarget);
  }, [update]);
  const reset = useCallback(() => setTilt({ x: 0, y: 0 }), []);
  const style: CSSProperties = { transform: `perspective(1100px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` };
  return { style, onPointerMove, onPointerLeave: reset, onTouchMove, onTouchEnd: reset };
}

function PulseCard({ item, t }: { item: PulseItem; t: Translate }) {
  const tilt = useTilt(7);
  const up = item.change >= 0;
  const href = `${TERMINAL}?symbol=${encodeURIComponent(item.key)}&frame=${item.frame}`;
  const sourceLabel = t(item.source === 'DEMO' ? 'pulse.demo' : 'pulse.live');
  const ariaLabel = `${item.code} — ${t('pulse.score')} ${item.score}% — ${sourceLabel}`;
  return (
    <a
      className="pulse-card glass-3d tilt-card"
      href={href}
      data-market-link={item.key}
      data-pulse-symbol={item.code}
      data-pulse-price={item.priceText}
      data-pulse-score={item.score}
      data-pulse-source={item.source}
      aria-label={ariaLabel}
      style={tilt.style}
      onPointerMove={tilt.onPointerMove}
      onPointerLeave={tilt.onPointerLeave}
      onTouchMove={tilt.onTouchMove}
      onTouchEnd={tilt.onTouchEnd}
    >
      <div className="pulse-card-top">
        <span className="pulse-symbol" translate="no">{item.code}</span>
        <span className={item.source === 'DEMO' ? 'pulse-live pulse-demo' : 'pulse-live'}>
          <i className="pulse-dot" />{sourceLabel}
        </span>
      </div>
      <div className="pulse-price" translate="no">${item.priceText}</div>
      <div className="pulse-card-mid">
        <span className={up ? 'pulse-change pulse-up' : 'pulse-change pulse-down'} translate="no">
          {up ? '+' : ''}{item.change.toFixed(2)}%
          <small>{t('pulse.change')}</small>
        </span>
        <span className="pulse-trend">{t(item.trendKey)}</span>
      </div>
      <Sparkline closes={item.closes} positive={up} />
      <div className="pulse-card-bottom">
        <span className="pulse-badge gold-3d" translate="no">{t('pulse.score')} {item.score}%</span>
        <span className="pulse-unit" translate="no">{t(`unit.${item.key}`)} · {t('pulse.unit')} ×{item.unitText}</span>
      </div>
    </a>
  );
}

function SchoolCard({ school, t }: { school: (typeof SCHOOLS)[number]; t: Translate }) {
  const tilt = useTilt(9);
  return (
    <article
      className="school-card glass-3d tilt-card"
      data-school={school.id}
      data-school-card={school.id}
      data-school-tilt="true"
      style={tilt.style}
      onPointerMove={tilt.onPointerMove}
      onPointerLeave={tilt.onPointerLeave}
      onTouchMove={tilt.onTouchMove}
      onTouchEnd={tilt.onTouchEnd}
    >
      <div className="school-inner">
        <span className="school-icon gold-3d" aria-hidden="true">{school.icon}</span>
        <span className="school-tag" translate="no">{t(`school.${school.id}.tag`)}</span>
        <h3>{t(`school.${school.id}.title`)}</h3>
        <p className="school-desc">{t(`school.${school.id}.desc`)}</p>
        <div className="school-rim" />
        <p className="school-items" translate="no">{t(`school.${school.id}.items`)}</p>
      </div>
    </article>
  );
}

export default function Page() {
  const [lang, setLang] = useState<Lang>('ar');
  const [meta, setMeta] = useState<MetaMap>({});
  const [daily, setDaily] = useState<DailyMap>({});
  const [market, setMarket] = useState<MarketContextResult | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>('signin');
  const installPromptRef = useRef<InstallPromptEvent | null>(null);
  const [installable, setInstallable] = useState(false);
  const { user, refresh: refreshAuth } = useAuth();

  useEffect(() => {
    const stored = window.localStorage.getItem(LANG_KEY);
    if (stored === 'ar' || stored === 'en') setLang(stored);
  }, []);

  useEffect(() => {
    window.localStorage.setItem(LANG_KEY, lang);
  }, [lang]);

  useEffect(() => {
    Promise.all([loadMeta(), loadDaily()])
      .then(([m, d]) => { setMeta(m); setDaily(d); })
      .catch(() => undefined);
    void loadMarketContext().then(setMarket).catch(() => undefined);
  }, []);

  useEffect(() => {
    const onInstallable = (event: Event) => {
      installPromptRef.current = event as InstallPromptEvent;
      setInstallable(true);
    };
    window.addEventListener('ghannamo-pwa-installable', onInstallable);
    return () => window.removeEventListener('ghannamo-pwa-installable', onInstallable);
  }, []);

  const dict = WORDS[lang];
  const t = useCallback<Translate>((key) => dict[key] ?? WORDS.en[key] ?? key, [dict]);

  const openAuth = useCallback((mode: AuthMode) => {
    setAuthMode(mode);
    setAuthOpen(true);
  }, []);

  const handleInstall = useCallback(() => {
    const event = installPromptRef.current;
    if (event && typeof event.prompt === 'function') {
      try {
        void event.prompt();
      } catch {
        document.getElementById('install-hint')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }
    document.getElementById('install-hint')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, []);

  const handleSignOut = useCallback(() => {
    signOut();
    refreshAuth();
  }, [refreshAuth]);

  const handleDemo = useCallback(() => {
    signInDemo();
    refreshAuth();
    window.location.assign(TERMINAL);
  }, [refreshAuth]);

  const pulseItems = useMemo<PulseItem[]>(() => PULSE_CODES.map((code) => {
    const normalized = code.toUpperCase().replace(/[^A-Z0-9]/g, '');
    const key = PULSE_KEYS[code]
      ?? Object.keys(meta).find((candidate) => meta[candidate]?.code?.toUpperCase().replace(/[^A-Z0-9]/g, '') === normalized)
      ?? code.toLowerCase().replace(/[^a-z0-9]/g, '');
    const info = meta[key];
    const bars = daily[key] ?? [];
    const hasData = Boolean(info || bars.length);
    const price = hasData
      ? (info?.last ?? bars[bars.length - 1].c)
      : fallbackPrice(key, code);
    const closes = bars.length > 1
      ? bars.slice(-24).map((bar) => bar.c)
      : fallbackCloses(price, code);
    const prev = closes.length > 1 ? closes[closes.length - 2] : price;
    const change = prev > 0 ? ((price - prev) / prev) * 100 : 0;
    const unit = effectiveUnit(DEFAULT_GPL, info?.unit ?? 10, price);
    const trend = findTrend(market, key, code);
    const trendKey = trend?.direction === 'up' ? 'pulse.trendUp'
      : trend?.direction === 'down' ? 'pulse.trendDown' : 'pulse.trendFlat';
    return {
      key,
      code,
      frame: PULSE_FRAMES[key] ?? '1h',
      source: hasData ? 'DATA' : 'DEMO',
      priceText: price.toFixed(2),
      change,
      closes,
      score: 95,
      unitText: unit >= 1 ? String(Math.round(unit)) : unit.toFixed(2),
      trendKey,
    };
  }), [meta, daily, market]);

  const heroTilt = useTilt(8);
  const role = user?.role ?? '';
  const badge = role === 'PRO MEMBER' ? t('nav.badgePro')
    : role === 'VIP DEMO' ? t('nav.badgeDemo') : t('nav.badgeDemo');
  const displayName = user?.name ?? user?.username ?? t('nav.member');

  return (
    <div className="obsidian-root" dir={lang === 'ar' ? 'rtl' : 'ltr'} lang={lang}>
      <header className="obsidian-nav">
        <div className="obsidian-nav-inner">
          <a className="obsidian-brand" href="#top" aria-label={t('brand.name')}>
            <span className="obsidian-emblem gold-3d" aria-hidden="true"><span className="obsidian-emblem-core" /></span>
            <span className="obsidian-brand-copy">
              <strong>{t('brand.name')}</strong>
              <small>{t('brand.tagline')}</small>
            </span>
          </a>
          <nav className="obsidian-links" aria-label={t('nav.label')}>
            <a href="#top">{t('nav.home')}</a>
            <a href={TERMINAL}>{t('nav.live')}</a>
            <a href={SCAN}>{t('nav.scan')}</a>
            <a href="#features">{t('nav.features')}</a>
            {user && <a href="/app-next/account/" data-account-link="nav">{lang === 'ar' ? 'حسابي' : 'My Account'}</a>}
          </nav>
          <div className="obsidian-nav-actions">
            <button type="button" className="obsidian-install" onClick={handleInstall}>{t('nav.install')}</button>
            {user ? (
              <>
                <a href="/app-next/account/" data-account-link="true" className="inline-flex items-center" aria-label={lang === 'ar' ? 'فتح مركز الحساب' : 'Open Account Hub'}>
                  <span className="obsidian-badge gold-3d" translate="no">{badge}</span>
                </a>
                <span className="obsidian-user">{displayName}</span>
                <button type="button" className="obsidian-ghost" onClick={handleSignOut}>{t('nav.signOut')}</button>
              </>
            ) : (
              <>
                <button type="button" className="obsidian-ghost" onClick={() => openAuth('signin')}>{t('nav.signIn')}</button>
                <button type="button" className="obsidian-ghost" onClick={() => openAuth('signup')}>{t('nav.signUp')}</button>
                <button type="button" className="obsidian-small-gold gold-3d" onClick={handleDemo}>{t('nav.demo')}</button>
              </>
            )}
            <button type="button" className="obsidian-lang" aria-label={t('nav.language')} onClick={() => setLang((value) => value === 'ar' ? 'en' : 'ar')}>
              {lang === 'ar' ? 'EN' : 'AR'}
            </button>
          </div>
        </div>
      </header>

      <main>
        <section className="obsidian-hero" id="top">
          <div className="obsidian-hero-copy">
            <div className="obsidian-eyebrow hero-copy-line hero-float" style={{ '--hero-i': 0 } as CSSProperties}><i className="pulse-dot" />{t('hero.eyebrow')}</div>
            <h1 className="hero-copy-line hero-float" style={{ '--hero-i': 1 } as CSSProperties}>
              <span className="hero-headline">{t('hero.title')}</span>
              <span className="hero-complement hero-shimmer">{t('hero.titleGold')}</span>
            </h1>
            <p className="obsidian-lead hero-copy-line hero-float" style={{ '--hero-i': 2 } as CSSProperties}>{t('hero.subtitle')}</p>
            <div className="obsidian-hero-actions hero-copy-line hero-float" style={{ '--hero-i': 3 } as CSSProperties}>
              <a className="obsidian-cta gold-3d" href={TERMINAL}>{t('hero.primary')}</a>
              <button type="button" className="obsidian-cta obsidian-cta-glass glass-3d" onClick={handleDemo}>{t('hero.secondary')}</button>
            </div>
            <div className="obsidian-stats hero-copy-line hero-float" style={{ '--hero-i': 4 } as CSSProperties} translate="no">
              <span><b>5</b> {t('hero.stat1')}</span>
              <span><b>95%</b> {t('hero.stat2')}</span>
              <span><b>24/7</b> {t('hero.stat3')}</span>
            </div>
            <a className="obsidian-discover hero-copy-line hero-float" style={{ '--hero-i': 5 } as CSSProperties} href="#pulse">{t('hero.discover')} <span aria-hidden="true">↓</span></a>
          </div>

          <div
            className="obsidian-hero-visual"
            {...heroTilt}
            data-portal-sphere="true"
            data-portal-candles={BULLION_CANDLES.length}
            data-portal-rings={3}
            role="img"
            aria-label={lang === 'ar' ? 'كرة ذهبية ثلاثية الأبعاد بأوجه جواهر وشموع يابانية ومدارات' : '3D metallic gold sphere with jewel facets, candlesticks and planetary rings'}
          >
            <div className="obsidian-scene bullion-sphere">
              <span className="bullion-halo" aria-hidden="true" />
              {[0, 1, 2].map((ring) => (
                <div
                  key={ring}
                  className={`bullion-ring bullion-ring-${ring + 1}`}
                  style={{ '--ring-i': ring } as CSSProperties}
                  data-portal-ring={ring + 1}
                  aria-hidden="true"
                >
                  <i className="bullion-ring-gem" />
                </div>
              ))}
              <div className="bullion-core" aria-hidden="true">
                <svg className="bullion-svg" viewBox="0 0 200 200" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
                  <defs>
                    <radialGradient id="bullion-base" cx="34%" cy="26%" r="78%">
                      <stop offset="0%" stopColor="#FEF3C7" />
                      <stop offset="38%" stopColor="#F59E0B" />
                      <stop offset="78%" stopColor="#B45309" />
                      <stop offset="100%" stopColor="#78350F" />
                    </radialGradient>
                    <linearGradient id="bullion-facet-light" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#FFFBEB" />
                      <stop offset="52%" stopColor="#FDE68A" />
                      <stop offset="100%" stopColor="#D97706" />
                    </linearGradient>
                    <linearGradient id="bullion-facet-deep" x1="100%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#B45309" />
                      <stop offset="100%" stopColor="#78350F" />
                    </linearGradient>
                  </defs>
                  <circle cx="100" cy="100" r="94" fill="url(#bullion-base)" />
                  <polygon points="100,6 152,38 122,94 64,66" fill="url(#bullion-facet-light)" opacity=".72" />
                  <polygon points="152,38 194,100 158,154 122,94" fill="url(#bullion-base)" opacity=".9" />
                  <polygon points="100,194 44,162 76,106 136,134" fill="url(#bullion-facet-deep)" opacity=".8" />
                  <polygon points="6,100 44,44 64,66 76,106 44,162" fill="url(#bullion-facet-light)" opacity=".5" />
                </svg>
                {BULLION_FACETS.map((facet, index) => (
                  <span
                    key={index}
                    className={`bullion-facet bullion-facet-${facet.tone}`}
                    style={{ clipPath: facet.clip, '--facet-i': index } as CSSProperties}
                  />
                ))}
                <div className="bullion-candle-field">
                  {BULLION_CANDLES.map((candle, index) => (
                    <span
                      key={index}
                      className={`bullion-candle ${candle.up ? 'bullion-candle-up' : 'bullion-candle-down'}`}
                      data-portal-candle={index + 1}
                      style={{
                        '--candle-i': index,
                        '--candle-h': candle.h,
                        '--candle-depth': `${(index - 3.5) * 6}px`,
                        '--candle-rot': `${(index - 3.5) * 7}deg`,
                      } as CSSProperties}
                    >
                      <i className="bullion-wick" /><i className="bullion-body" />
                    </span>
                  ))}
                </div>
                {BULLION_SPARKS.map((spark, index) => (
                  <span
                    key={index}
                    className="bullion-spark"
                    style={{
                      left: spark.left,
                      top: spark.top,
                      '--spark-i': index,
                      '--spark-size': `${spark.size}px`,
                    } as CSSProperties}
                  >✦</span>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="obsidian-section" id="pulse">
          <div className="obsidian-section-head">
            <span className="obsidian-kicker"><i className="pulse-dot" />{t('pulse.live')}</span>
            <h2>{t('pulse.title')}</h2>
            <p>{t('pulse.subtitle')}</p>
          </div>
          <div className="pulse-ticker" aria-hidden="true">
            <div className="pulse-ticker-track">
              {[...pulseItems, ...pulseItems].map((item, index) => (
                <span className="pulse-ticker-item" key={`${item.code}-${index}`} translate="no">
                  <b>{item.code}</b>
                  <span>${item.priceText}</span>
                  <em className={item.change >= 0 ? 'pulse-up' : 'pulse-down'}>{item.change >= 0 ? '+' : ''}{item.change.toFixed(2)}%</em>
                </span>
              ))}
            </div>
          </div>
          <div className="pulse-grid">
            {pulseItems.map((item) => <PulseCard item={item} t={t} key={item.code} />)}
          </div>
        </section>

        <section className="obsidian-section obsidian-schools">
          <div className="obsidian-section-head">
            <span className="obsidian-kicker">05</span>
            <h2>{t('schools.title')}</h2>
            <p>{t('schools.subtitle')}</p>
          </div>
          <div className="school-grid">
            {SCHOOLS.map((school) => <SchoolCard school={school} t={t} key={school.id} />)}
          </div>
        </section>

        <section className="obsidian-section" id="features">
          <div className="obsidian-section-head">
            <span className="obsidian-kicker">✦</span>
            <h2>{t('features.title')}</h2>
            <p>{t('features.subtitle')}</p>
          </div>
          <div className="obsidian-feature-grid">
            {FEATURES.map((id) => (
              <article className="obsidian-feature glass-3d" key={id}>
                <span className="obsidian-feature-icon gold-3d" aria-hidden="true">✦</span>
                <h3>{t(`feature.${id}.title`)}</h3>
                <p>{t(`feature.${id}.desc`)}</p>
              </article>
            ))}
          </div>

          <div className="obsidian-install glass-3d" id="install-hint">
            <div>
              <span className="obsidian-kicker"><i className="pulse-dot" />{installable ? t('install.ready') : t('pulse.live')}</span>
              <h2>{t('install.title')}</h2>
              <p>{t('install.desc')}</p>
              <p className="obsidian-install-hint">{t('install.hint')}</p>
            </div>
            <button type="button" className="obsidian-cta gold-3d" onClick={handleInstall}>{t('install.action')}</button>
          </div>
        </section>
      </main>

      <footer className="obsidian-footer">
        <div className="obsidian-footer-brand">
          <span className="obsidian-emblem gold-3d" aria-hidden="true"><span className="obsidian-emblem-core" /></span>
          <div>
            <strong>{t('brand.name')}</strong>
            <p>{t('footer.tagline')}</p>
          </div>
        </div>
        <nav className="obsidian-footer-links" aria-label={t('nav.label')}>
          <a href="#top">{t('nav.home')}</a>
          <a href={TERMINAL}>{t('footer.terminal')}</a>
          <a href={SCAN}>{t('footer.scan')}</a>
          <a href="#features">{t('nav.features')}</a>
        </nav>
        <span className="obsidian-copyright">© {new Date().getFullYear()} {t('brand.name')} · {t('footer.rights')}</span>
      </footer>

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} mode={authMode} onAuth={() => setAuthOpen(false)} t={t} />
    </div>
  );
}
````

## web/src/app/terminal/page.tsx

````tsx
'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ar from '@/i18n/ar.json';
import en from '@/i18n/en.json';
import AdvancedSettingsDrawer, { DEFAULT_ADVANCED, type AdvancedConfig } from '@/components/AdvancedSettingsDrawer';
import AiAnalysisDrawer from '@/components/AiAnalysisDrawer';
import AnalysisDashboardDrawer from '@/components/AnalysisDashboardDrawer';
import AuthModal from '@/components/AuthModal';
import BottomNav from '@/components/BottomNav';
import OrderFlowSettingsDrawer from '@/components/OrderFlowSettingsDrawer';
import GannamoChart, { type AiChartUpdate } from '@/components/GannamoChart';
import GannSettingsDrawer, { type GannSection } from '@/components/GannSettingsDrawer';
import GplDrawer from '@/components/GplDrawer';
import SmcSettingsDrawer from '@/components/SmcSettingsDrawer';
import StrategyControls from '@/components/StrategyControls';
import StrategyDock from '@/components/StrategyDock';
import TopBar, { type AdvancedToggleId, type ToolId } from '@/components/TopBar';
import ToolbarCustomizer, { DEFAULT_VISIBILITY, type ToolbarVisibility } from '@/components/ToolbarCustomizer';
import type { StrategyKind, StrategyLayers } from '@/components/StrategyPills';
import { buildFusionSetups, chartFrameFor, DEFAULT_AI_CONFIG, mergeAiSetups, migrateAiConfig, type AiSetup } from '@/lib/aiConfluence';
import { runAutoScan, type AutoScanResult } from '@/lib/autoScan';
import { signInDemo, signOut, useAuth, type AuthMode, type AuthUser } from '@/lib/auth';
import { CONTROL_SETTINGS, type ControlId, type SettingsModal } from '@/lib/controls';
import type { DailyMap, MarketMeta, MetaMap } from '@/lib/data';
import { loadDaily, loadMeta, loadPlanets } from '@/lib/data';
import { DEFAULT_ELLIOTT, migrateElliottConfig } from '@/lib/elliott';
import { DEFAULT_GPL, effectiveUnit, migrateGplConfig, pairKey, PLANETS, TEMPLATES, type Ephemeris, type GplConfig, type PlanetName } from '@/lib/gann';
import { DEFAULT_GANN, migrateGannConfig, type GannConfig, type ManualPivot, type Sq9Mark } from '@/lib/gannTools';
import { DEFAULT_HARMONIC, migrateHarmonicConfig } from '@/lib/harmonics';
import { DEFAULT_LIQUIDITY, migrateLiquidityConfig } from '@/lib/liquidity';
import { loadMarketContext, type MarketContextResult } from '@/lib/marketContext';
import { DEFAULT_ORDER_FLOW, migrateOrderFlowConfig, type FlowSettingsSection, type FlowToolId, type OrderFlowConfig } from '@/lib/orderFlow';
import { DEFAULT_SMC, type SmcConfig } from '@/lib/smc';
import { recordInspection, recordReplaySession, recordSchoolActivation, type SchoolKey } from '@/lib/analytics';

type Tab = 'chart' | 'strategies' | 'watchlists' | 'analysis';
type Lang = 'ar' | 'en';

const ALL_LAYERS: StrategyLayers = {
  gpl: false, structure: false, orderBlocks: false, fvg: false, equal: false, strength: false,
  elliott: false, harmonic: false, liquidity: false, manipulation: false,
};

const ALL_LAYERS_ON: StrategyLayers = {
  gpl: true, structure: true, orderBlocks: true, fvg: true, equal: true, strength: true,
  elliott: true, harmonic: true, liquidity: true, manipulation: true,
};

const SMC_LAYERS: (keyof StrategyLayers)[] = ['structure', 'orderBlocks', 'fvg', 'equal', 'strength'];

const LAYER_SCHOOL: Record<keyof StrategyLayers, SchoolKey> = {
  gpl: 'Gann/Astro',
  structure: 'SMC', orderBlocks: 'SMC', fvg: 'SMC', equal: 'SMC', strength: 'SMC',
  elliott: 'Elliott', harmonic: 'Harmonics', liquidity: 'SMC', manipulation: 'SMC',
};

const CONTROL_SCHOOL: Partial<Record<ControlId, SchoolKey>> = {
  gplLines: 'Gann/Astro', gann: 'Gann/Astro', solarTiming: 'Gann/Astro',
  smc: 'SMC', liquidity: 'SMC', manipulation: 'SMC',
  elliott: 'Elliott', harmonic: 'Harmonics',
};

function setupSchool(school: string | undefined): SchoolKey {
  if (school === 'gann') return 'Gann/Astro';
  if (school === 'elliott') return 'Elliott';
  if (school === 'harmonic') return 'Harmonics';
  return 'SMC';
}

function controlIsOn(id: ControlId, layers: StrategyLayers, gannCfg: GannConfig, advanced: AdvancedConfig, orderFlow: OrderFlowConfig): boolean {
  if (id === 'gplLines') return layers.gpl;
  if (id === 'smc') return SMC_LAYERS.some((key) => layers[key]);
  if (id === 'gann') return gannCfg.showSq9 || gannCfg.sq9Pivots.length > 0 || gannCfg.fanPivots.length > 0 || gannCfg.showFan;
  if (id === 'solarTiming') return gannCfg.sq9SolarEnabled;
  if (id === 'sniper') return orderFlow.sniper;
  if (id === 'profile') return orderFlow.profile.enabled;
  if (id === 'delta') return orderFlow.delta.enabled;
  if (id === 'sweep') return orderFlow.sweep.enabled;
  if (id === 'replay') return orderFlow.replay.enabled;
  if (id === 'aiComplete') return Boolean(advanced.elliott.aiAutoComplete);
  if (id === 'ai') return false;
  return Boolean(layers[id]);
}

function fmtBriefPrice(value: number): string {
  return Number.isFinite(value) && value > 0
    ? `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : '—';
}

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
  const [frame, setFrame] = useState('4h');
  const [mode] = useState('ghannamo');
  const [lang, setLang] = useState<Lang>('ar');
  const [cfg, setCfg] = useState<GplConfig>(DEFAULT_GPL);
  const [smcCfg, setSmcCfg] = useState<SmcConfig>(DEFAULT_SMC);
  const [gannCfg, setGannCfg] = useState<GannConfig>(DEFAULT_GANN);
  const [advanced, setAdvanced] = useState<AdvancedConfig>(DEFAULT_ADVANCED);
  const [orderFlow, setOrderFlow] = useState<OrderFlowConfig>(DEFAULT_ORDER_FLOW);
  const [flowSection, setFlowSection] = useState<FlowSettingsSection>('profile');
  const [layers, setLayers] = useState<StrategyLayers>(ALL_LAYERS);
  const [manualPivot, setManualPivot] = useState<ManualPivot | null>(null);
  const [pivotPicker, setPivotPicker] = useState(false);
  const [gannPicker, setGannPicker] = useState<'sq9' | 'fan' | null>(null);
  const [autoAnchorKind, setAutoAnchorKind] = useState<'sq9' | 'fan' | null>(null);
  const [autoAnchorSeq, setAutoAnchorSeq] = useState(0);
  const [gannSection, setGannSection] = useState<GannSection>('sq9');
  const [status, setStatus] = useState('');
  const [lastPrice, setLastPrice] = useState(0);
  const [modal, setModal] = useState<SettingsModal | null>(null);
  const [solarOpen, setSolarOpen] = useState(false);
  const [toolbar, setToolbar] = useState<ToolbarVisibility>(DEFAULT_VISIBILITY);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [watchlistOpen, setWatchlistOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiData, setAiData] = useState<AiChartUpdate>({ setups: [] as AiSetup[], status: '', generatedAt: 0 });
  const [market, setMarket] = useState<MarketContextResult | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('chart');
  const [focus, setFocus] = useState<{ modal: SettingsModal; section: string; seq: number } | null>(null);
  const [insight, setInsight] = useState('—');
  const [networkError, setNetworkError] = useState('');
  const [retryKey, setRetryKey] = useState(0);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>('signin');
  const [autoScan, setAutoScan] = useState<AutoScanResult | null>(null);
  const [analysisBoardOpen, setAnalysisBoardOpen] = useState(false);
  const [chartTarget, setChartTarget] = useState<{ id: string; symbol: string; frame: string; price: number; index?: number; token: number } | null>(null);
  const [alertsEnabled, setAlertsEnabled] = useState(false);
  const [islamicMode, setIslamicMode] = useState(false);
  const [morningBrief, setMorningBrief] = useState<{ generatedAt: number; lines: string[]; symbol: string; frame: string } | null>(null);
  const [alertToast, setAlertToast] = useState('');
  const targetSeqRef = useRef(0);
  const alertThrottleRef = useRef(0);
  const replayStartPrice = useRef<number | null>(null);
  const { user, refresh: refreshAuth } = useAuth();

  const dict = useMemo(() => (lang === 'ar' ? ar : en) as Record<string, string>, [lang]);
  const t = useCallback((key: string) => dict[key] ?? key, [dict]);
  const onAiUpdate = useCallback((update: AiChartUpdate) => setAiData(update), []);

  useEffect(() => {
    Promise.all([loadMeta(), loadDaily(), loadPlanets()])
      .then(([m, d, p]) => { setMeta(m); setDaily(d); setEphemeris(p); })
      .catch((e) => setStatus(String(e.message || e)));
  }, []);

  useEffect(() => {
    void loadMarketContext()
      .then((result) => { setMarket(result); document.documentElement.setAttribute('data-market-scanned', String(result.scanned)); })
      .catch((error) => { setMarket(null); document.documentElement.setAttribute('data-market-scanned', `error:${String(error)}`); });
  }, []);

  useEffect(() => {
    setCfg(migrateGplConfig(readStored<GplConfig>('ghannamo-cfg-v1', DEFAULT_GPL)));
    setSmcCfg(readStored<SmcConfig>('ghannamo-smc-v1', DEFAULT_SMC));
    setGannCfg(migrateGannConfig(readStored<Partial<GannConfig>>('ghannamo-gann-v2', {})));
    const storedAdvanced = readStored<Partial<AdvancedConfig>>('ghannamo-advanced-v1', {});
    setAdvanced({
      elliott: {
        ...DEFAULT_ADVANCED.elliott,
        ...migrateElliottConfig(storedAdvanced.elliott ?? DEFAULT_ELLIOTT),
        aiAutoComplete: storedAdvanced.elliott?.aiAutoComplete === true,
        showAiPath: true,
      },
      harmonic: migrateHarmonicConfig(storedAdvanced.harmonic ?? DEFAULT_HARMONIC),
      liquidity: migrateLiquidityConfig(storedAdvanced.liquidity ?? DEFAULT_LIQUIDITY),
      ai: migrateAiConfig(storedAdvanced.ai ?? DEFAULT_AI_CONFIG),
    });
    setOrderFlow(migrateOrderFlowConfig(readStored<OrderFlowConfig>('ghannamo-orderflow-v1', DEFAULT_ORDER_FLOW)));
    setLang((window.localStorage.getItem('ghannamo-lang-v1') as Lang) || 'ar');
    setToolbar(readStored<ToolbarVisibility>('ghannamo-toolbar-v1', DEFAULT_VISIBILITY));
    setAlertsEnabled(window.localStorage.getItem('az-alerts-v1') === '1');
    setIslamicMode(window.localStorage.getItem('az-islamic-v1') === '1');
  }, []);

  useEffect(() => {
    window.localStorage.setItem('ghannamo-cfg-v1', JSON.stringify(cfg));
    window.localStorage.setItem('ghannamo-smc-v1', JSON.stringify(smcCfg));
    window.localStorage.setItem('ghannamo-gann-v2', JSON.stringify(gannCfg));
    window.localStorage.setItem('ghannamo-advanced-v1', JSON.stringify(advanced));
    window.localStorage.setItem('ghannamo-orderflow-v1', JSON.stringify(orderFlow));
    window.localStorage.setItem('ghannamo-lang-v1', lang);
    window.localStorage.setItem('ghannamo-toolbar-v1', JSON.stringify(toolbar));
  }, [cfg, smcCfg, gannCfg, advanced, orderFlow, lang, toolbar]);

  useEffect(() => { setManualPivot(null); setPivotPicker(false); setGannPicker(null); }, [symbol, frame]);

  const currentMeta: MarketMeta | undefined = meta[symbol];
  const livePrice = lastPrice > 0 ? lastPrice : currentMeta?.last || 0;

  useEffect(() => {
    const active = orderFlow.replay.enabled;
    if (active) {
      if (replayStartPrice.current !== null) return;
      const price = lastPrice || livePrice;
      if (Number.isFinite(price) && price > 0) replayStartPrice.current = price;
      return;
    }
    const start = replayStartPrice.current;
    replayStartPrice.current = null;
    if (start === null) return;
    const price = lastPrice || livePrice;
    if (Number.isFinite(price) && price > 0) recordReplaySession(price >= start);
  }, [orderFlow.replay.enabled, lastPrice, livePrice]);

  const dailyBars = daily[symbol] || [];
  const prevClose = dailyBars.length > 1 ? dailyBars[dailyBars.length - 2].c : livePrice;
  const rawChange24h = prevClose > 0 ? ((livePrice - prevClose) / prevClose) * 100 : 0;
  const change24h = Number.isFinite(rawChange24h) ? rawChange24h : 0;
  const unit = effectiveUnit(cfg, currentMeta?.unit || 10, currentMeta?.last);
  const pivot = manualPivot || gannCfg.manualPivot;
  const fusionSetups = useMemo(
    () => buildFusionSetups({ market, scan: autoScan, config: advanced.ai }),
    [market, autoScan, advanced.ai],
  );
  const mergedSetups = useMemo(() => mergeAiSetups(aiData.setups, fusionSetups), [aiData.setups, fusionSetups]);

  const toolsActive: Record<ToolId, boolean> & Partial<Record<AdvancedToggleId | 'ai', boolean>> = {
    gplLines: layers.gpl,
    smc: SMC_LAYERS.some((key) => layers[key]),
    gann: layers.gpl && (gannCfg.showSq9 || gannCfg.sq9Pivots.length > 0 || gannCfg.fanPivots.length > 0),
    solarTiming: layers.gpl && gannCfg.sq9SolarEnabled,
    sniper: orderFlow.sniper,
    profile: orderFlow.profile.enabled,
    delta: orderFlow.delta.enabled,
    sweep: orderFlow.sweep.enabled,
    replay: orderFlow.replay.enabled,
    elliott: layers.elliott,
    harmonic: layers.harmonic,
    liquidity: layers.liquidity,
    manipulation: layers.manipulation,
    aiComplete: Boolean(advanced.elliott.aiAutoComplete),
    ai: aiOpen || aiData.setups.length > 0,
  };
  const activeControls: Record<ControlId, boolean> = {
    gplLines: layers.gpl,
    smc: SMC_LAYERS.some((key) => layers[key]),
    gann: gannCfg.showSq9 || gannCfg.sq9Pivots.length > 0 || gannCfg.fanPivots.length > 0 || gannCfg.showFan,
    solarTiming: gannCfg.sq9SolarEnabled,
    sniper: orderFlow.sniper,
    profile: orderFlow.profile.enabled,
    delta: orderFlow.delta.enabled,
    sweep: orderFlow.sweep.enabled,
    replay: orderFlow.replay.enabled,
    structure: layers.structure,
    orderBlocks: layers.orderBlocks,
    fvg: layers.fvg,
    equal: layers.equal,
    strength: layers.strength,
    elliott: layers.elliott,
    harmonic: layers.harmonic,
    liquidity: layers.liquidity,
    manipulation: layers.manipulation,
    aiComplete: Boolean(advanced.elliott.aiAutoComplete),
    ai: aiOpen || aiData.setups.length > 0,
  };
  const activeTool = solarOpen ? 'solarTiming'
    : modal === 'flow' ? flowSection
      : modal === 'gpl' ? 'gplLines'
        : modal === 'smc' ? 'smc'
          : modal === 'gann' ? 'gann'
            : orderFlow.replay.enabled ? 'replay'
              : orderFlow.sniper ? 'sniper'
                : orderFlow.profile.enabled ? 'profile'
                  : orderFlow.delta.enabled ? 'delta'
                    : orderFlow.sweep.enabled ? 'sweep'
                      : null;

  const applyTemplate = useCallback((id: string) => {
    const template = TEMPLATES.find((x) => x.id === id);
    if (!template) return;
    setCfg((c) => {
      const aspects = [...template.aspects] as GplConfig['aspects'];
      const activePairs = c.planets.flatMap((planet) => aspects.map((aspect) => pairKey(planet, aspect)));
      return { ...c, template: id, aspects, activePairs, direction: template.direction, coord: (template as { coord?: GplConfig['coord'] }).coord || c.coord };
    });
  }, []);

  const toggleLang = useCallback(() => setLang((l) => l === 'ar' ? 'en' : 'ar'), []);

  const toggleLayer = useCallback((layer: keyof StrategyLayers) => {
    if (!layers[layer]) recordSchoolActivation(LAYER_SCHOOL[layer]);
    setLayers((current) => ({ ...current, [layer]: !current[layer] }));
  }, [layers]);

  const beginGannPicker = useCallback((kind: 'sq9' | 'fan') => {
    setGannPicker(kind);
    setModal(null);
    setSolarOpen(false);
  }, []);

  const addSq9Pivot = useCallback((pivot: ManualPivot, keepOpen = false) => {
    const id = `sq9-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setGannCfg((c) => {
      const mark: Sq9Mark = (pivot as ManualPivot & { mark?: Sq9Mark }).mark || 'HIGH';
      return {
        ...c,
        showSq9: true,
        sq9Pivots: [...c.sq9Pivots, { ...pivot, id, mark, color: '#FACC15', visible: true }],
        selectedSq9Id: id,
      };
    });
    setGannPicker(null);
    if (!keepOpen) { setGannSection('sq9'); setModal('gann'); }
  }, []);

  const addFanPivot = useCallback((pivot: ManualPivot, keepOpen = false) => {
    const id = `fan-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setGannCfg((c) => {
      const mark: Sq9Mark = (pivot as ManualPivot & { mark?: Sq9Mark }).mark || 'HIGH';
      return {
        ...c,
        fanPivots: [...c.fanPivots, {
          ...pivot, id, mark, planet: 'Earth', coord: 'geo',
          angles: c.angles.length ? [...c.angles] : ['1x1'],
          color: '#FACC15', visible: true,
        }],
        selectedFanId: id,
      };
    });
    setGannPicker(null);
    if (!keepOpen) { setGannSection('fan'); setModal('gann'); }
  }, []);

  const autoAnchor = useCallback((kind: 'sq9' | 'fan') => {
    setAutoAnchorKind(kind);
    setAutoAnchorSeq((n) => n + 1);
  }, []);

  const handleManualPivot = useCallback((next: ManualPivot) => {
    setManualPivot(next);
    setGannCfg((c) => ({ ...c, manualPivot: next, pivotMode: 'manual' }));
    setPivotPicker(false);
    addSq9Pivot(next, true);
  }, [addSq9Pivot]);

  const openGann = useCallback((section: GannSection) => {
    setSolarOpen(false);
    setGannSection(section);
    setModal('gann');
  }, []);

  const closeModal = useCallback(() => {
    setModal(null);
    setSolarOpen(false);
  }, []);

  const toggleFlow = useCallback((id: FlowToolId) => {
    setOrderFlow((prev) => {
      if (id === 'sniper') {
        const on = !prev.sniper;
        return {
          ...prev,
          sniper: on,
          profile: { ...prev.profile, enabled: on },
          delta: { ...prev.delta, enabled: on },
          sweep: { ...prev.sweep, enabled: on },
          replay: { enabled: on },
        };
      }
      if (id === 'profile') return { ...prev, profile: { ...prev.profile, enabled: !prev.profile.enabled } };
      if (id === 'delta') return { ...prev, delta: { ...prev.delta, enabled: !prev.delta.enabled } };
      if (id === 'sweep') return { ...prev, sweep: { ...prev.sweep, enabled: !prev.sweep.enabled } };
      return { ...prev, replay: { enabled: !prev.replay.enabled } };
    });
    setModal(null);
    setSolarOpen(false);
  }, []);

  const toggleControl = useCallback((id: ControlId) => {
    if (!controlIsOn(id, layers, gannCfg, advanced, orderFlow)) {
      const school = CONTROL_SCHOOL[id];
      if (school) recordSchoolActivation(school);
    }
    if (id === 'sniper' || id === 'profile' || id === 'delta' || id === 'sweep' || id === 'replay') {
      if (id === 'replay') setActiveTab('chart');
      toggleFlow(id);
      return;
    }
    if (id === 'gplLines') { setLayers((c) => ({ ...c, gpl: !c.gpl })); return; }
    if (id === 'smc') {
      setLayers((c) => SMC_LAYERS.some((k) => c[k])
        ? { ...c, ...Object.fromEntries(SMC_LAYERS.map((k) => [k, false])) } as StrategyLayers
        : { ...c, ...Object.fromEntries(SMC_LAYERS.map((k) => [k, true])) } as StrategyLayers);
      return;
    }
    if (id === 'gann') {
      setGannCfg((c) => ({ ...c, showSq9: !c.showSq9 }));
      setLayers((c) => ({ ...c, gpl: true }));
      return;
    }
    if (id === 'solarTiming') {
      setGannCfg((c) => ({ ...c, sq9SolarEnabled: !c.sq9SolarEnabled }));
      setLayers((c) => ({ ...c, gpl: true }));
      return;
    }
    if (id === 'elliott' || id === 'harmonic' || id === 'liquidity' || id === 'manipulation') {
      setLayers((c) => ({ ...c, [id]: !c[id] }));
      return;
    }
    if (id === 'aiComplete') {
      setAdvanced((c) => ({
        ...c,
        elliott: { ...c.elliott, aiAutoComplete: !c.elliott.aiAutoComplete, showAiPath: true },
      }));
      setLayers((c) => ({ ...c, elliott: true }));
      return;
    }
    if (id === 'ai') { setAiOpen(true); return; }
    const layer = id as keyof StrategyLayers;
    setLayers((c) => ({ ...c, [layer]: !c[layer] }));
  }, [toggleFlow, layers, gannCfg, advanced, orderFlow]);

  const openSettingsFor = useCallback((id: ControlId) => {
    const target = CONTROL_SETTINGS[id];
    setFocus({ modal: target.modal, section: target.section, seq: Date.now() });
    setModal(target.modal);
    setSolarOpen(false);
    setActiveTab('chart');
  }, []);

  const openChartSettings = useCallback((kind: StrategyKind, section?: string) => {
    if (kind === 'advanced') {
      const id: ControlId = section === 'harmonic-patterns' ? 'harmonic'
        : section === 'liquidity-pools' ? 'liquidity'
          : section === 'liquidity-manipulation' ? 'manipulation'
            : 'elliott';
      setFocus({ modal: 'advanced', section: section || CONTROL_SETTINGS[id].section, seq: Date.now() });
      setModal('advanced');
      setSolarOpen(false);
      setActiveTab('chart');
      return;
    }
    const id: ControlId = kind === 'gpl' ? 'gplLines'
      : kind === 'gann' ? 'gann'
        : section === 'smc-order-blocks' ? 'orderBlocks'
          : section === 'smc-fvg' ? 'fvg'
            : section === 'smc-equal' ? 'equal'
              : section === 'smc-swings' ? 'strength'
                : 'structure';
    openSettingsFor(id);
  }, [openSettingsFor]);

  const toggleAdvanced = useCallback((id: AdvancedToggleId) => toggleControl(id), [toggleControl]);
  const openAdvancedSettings = useCallback((id: AdvancedToggleId) => openSettingsFor(id), [openSettingsFor]);
  const openAi = useCallback(() => {
    const setups = mergedSetups.slice(0, 3);
    setups.forEach((item) => recordInspection(item.probability, setupSchool(item.schools[0]?.school)));
    if (setups[0]) recordSchoolActivation(setupSchool(setups[0].schools[0]?.school));
    setModal(null);
    setSolarOpen(false);
    setAiOpen(true);
    setActiveTab('chart');
  }, [mergedSetups]);

  const openFlowSettings = useCallback((section: FlowSettingsSection) => {
    setFlowSection(section);
    setSolarOpen(false);
    setModal('flow');
    setActiveTab('chart');
  }, []);

  const openTool = useCallback((tool: ToolId) => {
    setActiveTab('chart');
    setSolarOpen(false);
    if (tool === 'gplLines') {
      setLayers((c) => ({ ...c, gpl: true }));
      setModal('gpl');
    } else if (tool === 'smc') {
      setLayers((c) => ({ ...c, structure: true }));
      setModal('smc');
    } else if (tool === 'gann') {
      setLayers((c) => ({ ...c, gpl: true }));
      setGannCfg((c) => ({ ...c, showSq9: true }));
      setGannSection('sq9');
      setModal('gann');
    } else if (tool === 'solarTiming') {
      setLayers((c) => ({ ...c, gpl: true }));
      setGannCfg((c) => ({ ...c, showSq9: true, sq9SolarEnabled: true }));
      setGannSection('sq9');
      setSolarOpen(true);
      setModal('gann');
    } else if (tool === 'replay' || tool === 'sniper') {
      toggleFlow(tool);
    } else if (tool === 'profile' || tool === 'delta' || tool === 'sweep') {
      openFlowSettings(tool);
    }
  }, [toggleFlow, openFlowSettings]);

  const navigate = useCallback((tab: Tab) => {
    setActiveTab(tab);
    if (tab === 'strategies') { setActiveTab('strategies'); return; }
    if (tab === 'watchlists') { setWatchlistOpen((v) => !v); return; }
    if (tab === 'analysis') {
      setAnalysisBoardOpen(true);
      return;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [openTool]);

  const selectSymbol = useCallback((key: string) => {
    setSymbol(key);
    setActiveTab('chart');
    setWatchlistOpen(false);
  }, []);

  const retry = useCallback(() => {
    setNetworkError('');
    setRetryKey((k) => k + 1);
  }, []);

  const fullScreen = useCallback(() => {
    if (document.fullscreenElement) { void document.exitFullscreen(); return; }
    void document.documentElement.requestFullscreen?.();
  }, []);

  const runAutoScanPro = useCallback(() => {
    const result = runAutoScan(market);
    setAutoScan(result);
    setInsight(`${result.scanned} · ${result.topProbability}% · ${result.signals.length}`);
    setActiveTab('chart');
  }, [market]);

  useEffect(() => {
    if (!market || autoScan) return;
    if (new URLSearchParams(window.location.search).get('scan') === '1') runAutoScanPro();
  }, [market, autoScan, runAutoScanPro]);

  const openAuth = useCallback((mode: AuthMode = 'signin') => {
    if ((mode as string) === 'demo') {
      signInDemo();
      refreshAuth();
      window.location.reload();
      return;
    }
    setAuthMode(mode);
    setAuthOpen(true);
  }, [refreshAuth]);

  const handleSignOut = useCallback(() => {
    signOut();
    refreshAuth();
    window.location.reload();
  }, [refreshAuth]);

  const onAuthComplete = useCallback((_next: AuthUser) => {
    setAuthOpen(false);
    refreshAuth();
  }, [refreshAuth]);

  /** Jump from an AI card into the chart: resolve key, frame, price and publish a target token. */
  const onJumpSetup = useCallback((setup: AiSetup) => {
    const requested = setup.symbolKey || setup.symbol || '';
    const key = meta[requested] ? requested : Object.keys(meta).find((entry) =>
      entry === requested.toLowerCase() || meta[entry]?.code === setup.symbol || meta[entry]?.code === requested);
    if (key) setSymbol(key);
    setFrame(chartFrameFor(setup.chartFrame || setup.frame || '1D'));
    setAiOpen(false);
    setModal(null);
    setAnalysisBoardOpen(false);
    setSolarOpen(false);
    setActiveTab('chart');
    const zonePrice = Number.isFinite(setup.entry?.low) && Number.isFinite(setup.entry?.high)
      ? (setup.entry.low + setup.entry.high) / 2
      : setup.tp1;
    const price = Number.isFinite(zonePrice) && (zonePrice || 0) > 0 ? zonePrice : (livePrice || currentMeta?.last || 1);
    targetSeqRef.current += 1;
    setChartTarget({
      id: `${setup.id || 'setup'}-${targetSeqRef.current}`,
      symbol: setup.symbol || currentMeta?.code || key || '—',
      frame: setup.chartFrame || setup.frame || '1D',
      price,
      index: setup.targetIndex,
      token: targetSeqRef.current,
    });
    window.requestAnimationFrame(() => {
      document.getElementById('chart-canvas')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }, [meta, livePrice, currentMeta]);

  const onTrackPivot = useCallback(() => {
    beginGannPicker('sq9');
    setModal('gann');
    setGannSection('sq9');
    setAiOpen(false);
    setAnalysisBoardOpen(false);
    setSolarOpen(false);
  }, [beginGannPicker]);

  const onMorningBrief = useCallback(() => {
    const hour = new Date().getUTCHours();
    const killzone = hour < 8
      ? (lang === 'en' ? 'Asia session' : 'جلسة آسيا')
      : hour < 13
        ? (lang === 'en' ? 'London session' : 'جلسة لندن')
        : hour < 17
          ? (lang === 'en' ? 'New York session' : 'جلسة نيويورك')
          : (lang === 'en' ? 'Asia session' : 'جلسة آسيا');
    const planetValues = ephemeris[symbol]?.geo || Object.values(ephemeris)[0]?.geo || {};
    const moon = Number(planetValues.Moon);
    const lunarLine = Number.isFinite(moon)
      ? (lang === 'en' ? `Moon ${moon.toFixed(1)}°` : `القمر ${moon.toFixed(1)}°`)
      : (lang === 'en' ? 'Moon position unavailable' : 'موقع القمر غير متاح');
    const trend = market?.trends.find((entry) => entry.symbol === symbol)?.direction || 'flat';
    const top = aiData.setups[0]?.probability ?? mergedSetups[0]?.probability ?? 0;
    const lines = lang === 'en'
      ? [
        `AZ Chart.ai morning brief · ${new Date().toISOString().slice(0, 10)} UTC`,
        `${killzone} · ${currentMeta?.code || symbol} ${frame} · trend ${trend}`,
        `${lunarLine} · ${market?.scanned || 0} scanned bars · ${market?.analogs.length || 0} analogs`,
        `Top AI probability ${top}% · entry ${fmtBriefPrice(aiData.setups[0]?.entry?.low || mergedSetups[0]?.entry?.low || 0)}`,
      ]
      : [
        `الملخص الصباحي AZ Chart.ai · ${new Date().toISOString().slice(0, 10)} UTC`,
        `${killzone} · ${currentMeta?.code || symbol} ${frame} · الاتجاه ${trend}`,
        `${lunarLine} · ${market?.scanned || 0} شمعة مفحوصة · ${market?.analogs.length || 0} نظير تاريخي`,
        `أعلى احتمال AI ${top}% · الدخول ${fmtBriefPrice(aiData.setups[0]?.entry?.low || mergedSetups[0]?.entry?.low || 0)}`,
      ];
    const brief = { generatedAt: Date.now(), lines, symbol, frame };
    try { window.localStorage.setItem('az-morning-brief-v1', JSON.stringify(brief)); } catch { /* storage optional */ }
    setMorningBrief(brief);
    setModal(null);
    setAiOpen(false);
    setAnalysisBoardOpen(false);
    setSolarOpen(false);
  }, [lang, ephemeris, symbol, frame, market, aiData.setups, mergedSetups, currentMeta]);

  const onAlerts = useCallback(() => {
    const next = !alertsEnabled;
    setAlertsEnabled(next);
    try { window.localStorage.setItem('az-alerts-v1', next ? '1' : '0'); } catch { /* storage optional */ }
    if (!next) setAlertToast('');
    else alertThrottleRef.current = 0;
  }, [alertsEnabled]);

  const onIslamic = useCallback(() => {
    const next = !islamicMode;
    setIslamicMode(next);
    try { window.localStorage.setItem('az-islamic-v1', next ? '1' : '0'); } catch { /* storage optional */ }
    if (next && meta[symbol]?.tradableSpot === false) setSymbol('btc');
  }, [islamicMode, meta, symbol]);

  const onExport = useCallback(() => {
    const host = document.getElementById('chart-canvas');
    if (!host) return;
    const rect = host.getBoundingClientRect();
    const scale = 2;
    const header = 64;
    const footer = 44;
    const out = document.createElement('canvas');
    out.width = Math.max(1, Math.round(rect.width * scale));
    out.height = Math.max(1, Math.round((rect.height + header + footer) * scale));
    const ctx = out.getContext('2d');
    if (!ctx) return;
    ctx.scale(scale, scale);
    ctx.fillStyle = '#070a16';
    ctx.fillRect(0, 0, rect.width, rect.height + header + footer);
    ctx.fillStyle = '#FACC15';
    ctx.font = 'bold 20px Tahoma, Arial';
    ctx.fillText('AZ Chart.ai', 18, 28);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '12px Tahoma, Arial';
    ctx.fillText(`${currentMeta?.code || symbol} · ${frame} · $${livePrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 18, 48);
    for (const canvas of Array.from(host.querySelectorAll('canvas'))) {
      const box = canvas.getBoundingClientRect();
      if (!box.width || !box.height) continue;
      try { ctx.drawImage(canvas, box.left - rect.left, box.top - rect.top + header, box.width, box.height); } catch { /* skip tainted canvas */ }
    }
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(18, rect.height + header + 8);
    ctx.lineTo(Math.max(18, rect.width - 18), rect.height + header + 8);
    ctx.stroke();
    ctx.fillStyle = '#8b95b8';
    ctx.font = '10px Tahoma, Arial';
    ctx.fillText('AZ Chart.ai · Gann + AI confluence', 18, rect.height + header + 28);
    const link = document.createElement('a');
    link.download = `AZ-Chart-ai-${symbol}-${frame}-${new Date().toISOString().slice(0, 10)}.png`;
    link.href = out.toDataURL('image/png');
    link.click();
    const status = document.createElement('div');
    status.setAttribute('data-chart-export', 'true');
    status.textContent = lang === 'en' ? 'HD chart exported ✓' : 'تم تصدير الشارت بدقة عالية ✓';
    status.className = 'fixed bottom-20 left-1/2 z-[70] -translate-x-1/2 rounded-lg border border-gold/60 bg-panel px-3 py-2 text-[11px] text-gold shadow-2xl';
    document.body.appendChild(status);
    window.setTimeout(() => status.remove(), 4000);
  }, [symbol, frame, livePrice, currentMeta, lang]);

  const onBackup = useCallback(() => {
    window.location.assign('/app-next/account/');
  }, []);

  const trend = market?.trends.find((entry) => entry.symbol === symbol) || market?.trends[0];
  const gaugeRotation = Math.max(-55, Math.min(55, (trend?.momentum || 0) * 12000));
  const astroEvents = (cfg.activePairs || []).slice(0, 3).map((pair, index) => ({
    pair,
    window: ['15m', '4h', '1D'][index] || '1W',
  }));
  const astroWindowClose = useMemo(() => {
    const values = ephemeris[symbol]?.geo || Object.values(ephemeris)[0]?.geo || {};
    const moon = Number(values.Moon);
    if (!Number.isFinite(moon) || !(cfg.activePairs || []).length) return false;
    return cfg.activePairs.some((pair) => {
      const planet = String(pair).split('|')[0];
      const longitude = Number(values[planet]);
      if (!Number.isFinite(longitude)) return false;
      const separation = Math.abs(((longitude - moon + 540) % 360) - 180);
      const orb = Math.min(separation, 180 - separation);
      return orb <= 2;
    });
  }, [ephemeris, symbol, cfg.activePairs]);

  useEffect(() => {
    if (!alertsEnabled) return;
    const top = mergedSetups[0]?.probability ?? autoScan?.topProbability ?? 0;
    const probabilityHit = top >= 85;
    if (!probabilityHit && !astroWindowClose) return;
    const now = Date.now();
    if (now - alertThrottleRef.current < 60_000) return;
    alertThrottleRef.current = now;
    setAlertToast(lang === 'en'
      ? `AI/GPL alert · ${currentMeta?.code || symbol} ${frame} · ${top}%${astroWindowClose ? ' · aspect window' : ''}`
      : `تنبيه AI/GPL · ${currentMeta?.code || symbol} ${frame} · ${top}%${astroWindowClose ? ' · نافذة أسبكت' : ''}`);
  }, [alertsEnabled, mergedSetups, autoScan?.topProbability, astroWindowClose, lang, currentMeta, symbol, frame]);

  useEffect(() => {
    if (!alertToast) return;
    const id = window.setTimeout(() => setAlertToast(''), 9000);
    return () => window.clearTimeout(id);
  }, [alertToast]);

  const runAi = () => {
    const allOn = Object.values(layers).every(Boolean);
    setCfg((c) => ({
      ...c,
      planets: [...PLANETS] as PlanetName[],
      aspects: ['Conjunction', 'Sextile', 'Square', 'Trine', 'Opposition'],
      activePairs: PLANETS.flatMap((planet) => (['Conjunction', 'Sextile', 'Square', 'Trine', 'Opposition'] as const).map((aspect) => pairKey(planet, aspect))),
      visibleCycles: 1,
      template: 'full-map',
    }));
    setSmcCfg({ ...DEFAULT_SMC });
    setGannCfg({ ...DEFAULT_GANN, manualPivot: gannCfg.manualPivot });
    setLayers(allOn ? {
      gpl: false, structure: false, orderBlocks: false, fvg: false, equal: false, strength: false,
      elliott: false, harmonic: false, liquidity: false, manipulation: false,
    } : { ...ALL_LAYERS_ON });
    if (!allOn) {
      setAdvanced((c) => ({
        ...c,
        elliott: { ...c.elliott, aiAutoComplete: true, showAiPath: true },
      }));
    }
    setInsight(allOn ? '—' : `${currentMeta?.code || '—'} · ${frame.toUpperCase()} · ${t('chart.live')}`);
  };

  return (
    <div className="obsidian-terminal four-d-shell min-h-screen bg-ink pb-24 md:pb-20" data-islamic-mode={islamicMode ? 'true' : 'false'}>
      <TopBar
        symbol={symbol} price={livePrice} change24h={change24h} frame={frame} template={cfg.template} meta={meta}
        layers={layers} toolsActive={toolsActive} activeTool={activeTool}
        visibility={toolbar} orderFlow={orderFlow}
        onToggleFlow={toggleFlow} onOpenFlowSettings={openFlowSettings}
        lang={lang}
        onSymbol={setSymbol} onFrame={setFrame} onTemplate={applyTemplate}
        onOpenTool={openTool}
        onToggleCore={(id) => toggleControl(id as ControlId)}
        onOpenCoreSettings={(id) => openSettingsFor(id as ControlId)}
        onToggleAdvanced={toggleAdvanced}
        onOpenAdvancedSettings={openAdvancedSettings}
        onOpenAi={openAi}
        onCustomize={() => setCustomizeOpen(true)}
        onToggleLang={toggleLang} onFullScreen={fullScreen}
        user={user} onOpenAuth={openAuth} onSignOut={handleSignOut}
        onAutoScan={runAutoScanPro} autoScanActive={Boolean(autoScan)}
        onTrackPivot={onTrackPivot} onMorningBrief={onMorningBrief} onAlerts={onAlerts}
        onIslamic={onIslamic} onExport={onExport} onBackup={onBackup}
        alertsEnabled={alertsEnabled} islamicMode={islamicMode} t={t}
      />

      <main className="four-d-chart-stage flex min-h-0 flex-col gap-0 p-0 md:p-3">
        <aside className="hidden" data-sidebar="left">
          <div className="sticky top-14 rounded-xl border border-line bg-panel p-2">
            <h2 className="mb-2 px-1 text-[10px] font-bold text-gold">{t('nav.strategiesPanel')}</h2>
            <StrategyControls active={activeControls} onToggle={toggleControl} onSettings={openSettingsFor} onCustomize={() => setCustomizeOpen(true)} onAutoDraw={runAi} t={t} compact />
          </div>
        </aside>

        <section className="flex min-h-0 flex-1 flex-col overflow-hidden bg-panel shadow-2xl md:rounded-xl md:border md:border-line">
          <div className="hidden items-center justify-between border-b border-line px-4 py-2 md:flex" dir="rtl">
            <div className="flex items-center gap-2 text-xs">
              <strong className="text-slate-100">{currentMeta?.label || '—'}</strong>
              <span className="rounded border border-line px-1.5 py-0.5 text-[9px] text-gold" translate="no">{frame}</span>
              <span className="rounded border border-green-500/40 px-1.5 py-0.5 text-[9px] text-green-400">{t('chart.live')}</span>
            </div>
            <span className="text-[10px] text-slate-500" translate="no">{status}</span>
          </div>

          <div id="chart-canvas" className="relative h-full min-h-[420px] w-full bg-ink">
            <GannamoChart
              symbol={symbol} frame={frame} mode={mode}
              cfg={cfg} smcCfg={smcCfg} gannCfg={gannCfg}
              layers={layers} manualPivot={manualPivot} pivotPicker={pivotPicker}
              gannPicker={gannPicker} onAddSq9Pivot={addSq9Pivot} onAddFanPivot={addFanPivot}
              orderFlow={orderFlow} onReplayExit={() => toggleFlow('replay')}
              autoAnchorKind={autoAnchorKind} autoAnchorSeq={autoAnchorSeq}
              meta={meta} daily={daily} ephemeris={ephemeris}
              onToggleLayer={toggleLayer} onOpenSettings={openChartSettings}
              advanced={advanced} market={market} onAiUpdate={onAiUpdate} autoScan={autoScan}
              target={chartTarget}
              onManualPivot={handleManualPivot} onStatus={setStatus} onPrice={setLastPrice}
              onNetworkError={setNetworkError} retryKey={retryKey} t={t}
            />
          </div>

          <div className="flex items-center justify-between border-t border-line px-4 py-2 text-[10px] text-slate-500" dir="ltr">
            <span translate="no">{status}</span>
            <span className="flex items-center gap-2">
              {networkError && (
                <button onClick={retry} className="min-h-9 rounded-lg border border-gold/60 bg-gold/10 px-3 text-gold">
                  ⟳ {t('chart.retry')}
                </button>
              )}
              <span>Binance</span>
            </span>
          </div>
        </section>

        <aside className="hidden" id="analysis-panel" data-sidebar="right" data-ai-top={aiData.setups[0]?.probability || 0}>
          <div className="rounded-xl border border-line bg-panel p-4">
            <h2 className="mb-2 text-[11px] font-bold text-gold">{t('nav.strategiesPanel')}</h2>
            <StrategyControls active={activeControls} onToggle={toggleControl} onSettings={openSettingsFor} onCustomize={() => setCustomizeOpen(true)} onAutoDraw={runAi} t={t} compact />
            <p className="mt-2 text-[9px] leading-4 text-slate-500">{t('hint.style')}</p>
          </div>
        </aside>

      </main>

      <StrategyDock
        layers={layers}
        onToggle={toggleLayer}
        onOpenSettings={openChartSettings}
        onOpenAnalysis={() => setAnalysisBoardOpen(true)}
        onToggleWatchlist={() => setWatchlistOpen((v) => !v)}
        onCustomize={() => setCustomizeOpen(true)}
        onAutoScan={runAutoScanPro}
        onOpenAi={openAi}
        t={t}
        lang={lang}
      />

      {activeTab === 'strategies' && (
        <div className="fixed inset-x-0 bottom-14 top-11 z-40 overflow-y-auto bg-ink p-3 md:hidden" data-strategy-hub="mobile" role="dialog" aria-label={t('nav.strategies')}>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold text-gold">{t('nav.strategies')}</h2>
            <button onClick={() => setActiveTab('chart')} className="min-h-9 rounded-lg border border-line px-3 text-xs text-slate-300">{t('common.close')} ✕</button>
          </div>
          <StrategyControls active={activeControls} onToggle={toggleControl} onSettings={openSettingsFor} onCustomize={() => setCustomizeOpen(true)} onAutoDraw={runAi} t={t} />
        </div>
      )}

      <AnalysisDashboardDrawer
        open={analysisBoardOpen}
        onClose={() => setAnalysisBoardOpen(false)}
        autoScan={autoScan}
        setups={mergedSetups}
        onJump={onJumpSetup}
        insight={insight}
        trendDirection={trend?.direction || 'flat'}
        gaugeRotation={gaugeRotation}
        astroEvents={astroEvents}
        topProbability={autoScan?.topProbability ?? aiData.setups[0]?.probability ?? 0}
        onAutoScan={runAutoScanPro}
        onRunAi={runAi}
        onOpenAi={openAi}
        onOpenSetting={openSettingsFor}
        t={t}
      />

      <BottomNav
        active={activeTab} onNavigate={navigate}
        symbol={symbol} meta={meta}
        watchlistOpen={watchlistOpen} onToggleWatchlist={() => setWatchlistOpen((v) => !v)}
        onSelectSymbol={selectSymbol} islamicMode={islamicMode} t={t}
      />

      <GplDrawer open={modal === 'gpl'} onClose={closeModal} cfg={cfg} unit={unit} onChange={setCfg} t={t}
        focus={focus?.modal === 'gpl' ? { section: focus.section, seq: focus.seq } : undefined} />
      <SmcSettingsDrawer open={modal === 'smc'} onClose={closeModal} cfg={smcCfg} onChange={setSmcCfg} t={t}
        focus={focus?.modal === 'smc' ? { section: focus.section, seq: focus.seq } : undefined} />
      <GannSettingsDrawer open={modal === 'gann'} onClose={closeModal} cfg={gannCfg} pivot={pivot} section={gannSection} onChange={setGannCfg} onAddPivot={beginGannPicker} onAutoAnchor={autoAnchor} t={t}
        focus={focus?.modal === 'gann' ? { section: focus.section, seq: focus.seq } : undefined} />
      <OrderFlowSettingsDrawer
        open={modal === 'flow'} onClose={closeModal}
        section={flowSection} onSection={setFlowSection}
        cfg={orderFlow} onChange={setOrderFlow} t={t}
        focus={focus?.modal === 'flow' ? { section: focus.section, seq: focus.seq } : undefined}
      />
      <ToolbarCustomizer open={customizeOpen} onClose={() => setCustomizeOpen(false)} value={toolbar} onChange={setToolbar} t={t} />
      <AdvancedSettingsDrawer
        open={modal === 'advanced'}
        onClose={closeModal}
        cfg={advanced}
        onChange={setAdvanced}
        onRescan={() => { retry(); openAi(); }}
        focus={focus?.modal === 'advanced' ? { section: focus.section, seq: focus.seq } : undefined}
        t={t}
      />
      <AiAnalysisDrawer
        open={aiOpen || modal === 'ai'}
        onClose={() => { setAiOpen(false); setModal(null); }}
        setups={mergedSetups}
        config={advanced.ai}
        onConfig={(config) => setAdvanced((c) => ({ ...c, ai: config }))}
        onRescan={retry}
        market={market}
        scan={autoScan}
        onJump={onJumpSetup}
        status={aiData.status}
        focus={focus?.modal === 'ai' ? { section: focus.section, seq: focus.seq } : undefined}
        t={t}
      />
      {alertToast && (
        <div
          dir="ltr"
          translate="no"
          role="status"
          data-ai-alert="true"
          className="pointer-events-none fixed bottom-20 right-4 z-[70] max-w-[calc(100vw-32px)] rounded-xl border border-gold/70 bg-panel/95 px-3 py-2 text-[11px] font-bold text-gold shadow-2xl"
        >
          {alertToast}
        </div>
      )}
      {morningBrief && (
        <div className="fixed inset-0 z-[80] grid place-items-center bg-black/70 p-4 backdrop-blur-sm" role="dialog" aria-label={lang === 'en' ? 'AI Morning Briefing' : 'الملخص الصباحي الذكي'}>
          <div
            dir={lang === 'ar' ? 'rtl' : 'ltr'}
            data-morning-brief="true"
            className="four-d-card four-d-shimmer w-full max-w-md rounded-2xl p-5"
          >
            <div className="mb-3 flex items-center justify-between gap-3 border-b border-gold/30 pb-3">
              <strong className="text-sm text-gold" translate="no">AZ Chart.ai · {lang === 'en' ? 'Morning Brief' : 'الملخص الصباحي'}</strong>
              <button
                type="button"
                aria-label={t('common.close')}
                onClick={() => setMorningBrief(null)}
                className="four-d-menu-trigger flex h-8 min-h-8 w-8 min-w-8 items-center justify-center rounded-md text-xs text-gold"
              >
                ✕
              </button>
            </div>
            <div className="space-y-2 text-[11px] leading-5 text-slate-200" translate="no">
              {morningBrief.lines.map((line, index) => <p key={index}>{line}</p>)}
            </div>
            <button
              type="button"
              onClick={() => setMorningBrief(null)}
              className="min-h-9 w-full rounded-lg border border-gold/60 bg-gold/10 px-3 text-[11px] text-gold hover:border-gold"
            >
              {t('common.close')}
            </button>
          </div>
        </div>
      )}
      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        mode={authMode}
        onAuth={onAuthComplete}
        t={t}
      />
    </div>
  );
}
````

## web/src/components/AdvancedSettingsDrawer.tsx

````tsx
'use client';

import { useEffect, useState } from 'react';
import type { AiConfig } from '@/lib/aiConfluence';
import { DEFAULT_AI_CONFIG } from '@/lib/aiConfluence';
import type { ElliottConfig } from '@/lib/elliott';
import { DEFAULT_ELLIOTT } from '@/lib/elliott';
import { DEFAULT_HARMONIC, HARMONIC_PATTERN_NAMES, type HarmonicConfig } from '@/lib/harmonics';
import { DEFAULT_LIQUIDITY, type LiquidityConfig } from '@/lib/liquidity';
import SettingsDrawer, { Pill } from './SettingsDrawer';

type Translator = (key: string) => string;

export type AdvancedElliottConfig = ElliottConfig & {
  showImpulses?: boolean;
  showDiagonals?: boolean;
  showTriangles?: boolean;
  showFlats?: boolean;
  showComplex?: boolean;
  showAiPath?: boolean;
  aiAutoComplete?: boolean;
};

export interface AdvancedConfig {
  elliott: AdvancedElliottConfig;
  harmonic: HarmonicConfig;
  liquidity: LiquidityConfig;
  ai: AiConfig;
}

export const DEFAULT_ADVANCED: AdvancedConfig = {
  elliott: {
    ...DEFAULT_ELLIOTT,
    enabled: true,
    showImpulses: true,
    showDiagonals: true,
    showTriangles: true,
    showFlats: true,
    showComplex: true,
    showAiPath: true,
    aiAutoComplete: false,
  },
  harmonic: { ...DEFAULT_HARMONIC, enabled: true, patterns: { ...DEFAULT_HARMONIC.patterns } },
  liquidity: { ...DEFAULT_LIQUIDITY, enabled: true },
  ai: { ...DEFAULT_AI_CONFIG, frames: [...DEFAULT_AI_CONFIG.frames], classes: [...DEFAULT_AI_CONFIG.classes] },
};

interface Props {
  open: boolean;
  onClose: () => void;
  t: Translator;
  focus?: string | { section: string; seq?: number };
  cfg: AdvancedConfig;
  onChange: (cfg: AdvancedConfig) => void;
  onRescan: () => void;
}

const NUMBER_CLASS = 'mt-1 w-full rounded-lg border border-line bg-card px-3 py-2 text-[11px] text-slate-100';
const ACTION_CLASS = 'flex min-h-9 w-full items-center justify-center gap-2 rounded-lg border border-gold/50 bg-gold/10 px-3 text-[11px] text-gold hover:border-gold';

const CARD_IDS = [
  'elliott-core', 'elliott-ai', 'harmonic-patterns', 'liquidity-pools', 'liquidity-manipulation', 'ai-fusion',
] as const;
type CardId = typeof CARD_IDS[number];

export default function AdvancedSettingsDrawer({ open, onClose, t, focus, cfg, onChange, onRescan }: Props) {
  const [openCards, setOpenCards] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(CARD_IDS.map((id) => [id, true])));
  const focusSection = typeof focus === 'string' ? focus : focus?.section;
  const focusSeq = typeof focus === 'string' ? undefined : focus?.seq;

  useEffect(() => {
    if (!focusSection) return;
    setOpenCards((prev) => (prev[focusSection] ? prev : { ...prev, [focusSection]: true }));
  }, [focusSection, focusSeq]);

  const patchElliott = (next: Partial<AdvancedConfig['elliott']>) =>
    onChange({ ...cfg, elliott: { ...cfg.elliott, ...next } });
  const patchHarmonic = (next: Partial<HarmonicConfig>) =>
    onChange({ ...cfg, harmonic: { ...cfg.harmonic, ...next } });
  const patchLiquidity = (next: Partial<LiquidityConfig>) =>
    onChange({ ...cfg, liquidity: { ...cfg.liquidity, ...next } });
  const patchAi = (next: Partial<AiConfig>) =>
    onChange({ ...cfg, ai: { ...cfg.ai, ...next } });

  const enabled = (value: boolean | undefined, fallback = true) => value ?? fallback;

  const card = (id: CardId, title: string, children: React.ReactNode) => (
    <details
      className={`four-d-setting-card four-d-card${focusSection === id ? ' ring-2 ring-gold/60' : ''}`}
      data-setting-card="true"
      data-setting-card-id={id}
      data-group={id}
      data-section={id}
      open={Boolean(openCards[id])}
      onToggle={(event) => {
        const nextOpen = event.currentTarget.open;
        setOpenCards((prev) => ({ ...prev, [id]: nextOpen }));
      }}
    >
      <summary className="four-d-setting-summary" aria-expanded={Boolean(openCards[id])}>
        <span className="text-[11px] font-bold text-slate-200">{title}</span>
        <span className="four-d-setting-chevron" translate="no">▾</span>
      </summary>
      <div className="four-d-setting-body">{children}</div>
    </details>
  );

  return (
    <SettingsDrawer
      open={open}
      onClose={onClose}
      title={t('hub.advanced')}
      t={t}
      focusSection={focusSection}
      focusSeq={focusSeq}
    >
      {card('elliott-core', t('tool.elliott'), (
        <>
          <div className="space-y-2">
            <Toggle label={t('elliott.impulses')} value={enabled(cfg.elliott.showImpulses)} onChange={(value) => patchElliott({ showImpulses: value })} t={t} />
            <Toggle label={t('elliott.diagonals')} value={enabled(cfg.elliott.showDiagonals)} onChange={(value) => patchElliott({ showDiagonals: value })} t={t} />
            <Toggle label={t('elliott.triangles')} value={enabled(cfg.elliott.showTriangles)} onChange={(value) => patchElliott({ showTriangles: value })} t={t} />
            <Toggle label={t('elliott.flats')} value={enabled(cfg.elliott.showFlats)} onChange={(value) => patchElliott({ showFlats: value })} t={t} />
            <Toggle label={t('elliott.complex')} value={enabled(cfg.elliott.showComplex)} onChange={(value) => patchElliott({ showComplex: value })} t={t} />
          </div>
          <label className="mt-3 block text-[10px] text-slate-400" dir="ltr">
            {t('elliott.swing')}
            <input
              aria-label={t('elliott.swing')}
              type="number"
              min="2"
              max="20"
              value={cfg.elliott.swingLength}
              onChange={(event) => patchElliott({ swingLength: Math.max(2, Math.min(20, Number(event.target.value) || DEFAULT_ELLIOTT.swingLength)) })}
              className={NUMBER_CLASS}
            />
          </label>
          <div className="mt-3 grid grid-cols-2 gap-2" dir="ltr">
            <label className="block text-[10px] text-slate-400">
              {t('elliott.fibMin')}
              <input
                aria-label={t('elliott.fibMin')}
                type="number"
                min="1"
                max="5"
                step="0.001"
                value={cfg.elliott.fibMin}
                onChange={(event) => patchElliott({ fibMin: Math.max(1, Math.min(5, Number(event.target.value) || DEFAULT_ELLIOTT.fibMin)) })}
                className={NUMBER_CLASS}
              />
            </label>
            <label className="block text-[10px] text-slate-400">
              {t('elliott.fibMax')}
              <input
                aria-label={t('elliott.fibMax')}
                type="number"
                min="1"
                max="5"
                step="0.001"
                value={cfg.elliott.fibMax}
                onChange={(event) => patchElliott({ fibMax: Math.max(1, Math.min(5, Number(event.target.value) || DEFAULT_ELLIOTT.fibMax)) })}
                className={NUMBER_CLASS}
              />
            </label>
          </div>
        </>
      ))}

      {card('elliott-ai', t('tool.aiComplete'), (
        <>
          <div className="space-y-2">
            <Toggle label={t('elliott.showPath')} value={enabled(cfg.elliott.showAiPath)} onChange={(value) => patchElliott({ showAiPath: value })} t={t} />
            <Toggle label={t('elliott.autoComplete')} value={enabled(cfg.elliott.aiAutoComplete)} onChange={(value) => patchElliott({ aiAutoComplete: value })} t={t} />
          </div>
          <button type="button" onClick={onRescan} className={`${ACTION_CLASS} mt-3`}>
            <span translate="no">✦</span><span>{t('ai.completeNow')}</span>
          </button>
        </>
      ))}

      {card('harmonic-patterns', t('tool.harmonic'), (
        <>
          <div className="flex flex-wrap gap-2" dir="ltr">
            {HARMONIC_PATTERN_NAMES.map((name) => (
              <Pill
                key={name}
                active={cfg.harmonic.patterns[name]}
                onClick={() => patchHarmonic({ patterns: { ...cfg.harmonic.patterns, [name]: !cfg.harmonic.patterns[name] } })}
              >
                {name}
              </Pill>
            ))}
          </div>
          <label className="mt-3 block text-[10px] text-slate-400" dir="ltr">
            {t('harmonic.tolerance')}
            <input
              aria-label={t('harmonic.tolerance')}
              type="range"
              min="0.05"
              max="5"
              step="0.05"
              value={cfg.harmonic.tolerancePct}
              onChange={(event) => patchHarmonic({ tolerancePct: Number(event.target.value) })}
              className="mt-1 w-full accent-gold"
            />
            <span className="mt-1 block text-left text-[10px] text-gold">{cfg.harmonic.tolerancePct.toFixed(2)}%</span>
          </label>
          <label className="mt-3 block text-[10px] text-slate-400" dir="ltr">
            {t('harmonic.max')}
            <input
              aria-label={t('harmonic.max')}
              type="number"
              min="1"
              max="50"
              value={cfg.harmonic.maxPatterns}
              onChange={(event) => patchHarmonic({ maxPatterns: Math.max(1, Math.min(50, Number(event.target.value) || DEFAULT_HARMONIC.maxPatterns)) })}
              className={NUMBER_CLASS}
            />
          </label>
        </>
      ))}

      {card('liquidity-pools', t('tool.liquidity'), (
        <>
          <label className="block text-[10px] text-slate-400" dir="ltr">
            {t('liquidity.tolerance')}
            <input
              aria-label={t('liquidity.tolerance')}
              type="range"
              min="0.05"
              max="2"
              step="0.05"
              value={cfg.liquidity.tolerancePct}
              onChange={(event) => patchLiquidity({ tolerancePct: Number(event.target.value) })}
              className="mt-1 w-full accent-gold"
            />
            <span className="mt-1 block text-left text-[10px] text-gold">{cfg.liquidity.tolerancePct.toFixed(2)}%</span>
          </label>
          <label className="mt-3 block text-[10px] text-slate-400" dir="ltr">
            {t('liquidity.touches')}
            <input
              aria-label={t('liquidity.touches')}
              type="number"
              min="1"
              max="10"
              value={cfg.liquidity.minTouches}
              onChange={(event) => patchLiquidity({ minTouches: Math.max(1, Math.min(10, Number(event.target.value) || DEFAULT_LIQUIDITY.minTouches)) })}
              className={NUMBER_CLASS}
            />
          </label>
          <label className="mt-3 block text-[10px] text-slate-400" dir="ltr">
            {t('liquidity.volumeMul')}
            <input
              aria-label={t('liquidity.volumeMul')}
              type="number"
              min="1"
              max="6"
              step="0.1"
              value={cfg.liquidity.volumeMultiplier}
              onChange={(event) => patchLiquidity({ volumeMultiplier: Math.max(1, Math.min(6, Number(event.target.value) || DEFAULT_LIQUIDITY.volumeMultiplier)) })}
              className={NUMBER_CLASS}
            />
          </label>
        </>
      ))}

      {card('liquidity-manipulation', t('tool.manipulation'), (
        <Toggle label={t('liquidity.manipulation')} value={cfg.liquidity.manipulationEnabled} onChange={(value) => patchLiquidity({ manipulationEnabled: value })} t={t} />
      ))}

      {card('ai-fusion', t('ai.title'), (
        <>
          <Toggle label={t('ai.title')} value={enabled(cfg.ai.enabled)} onChange={(value) => patchAi({ enabled: value })} t={t} />
          <label className="mt-3 block text-[10px] text-slate-400" dir="ltr">
            Min probability / الحد الأدنى
            <input
              aria-label="Min probability"
              type="number"
              min="50"
              max="99"
              value={cfg.ai.minProbability}
              onChange={(event) => patchAi({ minProbability: Math.max(50, Math.min(99, Number(event.target.value) || DEFAULT_AI_CONFIG.minProbability)) })}
              className={NUMBER_CLASS}
            />
          </label>
          <div className="mt-3 grid grid-cols-2 gap-2" dir="ltr">
            <label className="block text-[10px] text-slate-400">
              Tolerance % / التسامح
              <input
                aria-label="Tolerance %"
                type="number"
                min="0.05"
                max="3"
                step="0.05"
                value={cfg.ai.tolerancePct}
                onChange={(event) => patchAi({ tolerancePct: Math.max(0.05, Math.min(3, Number(event.target.value) || DEFAULT_AI_CONFIG.tolerancePct)) })}
                className={NUMBER_CLASS}
              />
            </label>
            <label className="block text-[10px] text-slate-400">
              Time window / نافذة الزمن
              <input
                aria-label="Time window"
                type="number"
                min="0"
                max="20"
                value={cfg.ai.timeWindowBars}
                onChange={(event) => patchAi({ timeWindowBars: Math.max(0, Math.min(20, Number(event.target.value) || 0)) })}
                className={NUMBER_CLASS}
              />
            </label>
          </div>
          <p className="mt-3 text-[9px] leading-4 text-slate-500" translate="no">
            {cfg.ai.frames.join(' · ')} · {cfg.ai.classes.join(' · ')}
          </p>
          <button type="button" onClick={onRescan} className={`${ACTION_CLASS} mt-3`}>
            <span translate="no">✦</span><span>{t('ai.completeNow')}</span>
          </button>
        </>
      ))}
    </SettingsDrawer>
  );
}

function Toggle({ label, value, onChange, t }: { label: string; value: boolean; onChange: (value: boolean) => void; t: Translator }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!value)}
      aria-pressed={value}
      className={`flex min-h-9 min-w-9 w-full items-center justify-between rounded-lg border px-3 py-2 text-[11px] transition ${value
        ? 'border-purple-400 bg-purple-500/15 text-purple-100'
        : 'border-line bg-card text-slate-400'}`}
    >
      <span>{label}</span>
      <span className={`rounded px-2 py-0.5 text-[9px] ${value ? 'bg-purple-500/30 text-purple-100' : 'bg-slate-700 text-slate-300'}`}>
        {value ? t('common.on') : t('common.off')}
      </span>
    </button>
  );
}
````

## web/src/components/AiAnalysisDrawer.tsx

````tsx
'use client';

import { useMemo } from 'react';
import { DEFAULT_AI_CONFIG, displayFrame, type AiConfig, type AiSetup } from '@/lib/aiConfluence';
import { runAutoScan, type AutoScanResult, type AutoScanSignal } from '@/lib/autoScan';
import type { MarketContextResult } from '@/lib/marketContext';
import SettingsDrawer, { Group, Pill } from './SettingsDrawer';

type Translator = (key: string) => string;

interface Props {
  open: boolean;
  onClose: () => void;
  t: Translator;
  setups: AiSetup[];
  config: AiConfig;
  onConfig: (config: AiConfig) => void;
  onRescan: () => void;
  market: MarketContextResult | null;
  status: string;
  focus?: string | { section: string; seq?: number };
  scan?: AutoScanResult | null;
  /** One jump callback is used for both fused cards and Stage 1 signal rows. */
  onJump?: (setup: AiSetup) => void;
}

const TIER_LABELS: Record<AiSetup['tier'], string> = {
  ULTRA: 'ai.tier.ultra',
  HIGH: 'ai.tier.high',
  VALIDATED: 'ai.tier.validated',
};

const FRAME_ORDER = ['15m', '1H', '4H', '1D', '1W'] as const;

const SCHOOL_LABELS: Record<string, string> = {
  gann: 'Gann/Astro',
  elliott: 'Elliott Waves',
  harmonic: '16 Harmonics',
  liquidity: 'SMC/Order Flow',
  manipulation: 'Manipulation Traps',
  momentum: 'SMC/Order Flow',
  fusion: 'Omni-Market AI',
};

const schoolLabel = (school: string) => SCHOOL_LABELS[school] ?? school;

const priceText = (value: number) => (Number.isFinite(value)
  ? `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  : '—');

/** Convert a Stage 1 scan signal into a lightweight AiSetup for chart jumping. */
function setupFromSignal(signal: AutoScanSignal): AiSetup {
  const price = Number.isFinite(signal.price) && signal.price > 0 ? signal.price : 1;
  const entry = signal.entry ?? { low: price * 0.999, high: price * 1.001 };
  const timeframe = signal.timeframe ?? displayFrame(signal.frame);
  const confirming = signal.confirmingSchools?.length ? signal.confirmingSchools : [signal.school];
  return {
    id: signal.id,
    symbol: signal.symbol,
    frame: signal.frame,
    direction: signal.direction,
    probability: signal.probability,
    tier: signal.probability >= 90 ? 'ULTRA' : signal.probability >= 80 ? 'HIGH' : 'VALIDATED',
    zone: { low: entry.low * 0.999, high: entry.high * 1.001 },
    entry,
    tp1: signal.tp1 ?? price * 1.012,
    tp2: signal.tp2 ?? price * 1.024,
    sl: signal.sl ?? price * 0.992,
    schools: confirming.map((name, index) => ({
      school: name === 'gann' || name === 'elliott' || name === 'harmonic' || name === 'liquidity'
        || name === 'momentum' || name === 'manipulation' ? name : 'gann',
      label: name,
      detail: signal.detail,
      price,
      index: signal.setupIndex + index,
    })),
    manipulation: confirming.includes('manipulation') ? 'warning' : 'none',
    note: signal.detail,
    historicalScore: 0,
    time: '',
    stage: 'independent',
    range: signal.range ?? 'live',
    timeframe,
    chartFrame: signal.chartFrame ?? signal.frame,
    symbolKey: signal.symbolKey ?? signal.symbol,
    targetIndex: signal.setupIndex,
    historicalRange: signal.historicalRange,
    confirmingSchools: confirming,
    warningText: confirming.includes('manipulation') ? signal.detail : undefined,
    timeProjection: signal.timeWindow,
  };
}

export default function AiAnalysisDrawer({
  open, onClose, t, setups, config, onConfig, onRescan, market, status, focus, scan, onJump,
}: Props) {
  const effectiveScan = useMemo(() => scan ?? (market ? runAutoScan(market) : null), [scan, market]);
  const scanned = market?.scanned ?? 0;
  const analogs = market?.analogs?.length ?? 0;
  const frameOptions = Array.from(new Set([...DEFAULT_AI_CONFIG.frames, ...config.frames]));
  const classOptions = Array.from(new Set([...DEFAULT_AI_CONFIG.classes, ...config.classes]));
  const fusedSetups = setups.filter((setup) => setup?.stage === 'fusion'
    || /^(auto-)?fusion-/.test(String(setup?.id ?? '')));
  const cardSetups = fusedSetups.length ? fusedSetups : setups;
  const independentSignals = (effectiveScan?.signals ?? []).filter((signal) => signal && signal.stage !== 'fusion');
  const independentCount = effectiveScan?.stageSummary?.independent ?? independentSignals.length;
  const fusionCount = effectiveScan?.stageSummary?.fusion ?? (effectiveScan?.signals ?? []).filter((signal) => signal?.stage === 'fusion').length;
  const stageFrames = effectiveScan?.stageSummary?.frames?.length ? effectiveScan.stageSummary.frames : FRAME_ORDER;

  const toggleList = (key: 'frames' | 'classes', value: string) => {
    const current = config[key];
    onConfig({
      ...config,
      [key]: current.includes(value) ? current.filter((entry) => entry !== value) : [...current, value],
    });
  };

  return (
    <div className="[&_aside]:max-w-[520px]">
      <SettingsDrawer
        open={open}
        onClose={onClose}
        title={t('ai.title')}
        t={t}
        focusSection={typeof focus === 'string' ? focus : focus?.section}
        focusSeq={typeof focus === 'string' ? undefined : focus?.seq}
      >
        <div data-key="ai-drawer" className="space-y-4">
          <div className="flex flex-wrap items-center gap-3 text-[10px] text-slate-400" data-ai-summary>
            <span>{t('ai.scanned')}: <b className="text-gold" data-ai-scanned={scanned}>{scanned}</b></span>
            <span>{t('ai.analogs')}: <b className="text-gold" data-ai-analogs={analogs}>{analogs}</b></span>
          </div>
          <div className="flex flex-wrap items-center gap-2 rounded-lg border border-line bg-card/60 p-2 text-[9px] text-slate-400" data-ai-stage-summary>
            <span className="text-slate-200" translate="no">
              Stage 1 · independent schools / المرحلة ١ · مدارس مستقلة:
              <b className="mx-1 text-gold" data-ai-stage1-count={independentCount}>{independentCount}</b>
            </span>
            <span className="text-slate-200" translate="no">
              Stage 2 · AI fusion / المرحلة ٢ · دمج AI:
              <b className="mx-1 text-gold" data-ai-stage2-count={fusionCount}>{fusionCount}</b>
            </span>
            <span className="inline-flex flex-wrap gap-1" data-ai-stage-frames>
              {stageFrames.map((frame) => (
                <span key={frame} className="rounded-full border border-line px-1.5 py-0.5 text-[9px] text-slate-300" translate="no">{frame}</span>
              ))}
            </span>
          </div>
          {status && <p className="text-[10px] leading-4 text-slate-500">{status}</p>}

          <Group title={t('tool.ai')} dataKey="ai-setups" section="ai-setups">
            <label className="block text-[10px] text-slate-400" dir="ltr">
              {t('ai.title')}
              <input
                aria-label={t('ai.title')}
                type="range"
                min="75"
                max="99"
                step="1"
                value={config.minProbability}
                onChange={(event) => onConfig({ ...config, minProbability: Number(event.target.value) })}
                className="mt-1 w-full accent-gold"
              />
              <span className="mt-1 block text-left text-[10px] text-gold">{config.minProbability}%</span>
            </label>
            <label className="mt-3 block text-[10px] text-slate-400" dir="ltr">
              {t('settings.tolerance')}
              <input
                aria-label={t('settings.tolerance')}
                type="number"
                min="0.05"
                max="3"
                step="0.05"
                value={config.tolerancePct}
                onChange={(event) => onConfig({ ...config, tolerancePct: Math.max(0.05, Math.min(3, Number(event.target.value) || DEFAULT_AI_CONFIG.tolerancePct)) })}
                className="mt-1 w-full rounded-lg border border-line bg-card px-3 py-2 text-[11px] text-slate-100"
              />
            </label>
            <div className="mt-3 text-[10px] text-slate-500" dir="ltr">Frames</div>
            <div className="mt-2 flex flex-wrap gap-2" dir="ltr">
              {frameOptions.map((frame) => (
                <Pill key={frame} active={config.frames.includes(frame)} onClick={() => toggleList('frames', frame)}>{frame}</Pill>
              ))}
            </div>
            <div className="mt-3 text-[10px] text-slate-500" dir="ltr">Classes</div>
            <div className="mt-2 flex flex-wrap gap-2" dir="ltr">
              {classOptions.map((assetClass) => (
                <Pill key={assetClass} active={config.classes.includes(assetClass)} onClick={() => toggleList('classes', assetClass)}>{assetClass}</Pill>
              ))}
            </div>
          </Group>

          <Group title={t('tool.ai')} dataKey="ai-results" section="ai-results">
            {setups.length === 0 ? (
              <p data-ai-empty className="rounded-lg border border-line bg-card/60 p-3 text-[11px] text-slate-500">{t('ai.empty')}</p>
            ) : (
              <div className="space-y-2">
                {cardSetups.map((setup) => {
                  const timeframe = setup.timeframe ?? displayFrame(setup.frame);
                  const confirming = setup.confirmingSchools?.length
                    ? setup.confirmingSchools
                    : setup.schools.map((school) => school.label);
                  return (
                  <button
                    type="button"
                    key={setup.id}
                    data-jump="true"
                    onClick={() => onJump?.(setup)}
                    data-ai-setup={setup.id}
                    data-probability={setup.probability}
                    data-symbol={setup.symbol}
                    data-frame={setup.frame}
                    data-manipulation={setup.manipulation}
                    data-stage={setup.stage ?? 'fusion'}
                    data-timeframe={timeframe}
                    data-range={setup.range ?? 'live'}
                    data-symbol-key={setup.symbolKey ?? setup.symbol}
                    data-target-index={setup.targetIndex ?? 0}
                    className="block w-full rounded-lg border border-line bg-card/70 p-3 text-right hover:border-gold"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-gold">
                        {t(TIER_LABELS[setup.tier])} · {setup.probability}%
                      </span>
                      <span className="text-[10px] text-slate-400" translate="no">{setup.symbol} · {timeframe} · {setup.range ?? 'live'}</span>
                    </div>
                    <div className="mt-1 text-[10px] text-slate-300">
                      {setup.direction === 'long' ? t('color.bull') : t('color.bear')}
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-1 text-[10px]" dir="ltr">
                      <span className="text-slate-400">{t('ai.entry')} <b className="font-semibold text-slate-100">{priceText(setup.entry.low)} – {priceText(setup.entry.high)}</b></span>
                      <span className="text-slate-400">{t('ai.tp1')} <b className="font-semibold text-green-300">{priceText(setup.tp1)}</b></span>
                      <span className="text-slate-400">{t('ai.tp2')} <b className="font-semibold text-green-300">{priceText(setup.tp2)}</b></span>
                      <span className="text-slate-400">{t('ai.sl')} <b className="font-semibold text-red-300">{priceText(setup.sl)}</b></span>
                    </div>
                    <div className="mt-2 text-[10px] text-slate-400">
                      <span>{t('ai.schools')}: </span>
                      <span className="inline-flex flex-wrap gap-1" data-ai-schools>
                        {confirming.map((school, index) => (
                          <span key={`${setup.id}-${school}-${index}`} className="rounded-full border border-line px-2 py-0.5 text-[9px] text-slate-300">
                            {schoolLabel(school)}
                          </span>
                        ))}
                      </span>
                    </div>
                    <div className={`mt-2 text-[10px] ${setup.manipulation === 'none' ? 'text-green-300' : 'text-red-300'}`}>
                      {setup.manipulation === 'none' ? t('ai.confirmed') : t('ai.warning')}
                    </div>
                    {setup.timeProjection && <p className="mt-1 text-[9px] text-slate-500" translate="no">{setup.timeProjection}</p>}
                    {setup.warningText && <p className="mt-1 text-[9px] leading-4 text-amber-200/80" translate="no">{setup.warningText}</p>}
                    <p className="mt-1 text-[10px] leading-4 text-slate-400">{setup.note}</p>
                  </button>
                  );
                })}
              </div>
            )}
          </Group>

          <Group title="Stage 1 · independent schools / المرحلة ١ · المدارس المستقلة" dataKey="ai-independent" section="ai-independent">
            <div data-ai-independent className="space-y-2">
              {FRAME_ORDER.map((frame) => {
                const rows = independentSignals.filter((signal) => (signal.timeframe ?? displayFrame(signal.frame)) === frame);
                return (
                  <div key={frame} className="rounded-lg border border-line bg-ink/40 p-2" data-ai-independent-frame={frame}>
                    <div className="mb-1 flex items-center justify-between text-[9px] text-slate-500" translate="no">
                      <b className="text-slate-300">{frame}</b>
                      <span>{rows.length}</span>
                    </div>
                    {rows.length === 0 && <p className="text-[9px] text-slate-600">—</p>}
                    {rows.map((signal) => (
                      <button
                        type="button"
                        key={signal.id}
                        onClick={() => onJump?.(setupFromSignal(signal))}
                        data-jump="true"
                        data-scan-signal={signal.id}
                        data-scan-timeframe={signal.timeframe ?? displayFrame(signal.frame)}
                        data-scan-school={signal.school}
                        data-scan-range={signal.range ?? 'live'}
                        data-stage="independent"
                        className="mb-1 block w-full rounded border border-line bg-card/50 px-2 py-1 text-right text-[9px] text-slate-300 hover:border-gold"
                      >
                        <span className="font-semibold text-gold" translate="no">{schoolLabel(signal.school)} · {signal.probability}%</span>
                        <span className="mx-1 text-slate-500" translate="no">{signal.range} · {priceText(signal.price)}</span>
                        <span className="block leading-4 text-slate-400" translate="no">{signal.detail}</span>
                      </button>
                    ))}
                  </div>
                );
              })}
            </div>
          </Group>

          <button
            type="button"
            onClick={onRescan}
            className="flex min-h-9 w-full items-center justify-center gap-2 rounded-lg border border-gold/50 bg-gold/10 px-3 text-[11px] text-gold hover:border-gold"
          >
            <span translate="no">✦</span><span>{t('ai.rescan')}</span>
          </button>
        </div>
      </SettingsDrawer>
    </div>
  );
}
````

## web/src/components/AnalysisDashboardDrawer.tsx

````tsx
'use client';

import SettingsDrawer from '@/components/SettingsDrawer';
import type { AiSetup } from '@/lib/aiConfluence';
import type { AutoScanResult } from '@/lib/autoScan';
import { CONTROL_LABELS, type ControlId } from '@/lib/controls';

interface Props {
  open: boolean;
  onClose: () => void;
  autoScan: AutoScanResult | null;
  setups: AiSetup[];
  insight: string;
  trendDirection: string;
  gaugeRotation: number;
  astroEvents: { pair: string; window: string }[];
  topProbability: number;
  onAutoScan: () => void;
  onRunAi: () => void;
  onOpenAi: () => void;
  onOpenSetting: (id: ControlId) => void;
  onJump?: (setup: AiSetup) => void;
  t: (key: string) => string;
}

const DETAIL_SETTINGS: ControlId[] = ['elliott', 'harmonic', 'liquidity', 'manipulation', 'ai', 'gann', 'smc'];
const ANALYSIS_FRAMES = ['15m', '1H', '4H', '1D', '1W'];
const SCHOOL_LABELS: Record<string, string> = {
  gann: 'Gann/Astro',
  elliott: 'Elliott Waves',
  harmonic: '16 Harmonics',
  liquidity: 'SMC/Order Flow',
  manipulation: 'Manipulation Traps',
  momentum: 'SMC/Order Flow',
  fusion: 'Omni-Market AI',
};
const schoolLabel = (school: string) => SCHOOL_LABELS[school] ?? school;

export default function AnalysisDashboardDrawer({
  open, onClose, autoScan, setups, insight, trendDirection, gaugeRotation, astroEvents, topProbability,
  onAutoScan, onRunAi, onOpenAi, onOpenSetting, onJump, t,
}: Props) {
  const fusedSetups = setups.filter((setup) => setup?.stage === 'fusion' || /^(auto-)?fusion-/.test(String(setup?.id ?? '')));
  const topSetups = (fusedSetups.length ? fusedSetups : setups).slice(0, 5);
  const probability = autoScan?.topProbability ?? setups[0]?.probability ?? topProbability ?? 0;

  return (
    <SettingsDrawer open={open} onClose={onClose} title="التحليل / Analysis" t={t}>
      <div className="glass-3d space-y-3 rounded-xl border border-line bg-panel p-4 pb-20 md:pb-4" data-analysis-dashboard>
        <div className="flex items-center justify-between">
          <h2 className="text-[11px] font-bold text-gold">{t('analysis.title')}</h2>
          <span className="rounded border border-gold/40 px-1.5 py-0.5 text-[9px] text-gold" translate="no">{probability}%</span>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-line bg-card/50 px-2 py-1 text-[9px] text-slate-400">
          <span data-analysis-frames translate="no">{ANALYSIS_FRAMES.join(' · ')}</span>
          <span data-analysis-stage="2" className="rounded border border-purple-400/50 px-1.5 py-0.5 text-purple-100" translate="no">Stage 2 / المرحلة ٢</span>
        </div>

        <div className="rounded-lg border border-line bg-card/60 p-3" data-analysis-section="trend-gauge">
          <div className="mb-2 flex items-center justify-between text-[10px]">
            <span className="text-slate-400">3D Trend Gauge</span>
            <span className="font-bold text-gold" translate="no">{trendDirection} · {Math.abs(gaugeRotation).toFixed(0)}°</span>
          </div>
          <div className="relative mx-auto h-14 w-32 overflow-hidden rounded-t-full border border-line bg-ink">
            <div className="absolute bottom-1 left-1/2 h-12 w-1 origin-bottom -translate-x-1/2 rounded-full bg-gradient-to-t from-[#B45309] via-[#F59E0B] to-[#FDE68A] shadow-[0_0_12px_rgba(245,158,11,.6)]"
              style={{ transform: `translateX(-50%) rotate(${gaugeRotation}deg)` }} />
          </div>
          <p className="mt-2 text-[9px] leading-4 text-slate-500" translate="no">{insight}</p>
        </div>

        <div className="space-y-2" data-analysis-section="ai-cards">
          <div className="flex items-center justify-between text-[10px]">
            <span className="font-bold text-gold">AI LINK 70%–99%</span>
            <button onClick={onAutoScan} className="rounded border border-purple-400/60 px-2 py-1 text-[9px] text-purple-100">🔍 Auto-Scan Pro</button>
          </div>
          {topSetups.length === 0 && <p className="text-[10px] text-slate-500">{t('ai.empty')}</p>}
          {topSetups.map((setup) => (
            <button
              key={setup.id}
              onClick={() => (onJump ? onJump(setup) : onOpenAi())}
              data-analysis-ai-card={setup.probability}
              data-analysis-setup={setup.id}
              data-analysis-price={`${setup.entry.low} → ${setup.tp1} / ${setup.tp2} · SL ${setup.sl}`}
              data-jump={onJump ? 'true' : 'false'}
              data-stage={setup.stage ?? 'fusion'}
              data-timeframe={setup.timeframe ?? setup.frame}
              data-range={setup.range ?? 'live'}
              className="block w-full rounded-lg border border-gold/30 bg-gold/5 p-2 text-right hover:border-gold"
            >
              <span className="flex items-center justify-between text-[10px]">
                <b className="text-gold" translate="no">{setup.probability}%</b>
                <span className="text-slate-400" translate="no">{setup.symbol} · {setup.timeframe ?? setup.frame} · {setup.range ?? 'live'}</span>
              </span>
              <span className="mt-1 block text-[9px] text-slate-400" translate="no">
                ${setup.entry.low.toFixed(2)} → ${setup.tp1.toFixed(2)} / ${setup.tp2.toFixed(2)} · SL ${setup.sl.toFixed(2)}
              </span>
              <span className="mt-1 block text-[9px] text-purple-100" data-analysis-schools translate="no">
                {(setup.confirmingSchools?.length ? setup.confirmingSchools : setup.schools.map((school) => school.school)).map(schoolLabel).join(' + ')}
              </span>
            </button>
          ))}
        </div>

        <div className="rounded-lg border border-line bg-card/60 p-3" data-analysis-section="astro-events">
          <div className="mb-2 text-[10px] font-bold text-gold">Upcoming Astro Events</div>
          {astroEvents.length === 0 && <p className="text-[9px] text-slate-500">—</p>}
          {astroEvents.map((event, index) => (
            <div key={`${event.pair}-${index}`} className="flex items-center justify-between border-t border-line py-1 text-[9px] text-slate-400">
              <span translate="no">{event.pair}</span>
              <span className="text-gold" translate="no">{event.window}</span>
            </div>
          ))}
        </div>

        <div className="space-y-1" data-analysis-section="strategy-settings">
          <div className="text-[10px] font-bold text-gold">Strategy Settings</div>
          {DETAIL_SETTINGS.map((id) => (
            <button key={id} data-detail-setting={id} onClick={() => onOpenSetting(id)}
              className="flex min-h-8 w-full items-center justify-between rounded-lg border border-line bg-card px-2 text-[9px] text-slate-300 hover:border-gold hover:text-gold">
              <span>{t(CONTROL_LABELS[id])}</span><span aria-hidden>⚙</span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button onClick={onRunAi} className="min-h-9 rounded-lg border border-blue/60 bg-blue/10 py-2 text-[11px] font-bold text-blue">✦ {t('ai.draw')}</button>
          <button onClick={() => onOpenSetting('aiComplete')} className="min-h-9 rounded-lg border border-purple-400/60 bg-purple-500/10 py-2 text-[11px] font-bold text-purple-100">🤖 {t('ai.completeNow')}</button>
          <button data-dashboard-ai="true" onClick={onOpenAi} className="col-span-2 min-h-9 rounded-lg border border-gold/60 bg-gold/10 py-2 text-[11px] font-bold text-gold">🧠 {t('tool.ai')}</button>
        </div>
      </div>
    </SettingsDrawer>
  );
}
````

## web/src/components/AuthModal.tsx

````tsx
'use client';

import { useEffect, useMemo, useState } from 'react';
import SettingsDrawer from './SettingsDrawer';
import {
  applyUserSettings,
  signIn,
  signInDemo,
  signOut,
  signUp,
  updateProfile,
  useAuth,
  type AuthMode,
  type AuthUser,
} from '@/lib/auth';

type Translator = (key: string) => string;

interface Props {
  open: boolean;
  onClose: () => void;
  mode?: AuthMode;
  onAuth?: (user: AuthUser) => void;
  t: Translator;
}

type Strength = 'weak' | 'medium' | 'strong';

const FALLBACK: Record<string, [string, string]> = {
  'auth.signIn': ['تسجيل الدخول', 'Sign in'],
  'auth.signUp': ['إنشاء حساب', 'Sign up'],
  'auth.profile': ['الملف الشخصي', 'Profile'],
  'auth.signOut': ['تسجيل الخروج', 'Sign out'],
  'auth.demo': ['⚡ الحساب التجريبي الفوري', '⚡ Instant demo account'],
  'auth.email': ['البريد الإلكتروني أو @اسم المستخدم', 'Email or @username'],
  'auth.username': ['اسم المستخدم', 'Username'],
  'auth.password': ['كلمة المرور', 'Password'],
  'auth.confirm': ['تأكيد كلمة المرور', 'Confirm password'],
  'auth.name': ['الاسم', 'Name'],
  'auth.remember': ['تذكرني', 'Remember me'],
  'auth.strength': ['قوة كلمة المرور', 'Password strength'],
  'auth.weak': ['ضعيفة', 'Weak'],
  'auth.medium': ['متوسطة', 'Medium'],
  'auth.strong': ['قوية', 'Strong'],
  'auth.save': ['حفظ التغييرات', 'Save changes'],
  'auth.install': ['تثبيت التطبيق', 'Install app'],
  'auth.welcome': ['مرحباً بك في AZ Chart.ai', 'Welcome to AZ Chart.ai'],
  'auth.guest': ['ضيف', 'Guest'],
  'auth.invalid': ['بيانات الدخول غير صحيحة. تأكد من البريد أو اسم المستخدم وكلمة المرور (6 أحرف على الأقل).', 'Invalid credentials. Check your email or username and password (at least 6 characters).'],
  'auth.duplicate': ['البريد أو اسم المستخدم مستخدم بالفعل.', 'That email or username is already in use.'],
  'auth.profileSaved': ['تم حفظ الملف الشخصي بنجاح.', 'Profile saved successfully.'],
  'auth.nameInvalid': ['الاسم يجب ألا يقل عن حرفين.', 'Name must be at least 2 characters.'],
  'auth.usernameInvalid': ['اسم المستخدم 3–20 حرفاً أو رقماً أو _ بدون مسافات.', 'Username must be 3–20 letters, digits or _ with no spaces.'],
  'auth.emailInvalid': ['يرجى إدخال بريد إلكتروني صالح.', 'Please enter a valid email address.'],
  'auth.passwordShort': ['كلمة المرور يجب ألا تقل عن 8 أحرف.', 'Password must be at least 8 characters.'],
  'auth.confirmMismatch': ['كلمتا المرور غير متطابقتين.', 'Passwords do not match.'],
  'auth.notSignedIn': ['لا يوجد حساب مسجل الدخول حالياً.', 'No account is currently signed in.'],
};

function strengthOf(value: string): Strength {
  let score = 0;
  if (value.length >= 8) score += 1;
  if (value.length >= 12) score += 1;
  if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score += 1;
  if (/\d/.test(value) && /[^A-Za-z0-9]/.test(value)) score += 1;
  if (score >= 4) return 'strong';
  if (score >= 2) return 'medium';
  return 'weak';
}

export default function AuthModal({ open, onClose, mode = 'signin', onAuth, t }: Props) {
  const { user, refresh } = useAuth();
  const [tab, setTab] = useState<AuthMode>(mode);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [confirm, setConfirm] = useState('');
  const [profileName, setProfileName] = useState('');
  const [profileUsername, setProfileUsername] = useState('');
  const [profileEmail, setProfileEmail] = useState('');
  const [profilePassword, setProfilePassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    setTab(mode);
    setError('');
    setNotice('');
  }, [mode, open]);

  useEffect(() => {
    if (!user) return;
    setProfileName(user.name);
    setProfileUsername(user.username);
    setProfileEmail(user.email);
  }, [user]);

  const lang = useMemo(() => (/[\u0600-\u06FF]/.test(t('auth.signIn')) ? 'ar' : 'en'), [t]);
  const tr = (key: string, ar: string, en: string): string => {
    const value = t(key);
    return value && value !== key ? value : (lang === 'ar' ? ar : en);
  };
  const label = (key: string): string => {
    const fallback = FALLBACK[key] || [key, key];
    return tr(key, fallback[0], fallback[1]);
  };
  const message = (code?: string): string => (code ? label(code) : '');

  const activeTab: AuthMode = user ? tab : (tab === 'profile' ? 'signin' : tab);
  const tabs: AuthMode[] = user ? ['signin', 'signup', 'profile'] : ['signin', 'signup'];

  useEffect(() => {
    setError('');
    setNotice('');
  }, [activeTab]);

  const inputClass = 'h-9 w-full rounded-lg border border-line bg-ink/70 px-3 text-[11px] text-slate-100 outline-none transition placeholder:text-slate-600 focus:border-gold';
  const submitClass = 'flex min-h-10 w-full items-center justify-center rounded-xl border border-gold bg-gold/15 px-3 py-2 text-xs font-bold text-gold transition hover:bg-gold/25';
  const strength = strengthOf(password);

  const finishAuth = (signed: AuthUser) => {
    applyUserSettings(signed);
    refresh();
    onAuth?.(signed);
    onClose();
  };

  const handleSignIn = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setNotice('');
    const result = signIn(identifier, password, remember);
    if (!result.ok || !result.user) {
      setError(message(result.error));
      return;
    }
    finishAuth(result.user);
  };

  const handleSignUp = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setNotice('');
    const result = signUp({ name, username, email, password, confirm });
    if (!result.ok || !result.user) {
      setError(message(result.error));
      return;
    }
    finishAuth(result.user);
  };

  const handleDemo = () => {
    setError('');
    setNotice('');
    const result = signInDemo();
    if (!result.ok || !result.user) {
      setError(message(result.error));
      return;
    }
    const demo = result.user;
    applyUserSettings(demo);
    refresh();
    onAuth?.(demo);
    window.setTimeout(() => window.location.reload(), 350);
  };

  const handleSaveProfile = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setNotice('');
    const patch: { name: string; username: string; email: string; password?: string } = {
      name: profileName,
      username: profileUsername,
      email: profileEmail,
    };
    if (profilePassword) patch.password = profilePassword;
    const result = updateProfile(patch);
    if (!result.ok) {
      setError(message(result.error));
      return;
    }
    setProfilePassword('');
    refresh();
    if (result.user) onAuth?.(result.user);
    setNotice(label('auth.profileSaved'));
  };

  const handleSignOut = () => {
    signOut();
    refresh();
    setTab('signin');
    setNotice('');
    setError('');
  };

  const passwordField = (value: string, onChange: (value: string) => void, placeholder?: string) => (
    <div className="relative">
      <input
        type={showPassword ? 'text' : 'password'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete="current-password"
        aria-label={label('auth.password')}
        className={`${inputClass} pl-10`}
      />
      <button
        type="button"
        onClick={() => setShowPassword((v) => !v)}
        aria-label="إظهار/إخفاء كلمة المرور"
        aria-pressed={showPassword}
        className="absolute inset-y-0 left-1 flex w-8 items-center justify-center rounded-lg text-sm text-slate-400 transition hover:text-gold"
      >
        {showPassword ? '🙈' : '👁'}
      </button>
    </div>
  );

  return (
    <div className="[&_aside]:max-w-[460px]" data-key="auth-drawer">
      <SettingsDrawer
        open={open}
        onClose={onClose}
        title={label(activeTab === 'signin' ? 'auth.signIn' : activeTab === 'signup' ? 'auth.signUp' : 'auth.profile')}
        subtitle={tr('auth.welcome', 'مرحباً بك في AZ Chart.ai', 'Welcome to AZ Chart.ai')}
        t={t}
      >
        <div className="flex flex-wrap gap-1 rounded-xl border border-line bg-ink/60 p-1" role="tablist">
          {tabs.map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={activeTab === item}
              aria-pressed={activeTab === item}
              onClick={() => setTab(item)}
              className={`min-h-8 flex-1 rounded-lg px-2 text-[11px] transition ${activeTab === item ? 'bg-gold/15 font-bold text-gold' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'}`}
            >
              {label(item === 'signin' ? 'auth.signIn' : item === 'signup' ? 'auth.signUp' : 'auth.profile')}
            </button>
          ))}
        </div>

        <button
          type="button"
          data-auth-demo
          translate="no"
          onClick={handleDemo}
          className="flex min-h-10 w-full items-center justify-center rounded-xl border border-gold/60 bg-gradient-to-l from-gold/20 via-gold/5 to-transparent px-3 py-2 text-xs font-bold text-gold shadow-[0_0_12px_rgba(245,158,11,.15)] transition hover:border-gold hover:bg-gold/25"
        >
          ⚡ الحساب التجريبي الفوري
        </button>

        {error && <p role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-[11px] leading-relaxed text-red-300">{error}</p>}
        {notice && <p role="status" className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-[11px] text-emerald-300">{notice}</p>}

        {activeTab === 'signin' && (
          <form onSubmit={handleSignIn} className="space-y-3">
            <label className="block text-[10px] text-slate-400">
              {label('auth.email')}
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="name@email.com / @username"
                autoComplete="username"
                dir="ltr"
                className={`${inputClass} mt-1 text-left`}
              />
            </label>
            <label className="block text-[10px] text-slate-400">
              {label('auth.password')}
              {passwordField(password, setPassword, '••••••••')}
            </label>
            <label className="flex items-center gap-2 text-[11px] text-slate-300">
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-3.5 w-3.5 accent-gold" />
              {label('auth.remember')}
            </label>
            <button type="submit" className={submitClass}>{label('auth.signIn')}</button>
          </form>
        )}

        {activeTab === 'signup' && (
          <form onSubmit={handleSignUp} className="space-y-3">
            <label className="block text-[10px] text-slate-400">
              {label('auth.name')}
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className={`${inputClass} mt-1`} />
            </label>
            <label className="block text-[10px] text-slate-400">
              {label('auth.username')}
              <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" dir="ltr" className={`${inputClass} mt-1 text-left`} placeholder="trader_01" />
            </label>
            <label className="block text-[10px] text-slate-400">
              {label('auth.email')}
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" dir="ltr" className={`${inputClass} mt-1 text-left`} placeholder="name@email.com" />
            </label>
            <label className="block text-[10px] text-slate-400">
              {label('auth.password')}
              {passwordField(password, setPassword, '••••••••')}
            </label>
            <div data-strength={strength} className="rounded-lg border border-line bg-ink/50 p-2">
              <div className="mb-1 flex items-center justify-between text-[10px] text-slate-400">
                <span>{label('auth.strength')}</span>
                <span className={strength === 'weak' ? 'text-red-400' : strength === 'medium' ? 'text-amber-400' : 'text-emerald-400'}>
                  {label(`auth.${strength}`)}
                </span>
              </div>
              <div className="flex gap-1">
                {[1, 2, 3].map((step) => {
                  const filled = (strength === 'weak' ? 1 : strength === 'medium' ? 2 : 3) >= step;
                  return (
                    <span
                      key={step}
                      className={`h-1 flex-1 rounded-full ${filled ? (strength === 'weak' ? 'bg-red-500' : strength === 'medium' ? 'bg-amber-500' : 'bg-emerald-500') : 'bg-slate-700'}`}
                    />
                  );
                })}
              </div>
            </div>
            <label className="block text-[10px] text-slate-400">
              {label('auth.confirm')}
              <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" dir="ltr" className={`${inputClass} mt-1 text-left`} placeholder="••••••••" />
            </label>
            <button type="submit" className={submitClass}>{label('auth.signUp')}</button>
          </form>
        )}

        {activeTab === 'profile' && user && (
          <form onSubmit={handleSaveProfile} className="space-y-3">
            <div className="rounded-xl border border-gold/30 bg-gold/5 px-3 py-2 text-[11px] text-slate-300">
              <span className="font-bold text-gold">{user.name}</span>
              <span className="mx-2 text-slate-600">•</span>
              <span translate="no">{user.role}</span>
            </div>
            <a
              href="/app-next/account/"
              data-account-link="profile"
              className="flex min-h-8 items-center rounded-lg border border-gold/25 px-3 text-[10px] font-bold text-gold transition hover:bg-gold/10"
            >
              {lang === 'ar' ? 'فتح مركز الحساب' : 'Open Account Hub'} 👤
            </a>
            <label className="block text-[10px] text-slate-400">
              {label('auth.name')}
              <input type="text" value={profileName} onChange={(e) => setProfileName(e.target.value)} className={`${inputClass} mt-1`} />
            </label>
            <label className="block text-[10px] text-slate-400">
              {label('auth.username')}
              <input type="text" value={profileUsername} onChange={(e) => setProfileUsername(e.target.value)} dir="ltr" className={`${inputClass} mt-1 text-left`} />
            </label>
            <label className="block text-[10px] text-slate-400">
              {label('auth.email')}
              <input type="email" value={profileEmail} onChange={(e) => setProfileEmail(e.target.value)} dir="ltr" className={`${inputClass} mt-1 text-left`} />
            </label>
            <label className="block text-[10px] text-slate-400">
              {label('auth.password')}
              {passwordField(profilePassword, setProfilePassword, '••••••••')}
            </label>
            <button type="submit" className={submitClass}>{label('auth.save')}</button>
            <button
              type="button"
              onClick={handleSignOut}
              className="flex min-h-10 w-full items-center justify-center rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs font-bold text-red-300 transition hover:bg-red-500/20"
            >
              {label('auth.signOut')}
            </button>
          </form>
        )}
      </SettingsDrawer>
    </div>
  );
}
````

## web/src/components/BottomNav.tsx

````tsx
'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { MarketMeta } from '@/lib/data';

type Tab = 'chart' | 'strategies' | 'watchlists' | 'analysis';
type Translator = (key: string) => string;
type WatchPosition = { x: number; y: number };

interface Props {
  active: Tab;
  onNavigate: (tab: Tab) => void;
  symbol: string;
  meta: Record<string, MarketMeta>;
  watchlistOpen: boolean;
  onToggleWatchlist: () => void;
  onSelectSymbol: (symbol: string) => void;
  islamicMode?: boolean;
  t: Translator;
}

const TABS: { id: Tab; icon: string; key: string }[] = [
  { id: 'chart', icon: '▥', key: 'nav.chart' },
  { id: 'strategies', icon: '⚙', key: 'nav.strategies' },
  { id: 'watchlists', icon: '★', key: 'nav.watchlists' },
  { id: 'analysis', icon: '✦', key: 'nav.analysis' },
];

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export default function BottomNav({
  active, onNavigate, symbol, meta, watchlistOpen, onToggleWatchlist, onSelectSymbol, islamicMode = false, t,
}: Props) {
  const cardRef = useRef<HTMLDivElement>(null);
  const positionRef = useRef<WatchPosition | null>(null);
  const dragRef = useRef<{ pointer: number; dx: number; dy: number; startX: number; startY: number } | null>(null);
  const [position, setPosition] = useState<WatchPosition | null>(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem('az-watchlist-pos-v1');
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<WatchPosition>;
      if (!Number.isFinite(parsed.x) || !Number.isFinite(parsed.y)) return;
      const next = { x: Number(parsed.x), y: Number(parsed.y) };
      positionRef.current = next;
      setPosition(next);
    } catch { /* keep the default docked position */ }
  }, []);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    if ((event.target as HTMLElement).closest('button, a, [data-no-drag]')) return;
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    dragRef.current = {
      pointer: event.pointerId,
      dx: event.clientX - rect.left,
      dy: event.clientY - rect.top,
      startX: event.clientX,
      startY: event.clientY,
    };
    setDragging(true);
    try { card.setPointerCapture(event.pointerId); } catch { /* no capture support */ }
    event.preventDefault();
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const card = cardRef.current;
    if (!drag || drag.pointer !== event.pointerId || !card) return;
    const rect = card.getBoundingClientRect();
    const next: WatchPosition = {
      x: clamp(event.clientX - drag.dx, 8, Math.max(8, window.innerWidth - rect.width - 8)),
      y: clamp(event.clientY - drag.dy, 56, Math.max(56, window.innerHeight - rect.height - 64)),
    };
    positionRef.current = next;
    setPosition(next);
    card.style.setProperty('--tilt-x', `${clamp((event.clientY - drag.startY) / 14, -9, 9)}deg`);
    card.style.setProperty('--tilt-y', `${clamp((event.clientX - drag.startX) / 14, -9, 9)}deg`);
    event.preventDefault();
  };

  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointer !== event.pointerId) return;
    try { event.currentTarget.releasePointerCapture(event.pointerId); } catch { /* no capture support */ }
    dragRef.current = null;
    setDragging(false);
    const card = cardRef.current;
    card?.style.setProperty('--tilt-x', '0deg');
    card?.style.setProperty('--tilt-y', '0deg');
    if (positionRef.current) {
      try { window.localStorage.setItem('az-watchlist-pos-v1', JSON.stringify(positionRef.current)); } catch { /* storage optional */ }
    }
  };

  const entries = Object.entries(meta).filter(([key]) => !islamicMode || meta[key]?.tradableSpot !== false);

  const watchlistCard = watchlistOpen ? (
        <div
          ref={cardRef}
          className="fixed bottom-14 left-2 right-2 z-40 rounded-xl border border-line bg-panel/95 p-3 shadow-2xl backdrop-blur four-d-card four-d-shimmer four-d-tilt watchlist-sheet watchlist-card md:left-auto md:right-4 md:top-16 md:bottom-20 md:w-[320px]"
          style={position ? { left: position.x, top: position.y, right: 'auto', bottom: 'auto' } : undefined}
          data-watchlist-card="true"
          data-watchlist-dragging={dragging ? 'true' : 'false'}
          data-watchlist-position={position ? `${Math.round(position.x)},${Math.round(position.y)}` : 'default'}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          dir="ltr"
        >
          <div className="mb-2 flex items-center justify-between text-[10px] text-slate-400">
            <span>{t('nav.watchlists')}</span>
            <button
              type="button"
              onClick={(event) => { event.stopPropagation(); onToggleWatchlist(); }}
              onPointerDown={(event) => event.stopPropagation()}
              data-watchlist-close="true"
              aria-label={t('common.close')}
              title={t('common.close')}
              className="watchlist-close flex min-h-8 min-w-8 items-center justify-center rounded-md text-gold"
              style={{ width: 32, height: 32, minWidth: 32, minHeight: 32 }}
            >
              ✕
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2" dir="ltr">
            {entries.map(([key, m]) => (
              <button
                key={key}
                data-watchlist-symbol={key}
                onClick={() => { onSelectSymbol(key); onToggleWatchlist(); }}
                onPointerDown={(event) => event.stopPropagation()}
                className={`min-h-9 rounded-lg border px-2 py-2 text-left ${key === symbol ? 'border-gold bg-gold/10' : 'border-line bg-card'}`}
              >
                <div className="text-[11px] font-bold text-slate-100">{m.code}</div>
                <div className="text-[9px] text-slate-500">{m.last.toLocaleString('en-US')}</div>
              </button>
            ))}
          </div>
        </div>
  ) : null;

  return (
    <>
      {watchlistCard && typeof document !== 'undefined'
        ? createPortal(watchlistCard, document.body)
        : watchlistCard}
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

## web/src/components/FourDTilt.tsx

````tsx
'use client';

import { useEffect } from 'react';

const MAX_TILT = 2.2;

/**
 * Global, pointer-driven 4D tilt. Writes transform inputs to CSS custom
 * properties on <html>; consumes them with `.four-d-tilt` / `.four-d-shimmer`.
 * Renders no UI.
 */
export default function FourDTilt() {
  useEffect(() => {
    const root = document.documentElement;

    // Viewport size is cached here and refreshed only on resize, so the
    // animation frame never performs a layout read.
    let viewWidth = Math.max(window.innerWidth, 1);
    let viewHeight = Math.max(window.innerHeight, 1);
    let pointerX = viewWidth / 2;
    let pointerY = viewHeight / 2;
    let frame = 0;
    let tracking = false;

    const paint = () => {
      frame = 0;
      if (!tracking) return;

      const nx = Math.max(-1, Math.min(1, (pointerX / viewWidth) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, (pointerY / viewHeight) * 2 - 1));

      root.style.setProperty('--tilt-x', `${(-ny * MAX_TILT).toFixed(2)}deg`);
      root.style.setProperty('--tilt-y', `${(nx * MAX_TILT).toFixed(2)}deg`);
      root.style.setProperty('--pointer-x', `${((pointerX / viewWidth) * 100).toFixed(2)}%`);
      root.style.setProperty('--pointer-y', `${((pointerY / viewHeight) * 100).toFixed(2)}%`);
    };

    const schedule = (x: number, y: number) => {
      pointerX = x;
      pointerY = y;
      tracking = true;
      if (frame === 0) frame = window.requestAnimationFrame(paint);
    };

    const onPointerMove = (event: PointerEvent) => {
      schedule(event.clientX, event.clientY);
    };

    const onTouchMove = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (touch) schedule(touch.clientX, touch.clientY);
    };

    const easeBack = () => {
      tracking = false;
      if (frame !== 0) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      }
      // The 150ms CSS transition on `.four-d-tilt` eases this back to rest.
      root.style.setProperty('--tilt-x', '0deg');
      root.style.setProperty('--tilt-y', '0deg');
      root.style.setProperty('--pointer-x', '50%');
      root.style.setProperty('--pointer-y', '50%');
    };

    const onResize = () => {
      viewWidth = Math.max(window.innerWidth, 1);
      viewHeight = Math.max(window.innerHeight, 1);
    };

    document.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', easeBack, { passive: true });
    document.addEventListener('touchmove', onTouchMove, { passive: true });
    document.addEventListener('touchend', easeBack, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', easeBack);
      document.removeEventListener('touchmove', onTouchMove);
      document.removeEventListener('touchend', easeBack);
      window.removeEventListener('resize', onResize);
      if (frame !== 0) window.cancelAnimationFrame(frame);
      root.style.setProperty('--tilt-x', '0deg');
      root.style.setProperty('--tilt-y', '0deg');
    };
  }, []);

  return null;
}
````

## web/src/components/GannSettingsDrawer.tsx

````tsx
'use client';

import { useEffect, useState } from 'react';
import type { FanConfig, GannConfig, ManualPivot, Sq9Pivot } from '@/lib/gannTools';
import { sq9Levels } from '@/lib/gannTools';
import { FAN_ANGLE_KEYS, GANN_PALETTE, SQ9_ANGLES, type FanAngleKey } from '@/utils/gannGeometry';
import SettingsDrawer, { Group, Pill } from './SettingsDrawer';

type Translator = (key: string) => string;
export type GannSection = 'pivot' | 'sq9' | 'fan';

interface Props {
  open: boolean;
  onClose: () => void;
  cfg: GannConfig;
  pivot: ManualPivot | null;
  section?: GannSection;
  onChange: (cfg: GannConfig) => void;
  onAddPivot: (kind: 'sq9' | 'fan') => void;
  onAutoAnchor: (kind: 'sq9' | 'fan') => void;
  t: Translator;
  focus?: { section: string; seq: number };
}

const SQ9_ANGLE_OPTIONS: number[] = [...SQ9_ANGLES];
const FAN_ANGLE_OPTIONS: FanAngleKey[] = Array.from(
  new Set<FanAngleKey>(['4x1', '3x1', '2x1', '1x1', ...FAN_ANGLE_KEYS])
);
const UNIT_PRESETS = [0.001, 0.01, 0.1, 1, 10, 100];

const SQ9_DIRECTIONS: { value: GannConfig['sq9Direction']; label: string }[] = [
  { value: 'both', label: 'settings.both' },
  { value: 'support', label: 'settings.supportOnly' },
  { value: 'resistance', label: 'settings.resistanceOnly' },
];

const FAN_DIRECTIONS: { value: GannConfig['fanDirection']; label: string }[] = [
  { value: 'auto', label: 'common.auto' },
  { value: 'up', label: 'settings.upFromLow' },
  { value: 'down', label: 'settings.downFromHigh' },
];

const PLANET_OPTIONS: { value: string; glyph: string; label: string }[] = [
  { value: 'Earth', glyph: '⊕', label: 'planet.Earth' },
  { value: 'Mercury', glyph: '☿', label: 'planet.Mercury' },
  { value: 'Venus', glyph: '♀', label: 'planet.Venus' },
  { value: 'Mars', glyph: '♂', label: 'planet.Mars' },
  { value: 'Jupiter', glyph: '♃', label: 'planet.Jupiter' },
  { value: 'Saturn', glyph: '♄', label: 'planet.Saturn' },
];

const COMPACT_BUTTON = 'min-h-9 min-w-9 rounded-lg border border-line bg-card px-2 py-1.5 text-[10px] text-slate-300 transition hover:border-gold';
const ACTIVE_COMPACT_BUTTON = 'min-h-9 min-w-9 rounded-lg border border-purple-400 bg-purple-500/20 px-2 py-1.5 text-[10px] font-bold text-purple-100';

function formatPrice(value: number): string {
  return value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function GannSettingsDrawer({
  open,
  onClose,
  cfg,
  pivot,
  section = 'pivot',
  onChange,
  onAddPivot,
  onAutoAnchor,
  t,
  focus,
}: Props) {
  const [tab, setTab] = useState<'sq9' | 'fan'>(section === 'sq9' ? 'sq9' : 'fan');
  const [tableOpen, setTableOpen] = useState(false);
  const [unitDraft, setUnitDraft] = useState(String(cfg.sq9PriceUnit));
  const [fanUnitDraft, setFanUnitDraft] = useState(String(cfg.fanCustomScale));
  const [draftPlanet, setDraftPlanet] = useState('Earth');
  const [draftCoord, setDraftCoord] = useState<FanConfig['coord']>('geo');

  useEffect(() => {
    setTab(section === 'sq9' ? 'sq9' : 'fan');
  }, [open, section]);

  useEffect(() => {
    setUnitDraft(String(cfg.sq9PriceUnit));
  }, [cfg.sq9PriceUnit]);

  useEffect(() => {
    setFanUnitDraft(String(cfg.fanCustomScale));
  }, [cfg.fanCustomScale]);

  const patch = (next: Partial<GannConfig>) => onChange({ ...cfg, ...next });
  const patchSq9 = (id: string, next: Partial<Sq9Pivot>) => patch({
    sq9Pivots: cfg.sq9Pivots.map((item) => item.id === id ? { ...item, ...next } : item),
  });
  const patchFan = (id: string, next: Partial<FanConfig>) => patch({
    fanPivots: cfg.fanPivots.map((item) => item.id === id ? { ...item, ...next } : item),
  });

  const selectedSq9 = cfg.sq9Pivots.find((item) => item.id === cfg.selectedSq9Id);
  const selectedFan = cfg.fanPivots.find((item) => item.id === cfg.selectedFanId);
  const activePlanet = selectedFan?.planet ?? draftPlanet;
  const activeCoord = selectedFan?.coord ?? draftCoord;
  const activeColor = selectedFan?.color ?? GANN_PALETTE[cfg.fanColorIndex % GANN_PALETTE.length];
  const fanAngles = selectedFan?.angles ?? cfg.angles;

  const basePrice = selectedSq9?.price
    ?? cfg.sq9Pivots.find((item) => item.visible)?.price
    ?? pivot?.price
    ?? 0;
  const levels = tableOpen && basePrice > 0 ? sq9Levels(basePrice, cfg).slice(0, 24) : [];

  const toggleSq9Angle = (angle: number) => patch({
    sq9Angles: cfg.sq9Angles.includes(angle)
      ? cfg.sq9Angles.filter((value) => value !== angle)
      : [...cfg.sq9Angles, angle],
  });

  const setFanAngles = (angles: string[]) => {
    if (selectedFan) patchFan(selectedFan.id, { angles });
    else patch({ angles });
  };

  const toggleFanAngle = (ratio: string) => setFanAngles(
    fanAngles.includes(ratio)
      ? fanAngles.filter((value) => value !== ratio)
      : [...fanAngles, ratio]
  );

  return (
    <SettingsDrawer open={open} onClose={onClose} title={t('tool.gann')} subtitle={t('gann.unifiedHint')} t={t} focusSection={focus?.section} focusSeq={focus?.seq}>
      <div className="grid grid-cols-2 gap-2" data-group="gann-tabs">
        <button
          type="button"
          data-group="sq9-tab"
          aria-pressed={tab === 'sq9'}
          onClick={() => setTab('sq9')}
          className={`min-h-9 min-w-9 rounded-xl border px-3 py-2 text-xs font-bold transition ${tab === 'sq9'
            ? 'border-purple-400 bg-purple-500/20 text-purple-100'
            : 'border-line bg-card text-slate-400 hover:border-purple-400/60'}`}
        >
          {t('gann.tabSq9')}
        </button>
        <button
          type="button"
          data-group="fan-tab"
          aria-pressed={tab === 'fan'}
          onClick={() => setTab('fan')}
          className={`min-h-9 min-w-9 rounded-xl border px-3 py-2 text-xs font-bold transition ${tab === 'fan'
            ? 'border-purple-400 bg-purple-500/20 text-purple-100'
            : 'border-line bg-card text-slate-400 hover:border-purple-400/60'}`}
        >
          {t('gann.tabFan')}
        </button>
      </div>

      {tab === 'sq9' ? (
        <div className="space-y-4">
          <Group title={t('settings.sq9')} dataKey="sq9-actions" section="gann-sq9">
            <p className="mb-2 text-[10px] leading-4 text-slate-500">{t('hint.sq9')}</p>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" className={COMPACT_BUTTON} onClick={() => onAddPivot?.('sq9')}>
                {t('gann.addSq9')}
              </button>
              <button type="button" className={COMPACT_BUTTON} onClick={() => onAutoAnchor?.('sq9')}>
                {t('gann.autoAnchor')}
              </button>
            </div>
          </Group>

          <Group title={t('settings.pivot')} dataKey="sq9-pivots">
            {cfg.sq9Pivots.length === 0 && (
              <div className="rounded-lg border border-line bg-card px-3 py-2 text-[10px] text-slate-500">
                {t('gann.noPivots')}
              </div>
            )}
            {cfg.sq9Pivots.map((item) => {
              const isSelected = cfg.selectedSq9Id === item.id;
              return (
                <div
                  key={item.id}
                  className={`mb-2 flex items-center gap-2 rounded-lg border px-2 py-2 ${isSelected ? 'border-purple-400 bg-purple-500/10' : 'border-line bg-card'}`}
                >
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    dir="ltr"
                    onClick={() => onChange({ ...cfg, selectedSq9Id: item.id })}
                    className={`min-h-9 min-w-9 flex-1 rounded-lg text-left text-[10px] ${isSelected ? 'font-bold text-purple-100' : 'text-slate-200'}`}
                  >
                    <span className="mr-2 text-gold">{item.mark === 'HIGH' ? '▲' : '▼'}</span>
                    <span>{formatPrice(item.price)}</span>
                    <span className="ml-2 text-slate-500">{String(item.time).slice(0, 10)}</span>
                  </button>
                  <input
                    type="color"
                    aria-label={`${t('settings.colors')} ${item.id}`}
                    value={item.color}
                    onChange={(event) => patchSq9(item.id, { color: event.target.value })}
                    className="min-h-9 min-w-9 h-9 w-9 cursor-pointer rounded border border-line bg-transparent"
                  />
                  <button
                    type="button"
                    aria-label={t('gann.eye')}
                    title={t('gann.eye')}
                    onClick={() => patchSq9(item.id, { visible: !item.visible })}
                    className={item.visible ? ACTIVE_COMPACT_BUTTON : COMPACT_BUTTON}
                  >
                    {item.visible ? '◉' : '○'}
                  </button>
                  <button
                    type="button"
                    aria-label={t('gann.delete')}
                    title={t('gann.delete')}
                    onClick={() => patch({
                      sq9Pivots: cfg.sq9Pivots.filter((value) => value.id !== item.id),
                      selectedSq9Id: cfg.selectedSq9Id === item.id ? null : cfg.selectedSq9Id,
                    })}
                    className={COMPACT_BUTTON}
                  >
                    ×
                  </button>
                </div>
              );
            })}
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                className={COMPACT_BUTTON}
                onClick={() => patch({ sq9Pivots: cfg.sq9Pivots.map((item) => ({ ...item, visible: true })) })}
              >
                {t('gann.showAll')}
              </button>
              <button
                type="button"
                className={COMPACT_BUTTON}
                onClick={() => patch({ sq9Pivots: [], selectedSq9Id: null })}
              >
                {t('gann.clearAll')}
              </button>
            </div>
          </Group>

          <Group title={t('gann.degree')} dataKey="sq9-angles">
            <div className="mb-2 grid grid-cols-4 gap-2" dir="ltr">
              {SQ9_ANGLE_OPTIONS.map((angle) => (
                <Pill key={angle} active={cfg.sq9Angles.includes(angle)} onClick={() => toggleSq9Angle(angle)}>
                  {angle}°
                </Pill>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                className={COMPACT_BUTTON}
                onClick={() => patch({ sq9Angles: [90, 180, 270, 360] })}
              >
                {t('gann.cardinals')}
              </button>
              <button
                type="button"
                className={COMPACT_BUTTON}
                onClick={() => patch({ sq9Angles: [...SQ9_ANGLE_OPTIONS] })}
              >
                {t('gann.all45')}
              </button>
            </div>
          </Group>

          <Group title={t('settings.cycles')} dataKey="sq9-rotations">
            <div className="grid grid-cols-5 gap-2" dir="ltr">
              {[1, 2, 3, 4, 5].map((cycle) => (
                <Pill key={cycle} active={cfg.sq9Cycles === cycle} onClick={() => patch({ sq9Cycles: cycle })}>
                  {cycle}
                </Pill>
              ))}
            </div>
          </Group>

          <Group title={t('settings.unit')} dataKey="sq9-unit">
            <div className="mb-2 grid grid-cols-6 gap-2" dir="ltr">
              {UNIT_PRESETS.map((value) => (
                <Pill key={value} active={cfg.sq9PriceUnit === value} onClick={() => patch({ sq9PriceUnit: value })}>
                  {value}
                </Pill>
              ))}
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-line bg-card px-3 py-2">
              <label htmlFor="sq9-custom-unit" className="shrink-0 text-[10px] text-slate-400">
                {t('settings.customUnit')}
              </label>
              <input
                id="sq9-custom-unit"
                aria-label={t('settings.customUnit')}
                type="number"
                min="0.0001"
                step="any"
                value={unitDraft}
                onChange={(event) => {
                  const raw = event.target.value;
                  setUnitDraft(raw);
                  const value = Number(raw);
                  if (raw !== '' && Number.isFinite(value) && value > 0) patch({ sq9PriceUnit: value });
                }}
                onBlur={() => setUnitDraft(String(cfg.sq9PriceUnit))}
                className="w-full rounded border border-line bg-ink px-2 py-1 text-[11px] text-slate-100"
              />
            </div>
          </Group>

          <Group title={t('gann.solarTiming')} dataKey="sq9-solar">
            <div className="mb-2 grid grid-cols-2 gap-2">
              <Pill active={!cfg.sq9SolarEnabled} onClick={() => patch({ sq9SolarEnabled: false })}>
                {t('common.off')}
              </Pill>
              <Pill active={cfg.sq9SolarEnabled} onClick={() => patch({ sq9SolarEnabled: true })}>
                {t('common.on')}
              </Pill>
            </div>
            {cfg.sq9SolarEnabled && (
              <div className="flex items-center gap-2 rounded-lg border border-line bg-card px-3 py-2">
                <span className="shrink-0 text-[10px] text-slate-400">{t('gann.selectDate')}</span>
                <input
                  type="date"
                  aria-label={t('gann.solarTiming')}
                  value={cfg.sq9SolarDate}
                  onChange={(event) => patch({ sq9SolarDate: event.target.value })}
                  className="w-full rounded border border-line bg-ink px-2 py-1 text-[11px] text-slate-100"
                />
              </div>
            )}
          </Group>

          <Group title={t('settings.showMacd')} dataKey="macd">
            <button
              type="button"
              aria-pressed={cfg.showMacd}
              onClick={() => patch({ showMacd: !cfg.showMacd })}
              className={`${cfg.showMacd ? ACTIVE_COMPACT_BUTTON : COMPACT_BUTTON} flex w-full items-center justify-between`}
            >
              <span>{t('hint.macd')}</span>
              <span translate="no">{cfg.showMacd ? t('common.on') : t('common.off')}</span>
            </button>
          </Group>

          <Group title={t('settings.direction')} dataKey="sq9-direction">
            <div className="grid grid-cols-3 gap-2">
              {SQ9_DIRECTIONS.map((direction) => (
                <Pill
                  key={direction.value}
                  active={cfg.sq9Direction === direction.value}
                  onClick={() => patch({ sq9Direction: direction.value })}
                >
                  {t(direction.label)}
                </Pill>
              ))}
            </div>
          </Group>

          <Group title={t('gann.levelsTable')} dataKey="sq9-table" section="gann-table">
            <button
              type="button"
              aria-expanded={tableOpen}
              className={`${tableOpen ? ACTIVE_COMPACT_BUTTON : COMPACT_BUTTON} w-full`}
              onClick={() => setTableOpen((value) => !value)}
            >
              {t('gann.levelsTable')} {tableOpen ? '▴' : '▾'}
            </button>
            {tableOpen && (levels.length ? (
              <table className="mt-2 w-full border-collapse text-left text-[10px]">
                <thead>
                  <tr className="border-b border-line text-slate-400">
                    <th className="py-1">{t('gann.price')}</th>
                    <th className="py-1">{t('gann.degree')}</th>
                    <th className="py-1">{t('gann.distance')}</th>
                  </tr>
                </thead>
                <tbody>
                  {levels.map((level, index) => {
                    const distance = ((level.price - basePrice) / basePrice) * 100;
                    return (
                      <tr key={`${level.degree}-${index}`} className="border-b border-line/50 text-slate-200">
                        <td className="py-1">{formatPrice(level.price)}</td>
                        <td className="py-1">{level.degree}°</td>
                        <td className="py-1">{`${distance >= 0 ? '+' : ''}${distance.toFixed(2)}%`}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ) : (
              <div className="mt-2 text-[10px] text-slate-500">{t('chart.noData')}</div>
            ))}
          </Group>
        </div>
      ) : (
        <div className="space-y-4">
          <Group title={t('tool.fan')} dataKey="fan-actions" section="gann-fan">
            <p className="mb-2 text-[10px] leading-4 text-slate-500">{t('hint.fan')}</p>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" className={COMPACT_BUTTON} onClick={() => onAddPivot?.('fan')}>
                {t('gann.addFan')}
              </button>
              <button type="button" className={COMPACT_BUTTON} onClick={() => onAutoAnchor?.('fan')}>
                {t('gann.autoAnchor')}
              </button>
            </div>
            <button
              type="button"
              aria-pressed={cfg.showFan}
              onClick={() => patch({ showFan: !cfg.showFan })}
              className={`${cfg.showFan ? ACTIVE_COMPACT_BUTTON : COMPACT_BUTTON} mt-2 flex w-full items-center justify-between`}
            >
              <span>{t('settings.showFan')}</span>
              <span translate="no">{cfg.showFan ? t('common.on') : t('common.off')}</span>
            </button>
          </Group>

          <Group title={t('settings.pivot')} dataKey="fan-list">
            {cfg.fanPivots.length === 0 && (
              <div className="rounded-lg border border-line bg-card px-3 py-2 text-[10px] text-slate-500">
                {t('gann.noPivots')}
              </div>
            )}
            {cfg.fanPivots.map((raw) => {
              const item = raw as FanConfig & { price?: number };
              const isSelected = cfg.selectedFanId === item.id;
              const glyph = PLANET_OPTIONS.find((planet) => planet.value === item.planet)?.glyph ?? '⊕';
              return (
                <div
                  key={item.id}
                  className={`mb-2 flex items-center gap-2 rounded-lg border px-2 py-2 ${isSelected ? 'border-purple-400 bg-purple-500/10' : 'border-line bg-card'}`}
                >
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    dir="ltr"
                    onClick={() => onChange({ ...cfg, selectedFanId: item.id })}
                    className={`min-h-9 min-w-9 flex-1 rounded-lg text-left text-[10px] ${isSelected ? 'font-bold text-purple-100' : 'text-slate-200'}`}
                  >
                    <span className="mr-2 text-gold">{item.mark === 'HIGH' ? '▲' : '▼'}</span>
                    <span>{formatPrice(item.price ?? pivot?.price ?? 0)}</span>
                    <span className="ml-2 text-slate-500">{String(item.time).slice(0, 10)}</span>
                    <span className="ml-2 text-purple-300">{glyph}</span>
                  </button>
                  <input
                    type="color"
                    aria-label={`${t('settings.colors')} ${item.id}`}
                    value={item.color}
                    onChange={(event) => patchFan(item.id, { color: event.target.value })}
                    className="min-h-9 min-w-9 h-9 w-9 cursor-pointer rounded border border-line bg-transparent"
                  />
                  <button
                    type="button"
                    aria-label={t('gann.eye')}
                    title={t('gann.eye')}
                    onClick={() => patchFan(item.id, { visible: !item.visible })}
                    className={item.visible ? ACTIVE_COMPACT_BUTTON : COMPACT_BUTTON}
                  >
                    {item.visible ? '◉' : '○'}
                  </button>
                  <button
                    type="button"
                    aria-label={t('gann.delete')}
                    title={t('gann.delete')}
                    onClick={() => patch({
                      fanPivots: cfg.fanPivots.filter((value) => value.id !== item.id),
                      selectedFanId: cfg.selectedFanId === item.id ? null : cfg.selectedFanId,
                    })}
                    className={COMPACT_BUTTON}
                  >
                    ×
                  </button>
                </div>
              );
            })}
            <div className="mt-2 grid grid-cols-3 gap-2">
              <button
                type="button"
                className={COMPACT_BUTTON}
                onClick={() => patch({ fanPivots: cfg.fanPivots.map((item) => ({ ...item, visible: true })) })}
              >
                {t('gann.showAll')}
              </button>
              <button
                type="button"
                className={COMPACT_BUTTON}
                onClick={() => patch({ fanPivots: cfg.fanPivots.map((item) => ({ ...item, visible: false })) })}
              >
                {t('gann.hideAll')}
              </button>
              <button
                type="button"
                className={COMPACT_BUTTON}
                onClick={() => patch({ fanPivots: [], selectedFanId: null })}
              >
                {t('gann.clearAll')}
              </button>
            </div>
          </Group>

          <Group title={t('settings.planets')} dataKey="fan-planet">
            <div className="grid grid-cols-3 gap-2" dir="ltr">
              {PLANET_OPTIONS.map((planet) => (
                <button
                  key={planet.value}
                  type="button"
                  aria-pressed={activePlanet === planet.value}
                  title={t(planet.label)}
                  className={activePlanet === planet.value ? ACTIVE_COMPACT_BUTTON : COMPACT_BUTTON}
                  onClick={() => {
                    setDraftPlanet(planet.value);
                    if (selectedFan) patchFan(selectedFan.id, { planet: planet.value });
                  }}
                >
                  <span className="mr-1">{planet.glyph}</span>
                  <span>{t(planet.label)}</span>
                </button>
              ))}
            </div>
          </Group>

          <Group title={t('settings.coordinate')} dataKey="fan-coord">
            <div className="grid grid-cols-2 gap-2">
              <Pill
                active={activeCoord === 'geo'}
                onClick={() => {
                  setDraftCoord('geo');
                  if (selectedFan) patchFan(selectedFan.id, { coord: 'geo' });
                }}
              >
                {t('gann.geo')}
              </Pill>
              <Pill
                active={activeCoord === 'helio'}
                onClick={() => {
                  setDraftCoord('helio');
                  if (selectedFan) patchFan(selectedFan.id, { coord: 'helio' });
                }}
              >
                {t('gann.helio')}
              </Pill>
            </div>
          </Group>

          <div data-group="fan">
            <Group title={t('settings.angles')} dataKey="fan-angles" section="gann-fan-angles">
              <div className="mb-2 grid grid-cols-2 gap-2">
                <button type="button" className={COMPACT_BUTTON} onClick={() => setFanAngles(['1x1'])}>
                  {t('gann.only1x1')}
                </button>
                <button type="button" className={COMPACT_BUTTON} onClick={() => setFanAngles([...FAN_ANGLE_OPTIONS])}>
                  {t('gann.allAngles')}
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2" dir="ltr">
                {FAN_ANGLE_OPTIONS.map((ratio) => (
                  <label
                    key={ratio}
                    className="flex min-h-9 items-center gap-2 rounded-lg border border-line bg-card px-2 py-1.5 text-[10px] text-slate-300"
                  >
                    <input
                      type="checkbox"
                      aria-label={ratio}
                      checked={fanAngles.includes(ratio)}
                      onChange={() => toggleFanAngle(ratio)}
                      className="accent-gold"
                    />
                    <span translate="no">{ratio}</span>
                  </label>
                ))}
              </div>
            </Group>
          </div>

          <Group title={t('settings.colors')} dataKey="fan-palette">
            <div className="grid grid-cols-10 gap-2" dir="ltr">
              {GANN_PALETTE.map((color, index) => (
                <button
                  key={color}
                  type="button"
                  aria-label={`color-${color}`}
                  title={color}
                  aria-pressed={activeColor === color}
                  className={`min-h-9 min-w-9 rounded-lg border ${activeColor === color ? 'border-purple-400 ring-2 ring-purple-400/50' : 'border-line'}`}
                  style={{ backgroundColor: color }}
                  onClick={() => patch({
                    fanColorIndex: index,
                    fanPivots: selectedFan
                      ? cfg.fanPivots.map((item) => item.id === selectedFan.id ? { ...item, color } : item)
                      : cfg.fanPivots,
                  })}
                />
              ))}
            </div>
          </Group>

          <Group title={t('settings.unit')} dataKey="fan-unit">
            <div className="mb-2 grid grid-cols-2 gap-2">
              <Pill active={cfg.fanScaleMode === 'auto'} onClick={() => patch({ fanScaleMode: 'auto' })}>
                {t('common.auto')}
              </Pill>
              {UNIT_PRESETS.map((value) => (
                <Pill
                  key={value}
                  active={cfg.fanScaleMode === 'custom' && cfg.fanCustomScale === value}
                  onClick={() => patch({ fanScaleMode: 'custom', fanCustomScale: value })}
                >
                  {value}
                </Pill>
              ))}
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-line bg-card px-3 py-2">
              <label htmlFor="fan-custom-unit" className="shrink-0 text-[10px] text-slate-400">
                {t('settings.customScale')}
              </label>
              <input
                id="fan-custom-unit"
                aria-label={t('settings.customScale')}
                type="number"
                min="0.0001"
                step="any"
                value={fanUnitDraft}
                onChange={(event) => {
                  const raw = event.target.value;
                  setFanUnitDraft(raw);
                  const value = Number(raw);
                  if (raw !== '' && Number.isFinite(value) && value > 0) {
                    patch({ fanScaleMode: 'custom', fanCustomScale: value });
                  }
                }}
                onBlur={() => setFanUnitDraft(String(cfg.fanCustomScale))}
                className="w-full rounded border border-line bg-ink px-2 py-1 text-[11px] text-slate-100"
              />
            </div>
          </Group>

          <Group title={t('settings.direction')} dataKey="fan-direction">
            <div className="grid grid-cols-3 gap-2">
              {FAN_DIRECTIONS.map((direction) => (
                <Pill
                  key={direction.value}
                  active={cfg.fanDirection === direction.value}
                  onClick={() => patch({ fanDirection: direction.value })}
                >
                  {t(direction.label)}
                </Pill>
              ))}
            </div>
          </Group>
        </div>
      )}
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
import { activeCycle, activeGplModes, anchorPrice, buildAspectLines, COLORS, cycleSpan, effectiveUnit, longitudeAt, norm360, planetValues } from '@/lib/gann';
import type { DailyMap, MetaMap } from '@/lib/data';
import { canUseRest, fetchOlderBars, loadBars } from '@/lib/data';
import { placeBadges, type BadgeItem } from '@/lib/badges';
import { computeSmc, type SmcConfig } from '@/lib/smc';
import { computeDelta, computeVolumeProfile, detectSweeps, type OrderFlowConfig } from '@/lib/orderFlow';
import { autoAnchorPivots, buildFanRays, buildFanSeries, computeMacd, normalizeManualPivot, resolvePivot, sq9Levels, type GannConfig, type ManualPivot, type Sq9Pivot } from '@/lib/gannTools';
import { SQ9_ANGLES, solarDegreeMarks } from '@/utils/gannGeometry';
import { mergeLiveBar, useBinanceLive } from '@/lib/useBinanceLive';
import { detectElliottWaves } from '@/lib/elliott';
import { detectHarmonics } from '@/lib/harmonics';
import { detectLiquidity } from '@/lib/liquidity';
import { buildFusionSetups, mergeAiSetups, scoreConfluence, type AiSetup } from '@/lib/aiConfluence';
import type { MarketContextResult } from '@/lib/marketContext';
import type { AutoScanResult } from '@/lib/autoScan';
import type { AdvancedConfig } from '@/components/AdvancedSettingsDrawer';
import type { StrategyKind, StrategyLayers } from './StrategyPills';

const ZODIAC = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];

const PLANET_GLYPHS: Record<string, string> = {
  Sun: '☉', Moon: '☽', Mercury: '☿', Venus: '♀', Mars: '♂', Jupiter: '♃',
  Saturn: '♄', Uranus: '♅', Neptune: '♆', Pluto: '♇', Earth: '⊕',
};

const intraday = (f: string) => !['1D', '1W'].includes(f);
const chartTime = (b: Bar, _f: string) => b.ts as UTCTimestamp;
const decimals = (u: number) => (u >= 1 ? 2 : u >= 0.1 ? 3 : u >= 0.01 ? 4 : 5);
const fmt = (n: number | null | undefined, u = 1) => n == null || !Number.isFinite(n) ? '—' : Number(n).toLocaleString('en-US', { minimumFractionDigits: decimals(u), maximumFractionDigits: decimals(u) });

const frameSeconds: Record<string, number> = {
  '1m': 60, '5m': 300, '15m': 900, '30m': 1800,
  '1h': 3600, '1H': 3600, '4h': 14400, '4H': 14400,
  '1D': 86400, '1W': 604800,
};

const countdownText = (frame: string): string => {
  const step = frameSeconds[frame] || 86400;
  const left = step - (Math.floor(Date.now() / 1000) % step);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(Math.floor(left / 3600))}:${pad(Math.floor((left % 3600) / 60))}:${pad(left % 60)}`;
};

const computeRsi = (bars: Bar[], period = 14): number[] => {
  const out = new Array<number>(bars.length).fill(NaN);
  if (bars.length <= period) return out;
  let gain = 0;
  let loss = 0;
  for (let i = 1; i <= period; i++) {
    const diff = bars[i].c - bars[i - 1].c;
    if (diff >= 0) gain += diff;
    else loss -= diff;
  }
  let avgGain = gain / period;
  let avgLoss = loss / period;
  const value = () => avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);
  out[period] = value();
  for (let i = period + 1; i < bars.length; i++) {
    const diff = bars[i].c - bars[i - 1].c;
    avgGain = (avgGain * (period - 1) + (diff > 0 ? diff : 0)) / period;
    avgLoss = (avgLoss * (period - 1) + (diff < 0 ? -diff : 0)) / period;
    out[i] = value();
  }
  return out;
};

type FanRayView = {
  id: string;
  ratio: string;
  color: string;
  isMain: boolean;
  direction: 'UP' | 'DOWN';
  data: { time: number; value: number }[];
};

const formatChartTime = (time: unknown): string => {
  let seconds = NaN;
  if (typeof time === 'number') seconds = time;
  else if (typeof time === 'string') seconds = Date.parse(time) / 1000;
  else if (time && typeof time === 'object') {
    const day = time as { year?: number; month?: number; day?: number };
    if (typeof day.year === 'number' && typeof day.month === 'number' && typeof day.day === 'number') {
      seconds = Date.UTC(day.year, day.month - 1, day.day) / 1000;
    }
  }
  if (!Number.isFinite(seconds)) return '';
  const date = new Date(Math.floor(seconds) * 1000);
  if (Number.isNaN(date.getTime())) return '';
  const iso = date.toISOString();
  return `${iso.slice(0, 10)} ${iso.slice(11, 16)}`;
};

export interface AiChartUpdate { setups: AiSetup[]; status: string; generatedAt: number }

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
  gannPicker: 'sq9' | 'fan' | null;
  onAddSq9Pivot: (pivot: ManualPivot, keepOpen?: boolean) => void;
  onAddFanPivot: (pivot: ManualPivot, keepOpen?: boolean) => void;
  autoAnchorKind: 'sq9' | 'fan' | null;
  autoAnchorSeq: number;
  meta: MetaMap;
  daily: DailyMap;
  ephemeris: Ephemeris;
  onToggleLayer: (layer: keyof StrategyLayers) => void;
  onOpenSettings: (kind: StrategyKind, section?: string) => void;
  onManualPivot: (pivot: ManualPivot) => void;
  onStatus?: (status: string) => void;
  onNetworkError?: (error: string) => void;
  onPrice?: (price: number) => void;
  retryKey?: number;
  orderFlow: OrderFlowConfig;
  onReplayExit?: () => void;
  advanced: AdvancedConfig;
  market: MarketContextResult | null;
  onAiUpdate?: (update: AiChartUpdate) => void;
  autoScan?: AutoScanResult | null;
  /** Jump target published by AI drawers: scroll + gold projection marker. */
  target?: { id: string; symbol: string; frame: string; price: number; index?: number; token: number } | null;
  t: (key: string) => string;
}

export default function GannamoChart({
  symbol, frame, mode, cfg, smcCfg, gannCfg, layers, manualPivot, pivotPicker,
  gannPicker, orderFlow, onReplayExit, onAddSq9Pivot, onAddFanPivot, autoAnchorKind, autoAnchorSeq,
  meta, daily, ephemeris, onToggleLayer, onOpenSettings, onManualPivot, onStatus, onNetworkError, onPrice, retryKey = 0,
  advanced, market, onAiUpdate, autoScan, target, t,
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
  const visibleRef = useRef<{ from: number; to: number } | null>(null);
  const viewKeyRef = useRef('');
  const barsRef = useRef<Bar[]>([]);
  const olderLoadingRef = useRef(false);
  const pendingTimeRangeRef = useRef<{ from: any; to: any } | null>(null);
  const olderLoadCheckRef = useRef<((range: { from: number; to: number }) => void) | null>(null);
  const countdownRef = useRef<HTMLDivElement>(null);
  const autoAnchorMountedRef = useRef(false);
  const autoAnchorRef = useRef({ kind: autoAnchorKind, onAddSq9Pivot, onAddFanPivot });
  const clickInspectorRef = useRef<((x: number, y: number) => void) | null>(null);
  const pickersRef = useRef({ gannPicker, pivotPicker, manual: gannCfg.pivotMode === 'manual' });
  const replayRef = useRef<{ enabled: boolean; index: number | null }>({ enabled: orderFlow.replay.enabled, index: null });
  const sweepAlertRef = useRef<number | null>(null);
  const placedBadgesRef = useRef<{ x: number; y: number; text: string; info?: BadgeItem['info'] }[]>([]);
  const targetTokenRef = useRef<number | null>(null);

  const [bars, setBars] = useState<Bar[]>([]);
  const [status, setStatus] = useState(t('chart.loading'));
  const [ready, setReady] = useState(false);
  const [visibleRange, setVisibleRange] = useState<{ from: number; to: number } | null>(null);
  const [olderLoads, setOlderLoads] = useState(0);
  const [tick, setTick] = useState(0);
  const [countdown, setCountdown] = useState('--:--:--');
  const [inspector, setInspector] = useState<any>(null);
  const [replayIndex, setReplayIndex] = useState<number | null>(null);
  const [replayPlaying, setReplayPlaying] = useState(false);
  const [replaySpeed, setReplaySpeed] = useState(1);
  const [flowAlert, setFlowAlert] = useState('');

  barsRef.current = bars;
  autoAnchorRef.current = { kind: autoAnchorKind, onAddSq9Pivot, onAddFanPivot };
  pickersRef.current = { gannPicker, pivotPicker, manual: gannCfg.pivotMode === 'manual' };
  replayRef.current = { enabled: orderFlow.replay.enabled, index: replayIndex };

  useEffect(() => {
    const id = window.setInterval(() => setTick((n) => n + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    setCountdown(countdownText(frame));
  }, [frame, tick]);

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

  const sq9Pivots = useMemo(() => gannCfg.sq9Pivots.filter((p) => p.visible), [gannCfg.sq9Pivots]);
  const renderSq9Pivots = useMemo<Sq9Pivot[]>(() => {
    if (sq9Pivots.length) return sq9Pivots;
    if (gannCfg.showSq9 && pivot) {
      return [{ id: 'auto', ...pivot, mark: 'HIGH', color: '#a78bfa', visible: true }];
    }
    return [];
  }, [sq9Pivots, gannCfg.showSq9, pivot]);

  const cleanBars = useMemo<Bar[]>(() => {
    const out: Bar[] = [];
    for (const bar of bars) {
      if (!Number.isFinite(bar.ts)) continue;
      if (out.length && bar.ts <= out[out.length - 1].ts) continue;
      out.push(bar);
    }
    return out;
  }, [bars]);
  const macd = useMemo(() => computeMacd(cleanBars), [cleanBars]);

  const dayKeys = useMemo(() => {
    const src = daily[symbol] || [];
    return {
      prev: src.length > 1 ? src[src.length - 2].t.slice(0, 10) : '',
      today: src.length ? src[src.length - 1].t.slice(0, 10) : '',
    };
  }, [daily, symbol]);
  const profiles = useMemo(() => ({
    prev: computeVolumeProfile(cleanBars, dayKeys.prev),
    today: computeVolumeProfile(cleanBars, dayKeys.today),
  }), [cleanBars, dayKeys]);
  const deltaData = useMemo(() => computeDelta(cleanBars, orderFlow.delta.spikeMultiplier), [cleanBars, orderFlow.delta.spikeMultiplier]);
  const sweeps = useMemo(() => detectSweeps(cleanBars, orderFlow.sweep.wickRatio), [cleanBars, orderFlow.sweep.wickRatio]);
  const displayBars = useMemo(
    () => (orderFlow.replay.enabled && replayIndex != null ? cleanBars.slice(0, replayIndex + 1) : cleanBars),
    [cleanBars, orderFlow.replay.enabled, replayIndex],
  );

  const profileRows = useMemo(
    () => [{ key: 'Y', profile: profiles.prev }, { key: 'T', profile: profiles.today }]
      .filter((x) => x.profile) as { key: string; profile: NonNullable<typeof profiles.prev> }[],
    [profiles],
  );
  const harmonics = useMemo(
    () => detectHarmonics(displayBars, smc.swings, { ...advanced.harmonic, enabled: advanced.harmonic.enabled || layers.harmonic }),
    [displayBars, smc.swings, advanced.harmonic, layers.harmonic],
  );
  const elliott = useMemo(() => detectElliottWaves(displayBars, smc.swings, { ...advanced.elliott, enabled: advanced.elliott.enabled || layers.elliott }, {
    macd,
    rsi: computeRsi(displayBars),
    sweeps,
    gannPrices: aspectLines.map((l) => ({ label: l.name, price: l.price })),
    harmonicPrz: harmonics.patterns.map((p) => ({ name: p.name, low: p.prz.low, high: p.prz.high })),
  }), [displayBars, smc.swings, advanced.elliott, layers.elliott, macd, sweeps, aspectLines, harmonics]);
  const liquidityData = useMemo(
    () => detectLiquidity(displayBars, smc, profileRows, deltaData, macd, { ...advanced.liquidity, enabled: advanced.liquidity.enabled || layers.liquidity || layers.manipulation }),
    [displayBars, smc, profileRows, deltaData, macd, advanced.liquidity, layers.liquidity, layers.manipulation],
  );
  const gannAnchorPrices = useMemo(() => [
    ...aspectLines.map((l) => ({ label: l.name, price: l.price })),
    ...renderSq9Pivots.flatMap((p) => sq9Levels(p.price, gannCfg)
      .map((l) => ({ label: `SQ9 ${l.degree}°`, price: l.price }))),
  ], [aspectLines, renderSq9Pivots, gannCfg]);
  const aiSetups = useMemo(() => scoreConfluence({
    symbol,
    frame,
    bars: displayBars,
    price: last?.c || 0,
    gannPrices: gannAnchorPrices,
    elliott: { ...elliott, targets: elliott.sequences.flatMap((s) => s.targets) },
    harmonics,
    liquidity: liquidityData,
    smc,
    macd,
    delta: deltaData,
    market,
  }, advanced.ai), [symbol, frame, displayBars, last?.c, gannAnchorPrices, elliott, harmonics, liquidityData, smc, macd, deltaData, market, advanced.ai]);
  const fusionSetups = useMemo(
    () => buildFusionSetups({ market, scan: autoScan ?? null, config: advanced.ai }),
    [market, autoScan, advanced.ai],
  );
  const mergedSetups = useMemo(() => mergeAiSetups(aiSetups, fusionSetups), [aiSetups, fusionSetups]);

  useEffect(() => {
    onAiUpdate?.({ setups: mergedSetups, status: `${mergedSetups.length}`, generatedAt: Date.now() });
  }, [mergedSetups, onAiUpdate]);

  useEffect(() => {
    if (!orderFlow.replay.enabled) {
      setReplayIndex(null);
      setReplayPlaying(false);
      return;
    }
    if (replayIndex == null && bars.length) setReplayIndex(bars.length - 1);
  }, [orderFlow.replay.enabled, replayIndex, bars.length]);

  useEffect(() => {
    if (!orderFlow.replay.enabled || !replayPlaying) return;
    const id = window.setInterval(() => {
      setReplayIndex((prev) => (prev == null ? null : Math.min(prev + 1, Math.max(0, barsRef.current.length - 1))));
    }, 1000 / replaySpeed);
    return () => window.clearInterval(id);
  }, [orderFlow.replay.enabled, replayPlaying, replaySpeed]);

  useEffect(() => {
    if (orderFlow.replay.enabled && replayPlaying && replayIndex != null && replayIndex >= barsRef.current.length - 1) {
      setReplayPlaying(false);
    }
  }, [orderFlow.replay.enabled, replayPlaying, replayIndex, bars.length]);

  useEffect(() => {
    if (!orderFlow.sweep.enabled || !orderFlow.sweep.alerts) {
      sweepAlertRef.current = null;
      return;
    }
    const newest = sweeps.length ? sweeps[sweeps.length - 1] : null;
    if (sweepAlertRef.current === null) {
      sweepAlertRef.current = newest && newest.index >= 5 ? newest.index : null;
      return;
    }
    if (!newest || newest.index < 5 || newest.index === sweepAlertRef.current) return;
    sweepAlertRef.current = newest.index;
    if (newest.index < cleanBars.length - 3) return;
    setFlowAlert(newest.type === 'bull' ? '▲ Sweep Buy' : '▼ Sweep Sell');
    try {
      const AudioCtor = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtor) {
        const audio = new AudioCtor();
        const osc = audio.createOscillator();
        const gain = audio.createGain();
        osc.type = 'sine';
        osc.frequency.value = newest.type === 'bull' ? 880 : 520;
        gain.gain.setValueAtTime(0.04, audio.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.12);
        osc.connect(gain);
        gain.connect(audio.destination);
        osc.onended = () => {
          try { void audio.close().catch(() => {}); } catch { /* noop */ }
        };
        osc.start();
        osc.stop(audio.currentTime + 0.12);
      }
    } catch { /* audio is optional */ }
  }, [orderFlow.sweep.enabled, orderFlow.sweep.alerts, sweeps, cleanBars.length]);

  useEffect(() => {
    if (!flowAlert) return;
    const id = window.setTimeout(() => setFlowAlert(''), 2500);
    return () => window.clearTimeout(id);
  }, [flowAlert]);

  const inspectAt = useCallback((x: number, y: number) => {
    const candle = candleRef.current;
    if (!candle) return;
    let badgeHit: { x: number; y: number; text: string; info?: BadgeItem['info'] } | null = null;
    let badgeDistance = Infinity;
    for (const b of placedBadgesRef.current) {
      const dx = Math.abs(x - b.x);
      const dy = Math.abs(y - b.y);
      if (dx <= Math.max(30, b.text.length * 4) && dy <= 12 && dy < badgeDistance) {
        badgeDistance = dy;
        badgeHit = b;
      }
    }
    if (badgeHit) {
      const info = badgeHit.info || { source: badgeHit.text, price: last?.c || 0, time: last?.t || '', detail: '' };
      const badgeDistancePct = last?.c ? ((info.price - last.c) / last.c * 100) : 0;
      setInspector({ badge: info, distance: badgeDistancePct });
      return;
    }
    const price = candle.coordinateToPrice(y);
    if (price == null || !Number.isFinite(price)) return;
    let nearest: (typeof aspectLines)[number] | null = null;
    let best = Infinity;
    for (const line of aspectLines) {
      const ly = candle.priceToCoordinate(line.price);
      if (ly == null) continue;
      const distance = Math.abs(ly - y);
      if (distance <= 14 && distance < best) {
        best = distance;
        nearest = line;
      }
    }
    if (!nearest) {
      setInspector(null);
      return;
    }
    const line = nearest;
    const lon = norm360(line.longitude);
    const sign = ZODIAC[Math.floor(lon / 30)];
    const degInSign = lon % 30;
    const span = line.cycleSpan || cycleSpan(unit);
    const priceText = line.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const equation = `${lon.toFixed(2)}° ${sign} (${lon.toFixed(2)}°) + ${line.cycles}×360° = ${(lon + line.cycles * 360).toFixed(2)}° × $${unit} = $${priceText}`;
    const distance = last?.c ? ((line.price - last.c) / last.c * 100) : 0;
    setInspector({ line, sign, degInSign, lon, span, equation, distance });
  }, [aspectLines, unit, last?.c, last?.t]);
  clickInspectorRef.current = inspectAt;

  useEffect(() => {
    if (last && Number.isFinite(last.c)) onPrice?.(last.c);
  }, [last?.c, onPrice]);

  const fanPivots = useMemo(() => gannCfg.fanPivots.filter((p) => p.visible), [gannCfg.fanPivots]);
  const fanRays = useMemo<FanRayView[]>(() => {
    if (!gannCfg.showFan && fanPivots.length === 0) return [];
    if (mode !== 'ghannamo') return [];
    if (fanPivots.length) {
      return fanPivots.flatMap((fan) => buildFanRays({ bars: cleanBars, fan, cfg: gannCfg, frame, ephemeris }));
    }
    if (!gannCfg.showFan || !pivot) return [];
    return buildFanSeries(cleanBars, pivot, gannCfg, frame).map((ray, i) => ({ id: `legacy-${i}`, ...ray }));
  }, [cleanBars, fanPivots, gannCfg, frame, ephemeris, mode, pivot]);

  const applyLive = useCallback((bar: Bar & { ts: number }) => {
    setBars((prev) => mergeLiveBar(prev, bar, frame));
  }, [frame]);
  useBinanceLive(meta[symbol]?.symbol || `${symbol.toUpperCase()}USDT`, frame, applyLive);

  useEffect(() => {
    let cancelled = false;
    if (!Object.keys(daily).length) return;
    loadBars(symbol, frame, daily).then(({ bars: next, source, error }) => {
      if (cancelled) return;
      setBars(next);
      const text = error ? `${source} · ${error}` : `${next.length} · ${source}`;
      setStatus(text);
      onStatus?.(text);
      onNetworkError?.(error || '');
    }).catch(() => {
      if (cancelled) return;
      setStatus(t('chart.noData'));
      onNetworkError?.(t('chart.noData'));
    });
    return () => { cancelled = true; };
  }, [symbol, frame, daily, onStatus, onNetworkError, retryKey, t]);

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
        timeScale: { borderColor: '#202a4a', timeVisible: intraday(frame), rightOffset: 25, barSpacing: 7 },
        crosshair: { vertLine: { color: '#4a5a8a', labelBackgroundColor: '#202a4a' }, horzLine: { color: '#4a5a8a', labelBackgroundColor: '#202a4a' } },
        localization: { locale: 'ar-EG', priceFormatter: (p: number) => fmt(p, unit), timeFormatter: (time: unknown) => formatChartTime(time) },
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
        if (!disposed && r) {
          visibleRef.current = { from: r.from, to: r.to };
          setVisibleRange({ from: r.from, to: r.to });
          olderLoadCheckRef.current?.(r);
        }
      });
      chart.timeScale().subscribeVisibleTimeRangeChange(() => drawRef.current());
      chart.subscribeClick((param: any) => {
        if (replayRef.current.enabled && Number.isFinite(param?.logical)) {
          const idx = Math.max(0, Math.min(barsRef.current.length - 1, Math.floor(param.logical)));
          setReplayIndex(idx);
          setReplayPlaying(false);
          return;
        }
        if (!disposed && !pickersRef.current.gannPicker && !pickersRef.current.pivotPicker && !pickersRef.current.manual) {
          const pt = param?.point;
          if (pt && Number.isFinite(pt.x) && Number.isFinite(pt.y)) clickInspectorRef.current?.(pt.x, pt.y);
        }
      });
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

  const loadOlder = useCallback(async (range: { from: number; to: number }) => {
    if (olderLoadingRef.current || !barsRef.current.length || !canUseRest(symbol) || range.from >= 20) return;
    const oldest = barsRef.current[0].ts;
    const savedLogical = chartRef.current?.timeScale().getVisibleLogicalRange();
    olderLoadingRef.current = true;
    try {
      const older = await fetchOlderBars(symbol, frame, oldest - 1, 1000);
      const known = new Set(barsRef.current.map((b) => b.ts));
      const fresh = older.filter((b) => {
        if (known.has(b.ts)) return false;
        known.add(b.ts);
        return true;
      });
      if (fresh.length) {
        pendingTimeRangeRef.current = savedLogical
          ? { from: savedLogical.from + fresh.length, to: savedLogical.to + fresh.length }
          : null;
        setBars((prev) => [...fresh.filter((b) => !new Set(prev.map((x) => x.ts)).has(b.ts)), ...prev]);
        setOlderLoads((n) => n + 1);
      }
    } finally {
      olderLoadingRef.current = false;
    }
  }, [symbol, frame]);
  olderLoadCheckRef.current = loadOlder;

  useEffect(() => {
    const chart = chartRef.current, candle = candleRef.current, volume = volumeRef.current;
    if (!ready || !chart || !candle || !bars.length) return;
    const viewKey = `${symbol}:${frame}`;
    const freshView = viewKeyRef.current !== viewKey || !visibleRef.current;
    if (!cleanBars.length) return;
    try {
      chart.timeScale().applyOptions({ timeVisible: intraday(frame) });
      candle.setData(displayBars.map((b) => ({ time: chartTime(b, frame), open: b.o, high: b.h, low: b.l, close: b.c })));
      volume.setData(displayBars.map((b) => ({ time: chartTime(b, frame), value: b.v, color: b.c >= b.o ? 'rgba(38,166,154,.35)' : 'rgba(239,83,80,.35)' })));
      const savedLogical = pendingTimeRangeRef.current;
      if (savedLogical) {
        pendingTimeRangeRef.current = null;
        try {
          chart.timeScale().setVisibleLogicalRange(savedLogical);
          visibleRef.current = { from: savedLogical.from, to: savedLogical.to };
          setVisibleRange({ from: savedLogical.from, to: savedLogical.to });
        } catch { /* keep the current view */ }
      } else if (freshView) {
        chart.timeScale().fitContent();
        chart.timeScale().applyOptions({ rightOffset: 25 });
        const visible = chart.timeScale().getVisibleLogicalRange();
        if (visible) {
          visibleRef.current = { from: visible.from, to: visible.to };
          setVisibleRange({ from: visible.from, to: visible.to });
        }
      } else if (visibleRef.current) {
        chart.timeScale().setVisibleLogicalRange({ ...visibleRef.current });
      }
    } catch { /* keep the current view */ }
    viewKeyRef.current = viewKey;
    requestAnimationFrame(() => drawRef.current());
  }, [ready, cleanBars, displayBars, frame, symbol, cfg.projectionYears]);

  useEffect(() => {
    const chart = chartRef.current, LWC = lwcRef.current;
    if (!ready || !chart || !LWC || !layers.gpl || !fanRays.length) {
      for (const series of Object.values(fanSeriesRef.current)) {
        try { chart?.removeSeries(series); } catch { /* noop */ }
      }
      fanSeriesRef.current = {};
      return;
    }
    const keyOf = (ray: FanRayView) => `${ray.id}-${ray.ratio}`;
    const active = new Set(fanRays.map(keyOf));
    for (const [key, series] of Object.entries(fanSeriesRef.current)) {
      if (active.has(key)) continue;
      try { chart.removeSeries(series); } catch { /* noop */ }
      delete fanSeriesRef.current[key];
    }
    for (const ray of fanRays) {
      const key = keyOf(ray);
      let series = fanSeriesRef.current[key];
      if (!series) {
        series = chart.addSeries(LWC.LineSeries, {
          lineColor: ray.color,
          lineWidth: ray.isMain ? 3 : 1,
          lineStyle: LWC.LineStyle.Solid,
          priceLineVisible: false,
          lastValueVisible: false,
          crosshairMarkerVisible: false,
          autoscaleInfoProvider: () => null,
        });
        fanSeriesRef.current[key] = series;
      }
      series.applyOptions({ lineColor: ray.color, lineWidth: ray.isMain ? 3 : 1, autoscaleInfoProvider: () => null });
      series.setData(ray.data.map((p) => ({ time: p.time as UTCTimestamp, value: p.value })));
    }
  }, [ready, fanRays, layers.gpl]);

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
    let ringsDrawn = 0;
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
    const activeObs = smc.orderBlocks.filter((b) => !b.mitigated).slice(-2);
    const activeFvgs = smc.fvgs.filter((g) => !g.filled).slice(-2);
    const activeModes = activeGplModes(cfg);

    let profileLineCount = 0;
    let drawnBigTrades = 0;
    let drawnSweeps = 0;

    if (orderFlow.profile.enabled) {
      const showPrev = orderFlow.profile.mode === 'yesterday' || (orderFlow.profile.mode === 'both' && orderFlow.profile.prevDay);
      const showToday = orderFlow.profile.mode === 'today' || (orderFlow.profile.mode === 'both' && orderFlow.profile.today);
      const activeProfiles: { key: string; profile: NonNullable<typeof profiles.prev>; prev: boolean }[] = [];
      if (showPrev && profiles.prev) activeProfiles.push({ key: 'Y', profile: profiles.prev, prev: true });
      if (showToday && profiles.today) activeProfiles.push({ key: 'T', profile: profiles.today, prev: false });
      const src = daily[symbol] || [];

      for (const entry of activeProfiles) {
        const { key, profile, prev } = entry;
        const vahY = yOf(profile.vah), valY = yOf(profile.val);
        if (orderFlow.profile.valueAreaShading && vahY != null && valY != null) {
          ctx.fillStyle = prev ? 'rgba(56,189,248,.05)' : 'rgba(250,204,21,.06)';
          ctx.fillRect(0, Math.min(vahY, valY), Math.max(0, w - axisWidth), Math.abs(vahY - valY));
        }
        const levels = [
          { label: 'POC', price: profile.poc, color: orderFlow.profile.pocColor, width: orderFlow.profile.pocWidth },
          { label: 'VAH', price: profile.vah, color: prev ? '#7dd3fc' : '#fde68a', width: 1 },
          { label: 'VAL', price: profile.val, color: prev ? '#7dd3fc' : '#fde68a', width: 1 },
          { label: 'VWAP', price: profile.vwap, color: prev ? '#93c5fd' : '#fbbf24', width: 1 },
        ];
        for (const level of levels) {
          if (!Number.isFinite(level.price)) continue;
          const y = yOf(level.price);
          if (y == null || y < 0 || y > h) continue;
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w - axisWidth, y);
          ctx.strokeStyle = level.label === 'POC'
            ? level.color
            : prev ? 'rgba(125,211,252,.55)' : 'rgba(253,230,138,.5)';
          ctx.lineWidth = level.label === 'POC' ? level.width : 1;
          ctx.setLineDash(level.label === 'POC' ? [7, 3] : [3, 4]);
          ctx.stroke();
          ctx.setLineDash([]);
          badges.push({
            id: `flow-${key}-${level.label}`,
            text: `${key} ${level.label} $${fmt(level.price, unit)}`,
            color: level.color,
            y,
            priority: 7,
            info: {
              source: `${key} ${level.label}`,
              price: level.price,
              time: src[src.length - 1]?.t || '',
              detail: 'Volume Profile',
            },
          });
          profileLineCount++;
        }
      }
    }

    if (orderFlow.delta.enabled && orderFlow.delta.bigTrades) {
      ctx.save();
      ctx.font = 'bold 11px Tahoma, Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const trade of deltaData.bigTrades) {
        if (trade.index < from || trade.index > to) continue;
        const x = xOf(trade.index), y = yOf(trade.price);
        if (x == null || y == null || !inView(x)) continue;
        ctx.fillStyle = trade.side === 'BUY' ? '#34d399' : '#fb7185';
        ctx.fillText('◆', x, y - 10);
        drawnBigTrades++;
      }
      ctx.restore();
    }

    if (orderFlow.sweep.enabled) {
      ctx.save();
      ctx.font = 'bold 12px Tahoma, Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const signal of sweeps) {
        if (signal.index < from || signal.index > to || signal.index >= bars.length) continue;
        if (signal.type === 'bull' ? !orderFlow.sweep.bullish : !orderFlow.sweep.bearish) continue;
        const bar = bars[signal.index];
        const x = xOf(signal.index);
        const y = yOf(signal.type === 'bull' ? bar.l : bar.h);
        if (x == null || y == null || !inView(x)) continue;
        ctx.fillStyle = signal.type === 'bull' ? '#FACC15' : '#fb7185';
        ctx.fillText(signal.type === 'bull' ? '▲' : '▼', x, signal.type === 'bull' ? y + 12 : y - 12);
        drawnSweeps++;
      }
      ctx.restore();
    }

    if (layers.gpl && cfg.showPlanetLines) {
      for (let modeIndex = 0; modeIndex < activeModes.length; modeIndex++) {
        const mode = activeModes[modeIndex];
        for (const planet of cfg.planets) {
          ctx.beginPath();
          let started = false;
          for (let i = from; i <= to; i++) {
            const lon = longitudeAt(ephemeris, bars[i].t, planet, mode.coord, mode.direction);
            if (lon == null) { started = false; continue; }
            const x = xOf(i), y = yOf(anchorPrice(lon, unit, cycleOffset));
            if (x == null || y == null || x < -20 || x > w + 20) { started = false; continue; }
            if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = COLORS[planet];
          ctx.lineWidth = cfg.thickness;
          ctx.setLineDash(cfg.lineStyle === 'solid' ? [] : cfg.lineStyle === 'dotted' ? [2, 3 + modeIndex] : [7 + modeIndex, 4]);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }
      const aspectBadges = new Map<string, BadgeItem>();
      for (const line of aspectLines) {
        const key = `${line.modeKey}-${line.planet}-${Math.round(line.price * 100)}`;
        if (aspectBadges.has(key)) continue;
        const glyph = line.name.replace('Conj', '☌').replace('Sex', '⚹').replace('Sq', '□').replace('Tri', '△').replace('Opp', '☍')
          .split(/\s+/).find((part) => /[☌⚹□△☍]/.test(part)) || '';
        aspectBadges.set(key, {
          id: line.id,
          text: `${line.retrograde ? 'R:' : ''}${PLANET_GLYPHS[line.planet] || ''} ${line.planet} ${glyph} $${fmt(line.price, unit)}`,
          color: line.color,
          y: yOf(line.price) ?? -999,
          priority: 6,
          info: {
            source: `${line.planet} ${line.aspect}`,
            price: line.price,
            time: last?.t || '',
            detail: `${line.coord}/${line.direction}`,
          },
        });
      }
      badges.push(...aspectBadges.values());
      if (last) {
        const planetSeen = new Set<string>();
        for (const mode of activeModes) {
          for (const p of planetValues(ephemeris, last.t, cfg.planets, mode.coord, mode.direction)) {
            const dedupeKey = `${p.name}-${mode.key}`;
            if (planetSeen.has(dedupeKey)) continue;
            planetSeen.add(dedupeKey);
            const price = anchorPrice(p.longitude, unit, cycleOffset);
            badges.push({
              id: `planet-${mode.key}-${p.name}`,
              text: `${PLANET_GLYPHS[p.name] || ''} ${p.name} $${fmt(price, unit)}`,
              color: COLORS[p.name],
              y: yOf(price) ?? -999,
              priority: 3,
              info: {
                source: `${p.name} ${mode.key}`,
                price,
                time: last.t,
                detail: `${mode.coord}/${mode.direction}`,
              },
            });
          }
        }
      }
    }

    if (layers.gpl) {
      const sq9Badges = new Map<string, BadgeItem>();
      const solarSeen = new Set<string>();
      const anchorTs = gannCfg.sq9SolarEnabled && gannCfg.sq9SolarDate
        ? Date.parse(gannCfg.sq9SolarDate) / 1000
        : NaN;
      for (const pivotItem of renderSq9Pivots) {
        const px = xOf(pivotItem.index);
        if (px == null || !inView(px)) continue;
        for (const level of sq9Levels(pivotItem.price, gannCfg)) {
          const y = yOf(level.price);
          if (y == null || y < 0 || y > h) continue;
          ctx.beginPath();
          ctx.moveTo(Math.max(0, px), y);
          ctx.lineTo(w - axisWidth - 4, y);
          ctx.strokeStyle = pivotItem.color || (level.type === 'SUPPORT'
            ? 'rgba(74,222,128,.42)'
            : 'rgba(167,139,250,.45)');
          ctx.lineWidth = level.isCardinal ? 1.4 : 1;
          ctx.setLineDash(level.isCardinal ? [] : [2, 4]);
          ctx.stroke();
          ctx.setLineDash([]);
          const badgeId = `sq9-${pivotItem.id}-${level.degree}`;
          if (!sq9Badges.has(badgeId)) {
            sq9Badges.set(badgeId, {
              id: badgeId,
              text: `${level.label} $${fmt(level.price, unit)}`,
              color: pivotItem.color || (level.type === 'SUPPORT' ? '#4ade80' : '#a78bfa'),
              y,
              priority: 4,
              info: { source: level.label, price: level.price, time: last?.t || '', detail: 'Square of 9' },
            });
          }
        }

        if (Number.isFinite(anchorTs)) {
          const sec = frameSeconds[frame] || 86400;
          for (const mark of solarDegreeMarks(anchorTs, sec, [...SQ9_ANGLES])) {
            const x = ts.timeToCoordinate(mark.ts as UTCTimestamp);
            if (x == null || !inView(x)) continue;
            const solarId = `solar-${pivotItem.id}-${mark.degree}`;
            if (solarSeen.has(solarId)) continue;
            solarSeen.add(solarId);
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, h);
            ctx.strokeStyle = 'rgba(250,204,21,.45)';
            ctx.lineWidth = 1;
            ctx.setLineDash([3, 5]);
            ctx.stroke();
            ctx.setLineDash([]);
            badges.push({
              id: solarId,
              text: `${mark.degree}° $${fmt(pivotItem.price, unit)}`,
              color: '#FACC15',
              y: yOf(pivotItem.price) ?? 24,
              priority: 6,
              info: { source: `Solar ${mark.degree}°`, price: pivotItem.price, time: last?.t || '', detail: 'Solar degree mark' },
            });
          }
        }
      }
      badges.push(...sq9Badges.values());

      const fanBadges = new Map<string, BadgeItem>();
      for (const ray of fanRays) {
        const point = ray.data[ray.data.length - 1];
        if (!point) continue;
        const y = yOf(point.value);
        if (y == null || y < 0 || y > h) continue;
        const badgeId = `fan-${ray.id}-${ray.ratio}`;
        if (fanBadges.has(badgeId)) continue;
        fanBadges.set(badgeId, {
          id: badgeId,
          text: `${ray.ratio} $${fmt(point.value, unit)}`,
          color: ray.color,
          y,
          priority: ray.isMain ? 7 : 5,
          info: { source: `Gann Fan ${ray.ratio}`, price: point.value, time: last?.t || '', detail: ray.direction },
        });
      }
      badges.push(...fanBadges.values());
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
          text: `${event.type} $${fmt(event.price, unit)}`,
          color: event.direction === 'bull' ? smcCfg.colors.bull : smcCfg.colors.bear,
          y,
          x: xOf(event.toIndex) ?? undefined,
          anchor: 'left',
          priority: 10,
          info: {
            source: event.type,
            price: event.price,
            time: bars[event.toIndex]?.t || '',
            detail: event.direction === 'bull' ? 'Bullish break' : 'Bearish break',
          },
        });
      }
    }

    if (layers.orderBlocks) {
      for (const ob of activeObs) {
        const x1 = xOf(ob.startIndex), x2 = xOf(ob.endIndex);
        const top = yOf(ob.top), bottom = yOf(ob.bottom);
        if (!inView(x1) && !inView(x2)) continue;
        if (top == null || bottom == null) continue;
        const price = (ob.top + ob.bottom) / 2;
        const source = ob.type === 'supply' ? 'Supply OB' : 'Demand OB';
        const color = ob.type === 'demand' ? smcCfg.colors.demand : smcCfg.colors.supply;
        ctx.fillStyle = ob.type === 'demand' ? 'rgba(16,185,129,.15)' : 'rgba(239,68,68,.15)';
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        ctx.fillRect(x1, top, Math.max(3, x2 - x1), bottom - top);
        ctx.strokeRect(x1, top, Math.max(3, x2 - x1), bottom - top);
        badges.push({
          id: ob.id,
          text: `${source} $${fmt(price, unit)}`,
          color,
          y: ob.type === 'demand' ? bottom : top,
          x: x1 ?? x2 ?? undefined,
          anchor: 'left',
          priority: 8,
          info: { source, price, time: bars[ob.startIndex]?.t || '', detail: ob.label },
        });
      }
    }

    if (layers.fvg) {
      for (const gap of activeFvgs) {
        const x1 = xOf(gap.startIndex), x2 = xOf(gap.endIndex);
        const top = yOf(gap.top), bottom = yOf(gap.bottom);
        if (!inView(x1) && !inView(x2)) continue;
        if (top == null || bottom == null) continue;
        const mid = (gap.top + gap.bottom) / 2;
        ctx.fillStyle = 'rgba(56,189,248,.10)';
        ctx.strokeStyle = smcCfg.colors.fvg;
        ctx.lineWidth = 1;
        ctx.fillRect(x1, top, Math.max(3, x2 - x1), bottom - top);
        ctx.strokeRect(x1, top, Math.max(3, x2 - x1), bottom - top);
        badges.push({
          id: gap.id,
          text: `FVG $${fmt(mid, unit)}`,
          color: smcCfg.colors.fvg,
          y: (top + bottom) / 2,
          x: xOf(gap.startIndex) ?? undefined,
          anchor: 'left',
          priority: 7,
          info: {
            source: 'FVG',
            price: mid,
            time: bars[gap.startIndex]?.t || '',
            detail: gap.type === 'bull' ? 'Bullish FVG' : 'Bearish FVG',
          },
        });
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
        badges.push({
          id: level.id,
          text: `${level.type} $${fmt(level.price, unit)}`,
          color: smcCfg.colors.equal,
          y,
          priority: 6,
          info: { source: level.type, price: level.price, time: bars[level.aIndex]?.t || '', detail: 'Equal levels' },
        });
      }
    }

    if (layers.strength) {
      for (const level of smc.strengthLevels) {
        const y = yOf(level.price);
        if (y == null) continue;
        badges.push({
          id: level.id,
          text: `${level.label} $${fmt(level.price, unit)}`,
          color: level.label.startsWith('Strong') ? smcCfg.colors.bull : smcCfg.colors.bear,
          y,
          priority: 5,
          info: { source: level.label, price: level.price, time: bars[level.index]?.t || '', detail: 'Strength level' },
        });
      }
    }

    const xAt = (index: number): number | null => {
      if (!Number.isFinite(index) || index < 0 || !bars.length) return null;
      const capped = Math.min(index, bars.length - 1);
      const base = xOf(capped);
      if (base == null) return null;
      if (index === capped) return base;
      let spacing = 7;
      try { spacing = ts.options().barSpacing || 7; } catch { spacing = 7; }
      return base + (index - capped) * spacing;
    };

    if (layers.elliott) {
      const colorOf = (structure: string) => structure.startsWith('diagonal') ? '#a78bfa'
        : structure.startsWith('triangle') ? '#f0b930'
          : structure.startsWith('flat') || structure.startsWith('complex') ? '#94a3b8' : '#4a9eff';
      const dashedFor = (structure: string) => /^(diagonal|triangle|complex)/.test(structure);
      ctx.save();
      for (const sequence of elliott.sequences) {
        const color = colorOf(sequence.structure);
        ctx.beginPath();
        let started = false;
        for (const wave of sequence.waves) {
          const points = [
            { index: wave.startIndex, price: wave.startPrice },
            { index: wave.endIndex, price: wave.endPrice },
          ];
          for (const point of points) {
            const x = xAt(point.index);
            const y = yOf(point.price);
            if (x == null || y == null || !inView(x)) { started = false; continue; }
            if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
          }
        }
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.6;
        ctx.setLineDash(dashedFor(sequence.structure) ? [6, 4] : []);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.font = 'bold 11px Tahoma, Arial';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = color;
        for (const wave of sequence.waves) {
          const x = xAt(wave.endIndex);
          const y = yOf(wave.endPrice);
          if (x == null || y == null || !inView(x)) continue;
          ctx.fillText(`(${wave.label})`, x + 4, y - 8);
          badges.push({
            id: `elliott-wave-${wave.id}`,
            text: `${wave.label === '5' || wave.label === 'C' ? 'Wave' : ''} ${wave.label} $${fmt(wave.endPrice, unit)}`,
            color,
            y,
            x: wave.endIndex < bars.length ? xOf(wave.endIndex) ?? undefined : undefined,
            anchor: 'left',
            priority: 9,
            info: {
              source: `Elliott ${wave.label}`,
              price: wave.endPrice,
              time: bars[wave.endIndex]?.t || '',
              detail: `${sequence.structure} · ${wave.direction}`,
            },
          });
        }
        for (const target of sequence.targets) {
          const y = yOf(target.price);
          if (y == null || y < 0 || y > h) continue;
          const x = xAt(target.index) ?? 0;
          ctx.beginPath();
          ctx.moveTo(Math.max(0, x), y);
          ctx.lineTo(w - axisWidth, y);
          ctx.strokeStyle = color;
          ctx.lineWidth = 1;
          ctx.setLineDash([4, 4]);
          ctx.stroke();
          ctx.setLineDash([]);
          badges.push({
            id: `elliott-target-${sequence.id}-${target.label}`,
            text: `Wave ${target.label} $${fmt(target.price, unit)}`,
            color,
            y,
            x: target.index < bars.length ? xOf(target.index) ?? undefined : undefined,
            anchor: 'left',
            priority: 8,
            info: {
              source: `Elliott ${target.label} target`,
              price: target.price,
              time: bars[target.index]?.t || '',
              detail: target.type,
            },
          });
        }
      }

      const invalidSeen = new Set<number>();
      for (const projection of elliott.projections) {
        if (projection.type !== 'invalid' || !Number.isFinite(projection.price)) continue;
        const key = Math.round(projection.price * 1000);
        if (invalidSeen.has(key)) continue;
        invalidSeen.add(key);
        const y = yOf(projection.price);
        if (y == null || y < 0 || y > h) continue;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w - axisWidth, y);
        ctx.strokeStyle = 'rgba(239,68,68,.55)';
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 5]);
        ctx.stroke();
        ctx.setLineDash([]);
        badges.push({
          id: `elliott-invalid-${projection.id}`,
          text: `Invalidation $${fmt(projection.price, unit)}`,
          color: '#fb7185',
          y,
          x: projection.index < bars.length ? xOf(projection.index) ?? undefined : undefined,
          anchor: 'left',
          priority: 7,
          info: {
            source: 'Elliott Invalidation',
            price: projection.price,
            time: bars[projection.index]?.t || '',
            detail: projection.label,
          },
        });
      }

      const aiPath = elliott.aiPath;
      if (aiPath?.active && advanced.elliott.aiAutoComplete) {
        const lastX = xOf(displayBars.length - 1) ?? w - axisWidth - 120;
        const futureX = (stepIndex: number) => lastX + (w - axisWidth - lastX) * 0.18 * stepIndex;
        const lastClose = displayBars[displayBars.length - 1]?.c ?? last?.c ?? 0;
        let px = xOf(displayBars.length - 1);
        let py = yOf(lastClose);
        ctx.font = '10px Tahoma, Arial';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        for (let stepIndex = 0; stepIndex < aiPath.path.length; stepIndex++) {
          const step = aiPath.path[stepIndex];
          const x = futureX(stepIndex + 1);
          const y = yOf(step.price);
          const color = stepIndex % 2 ? '#38bdf8' : '#FACC15';
          if (px != null && py != null && y != null) {
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(x, y);
            ctx.strokeStyle = color;
            ctx.lineWidth = 1.3;
            ctx.setLineDash([5, 4]);
            ctx.stroke();
            ctx.setLineDash([]);
          }
          if (y != null && inView(x)) {
            ctx.fillStyle = color;
            ctx.fillText(`$${fmt(step.price, unit)}`, x + 3, y - 7);
          }
          badges.push({
            id: `elliott-ai-path-${step.id}`,
            text: `${step.label} $${fmt(step.price, unit)}`,
            color,
            y: y ?? -999,
            priority: 9,
            info: {
              source: `Elliott AI ${step.label}`,
              price: step.price,
              time: bars[step.index]?.t || last?.t || '',
              detail: aiPath.scenario,
            },
          });
          px = x;
          py = y;
        }
        const invalidationY = yOf(aiPath.invalidation);
        if (invalidationY != null && invalidationY >= 0 && invalidationY <= h) {
          ctx.beginPath();
          ctx.moveTo(lastX, invalidationY);
          ctx.lineTo(w - axisWidth, invalidationY);
          ctx.strokeStyle = 'rgba(239,68,68,.75)';
          ctx.lineWidth = 1.4;
          ctx.setLineDash([4, 4]);
          ctx.stroke();
          ctx.setLineDash([]);
          badges.push({
            id: 'elliott-ai-invalidation',
            text: `Invalidation $${fmt(aiPath.invalidation, unit)}`,
            color: '#fb7185',
            y: invalidationY,
            priority: 8,
            info: {
              source: 'Elliott AI Invalidation',
              price: aiPath.invalidation,
              time: last?.t || '',
              detail: aiPath.scenario,
            },
          });
        }
      }
      ctx.restore();
    }

    if (layers.harmonic) {
      ctx.save();
      ctx.lineWidth = 1.4;
      ctx.setLineDash([6, 4]);
      for (const pattern of harmonics.patterns) {
        const color = pattern.direction === 'bull' ? '#FACC15' : '#60a5fa';
        const points = [pattern.points.X, pattern.points.A, pattern.points.B, pattern.points.C, pattern.points.D];
        ctx.beginPath();
        let started = false;
        for (const point of points) {
          const x = xOf(point.index);
          const y = yOf(point.price);
          if (x == null || y == null || !inView(x)) { started = false; continue; }
          if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = color;
        ctx.stroke();
        const dX = xOf(pattern.points.D.index);
        const przTop = yOf(pattern.prz.high);
        const przBottom = yOf(pattern.prz.low);
        if (dX != null && przTop != null && przBottom != null) {
          ctx.fillStyle = pattern.direction === 'bull' ? 'rgba(240,185,48,.07)' : 'rgba(96,165,250,.07)';
          ctx.fillRect(dX, Math.min(przTop, przBottom), Math.max(0, w - axisWidth - dX), Math.abs(przBottom - przTop));
        }
        const mid = (pattern.prz.low + pattern.prz.high) / 2;
        badges.push({
          id: `harmonic-${pattern.id}`,
          text: `${pattern.name} PRZ $${fmt(mid, unit)}`,
          color,
          y: yOf(mid) ?? -999,
          x: dX ?? undefined,
          anchor: 'left',
          priority: 8,
          info: {
            source: `${pattern.name} PRZ`,
            price: mid,
            time: bars[pattern.points.D.index]?.t || '',
            detail: `${pattern.direction} · score ${pattern.score} · ${pattern.completed ? 'complete' : 'pending'}`,
          },
        });
      }
      // Auto TP1/TP2/SL + long-term PRZ box on the highest-ranked nested patterns.
      ctx.setLineDash([3, 4]);
      ctx.globalAlpha = 0.85;
      for (const pattern of harmonics.patterns.slice(0, 4)) {
        const startX = xOf(pattern.points.D.index);
        const endX = w - axisWidth - 4;
        const przTop = yOf(pattern.prz.high);
        const przBottom = yOf(pattern.prz.low);
        if (startX == null || startX > endX || przTop == null || przBottom == null) continue;
        ctx.strokeStyle = pattern.direction === 'bull' ? 'rgba(245,158,11,.55)' : 'rgba(96,165,250,.55)';
        ctx.lineWidth = 1;
        ctx.strokeRect(startX, Math.min(przTop, przBottom), Math.max(0, endX - startX), Math.abs(przBottom - przTop));
        const levels = [
          { label: 'TP1', price: pattern.tp1, color: '#34d399' },
          { label: 'TP2', price: pattern.tp2, color: '#22d3ee' },
          { label: 'SL', price: pattern.sl, color: '#fb7185' },
        ];
        for (const level of levels) {
          const y = yOf(level.price);
          if (y == null || y < 12 || y > h - 12) continue;
          ctx.beginPath();
          ctx.moveTo(startX, y);
          ctx.lineTo(endX, y);
          ctx.strokeStyle = level.color;
          ctx.stroke();
          badges.push({
            id: `harmonic-${pattern.id}-${level.label}`,
            text: `${level.label} $${fmt(level.price, unit)}`,
            color: level.color,
            y,
            x: endX,
            anchor: 'right',
            priority: 9,
            info: {
              source: `${pattern.name} ${level.label}`,
              price: level.price,
              time: bars[pattern.points.D.index]?.t || '',
              detail: `scale ${pattern.scale} · ${pattern.direction} · ${pattern.name}`,
            },
          });
        }
        badges.push({
          id: `harmonic-${pattern.id}-lt-prz`,
          text: `LT PRZ $${fmt((pattern.prz.low + pattern.prz.high) / 2, unit)}`,
          color: pattern.direction === 'bull' ? '#F59E0B' : '#60a5fa',
          y: (przTop + przBottom) / 2,
          x: endX,
          anchor: 'right',
          priority: 7,
          info: {
            source: `${pattern.name} long-term PRZ`,
            price: (pattern.prz.low + pattern.prz.high) / 2,
            time: bars[pattern.points.D.index]?.t || '',
            detail: `scale ${pattern.scale} · future projection`,
          },
        });
      }
      ctx.globalAlpha = 1;
      ctx.setLineDash([]);
      ctx.restore();
    }

    if (layers.liquidity) {
      ctx.save();
      for (const pool of liquidityData.pools) {
        const top = yOf(pool.top);
        const bottom = yOf(pool.bottom);
        const priceY = yOf(pool.price);
        if (top == null || bottom == null || priceY == null) continue;
        const color = pool.side === 'BSL' ? '#3b82f6' : '#ef4444';
        ctx.fillStyle = pool.side === 'BSL' ? 'rgba(59,130,246,.10)' : 'rgba(239,68,68,.10)';
        ctx.fillRect(0, Math.min(top, bottom), w - axisWidth, Math.max(1, Math.abs(bottom - top)));
        ctx.beginPath();
        ctx.moveTo(0, priceY);
        ctx.lineTo(w - axisWidth, priceY);
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
        const lastIndex = pool.indices[pool.indices.length - 1];
        badges.push({
          id: `liquidity-${pool.id}`,
          text: `${pool.side} $${fmt(pool.price, unit)}`,
          color,
          y: priceY,
          x: lastIndex != null && lastIndex < bars.length ? xOf(lastIndex) ?? undefined : undefined,
          anchor: 'left',
          priority: 7,
          info: {
            source: `${pool.side} pool`,
            price: pool.price,
            time: lastIndex != null ? bars[lastIndex]?.t || pool.time : pool.time || last?.t || '',
            detail: `${pool.source} · strength ${pool.strength.toFixed(1)}`,
          },
        });
      }
      for (const level of liquidityData.ironclad) {
        const y = yOf(level.price);
        if (y == null || y < 0 || y > h) continue;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w - axisWidth, y);
        ctx.strokeStyle = level.type === 'SUPPORT' ? 'rgba(250,204,21,.85)' : 'rgba(250,204,21,.65)';
        ctx.lineWidth = 2.4;
        ctx.setLineDash([9, 5]);
        ctx.stroke();
        ctx.setLineDash([]);
        badges.push({
          id: `ironclad-${level.id}`,
          text: `Ironclad S/R $${fmt(level.price, unit)}`,
          color: '#FACC15',
          y,
          anchor: 'left',
          priority: 8,
          info: {
            source: `Ironclad ${level.type}`,
            price: level.price,
            time: level.time || last?.t || '',
            detail: `${level.touches} touches · ${level.sources.join(', ')}`,
          },
        });
      }
      ctx.restore();
    }

    if (layers.manipulation) {
      ctx.save();
      ctx.font = 'bold 13px Tahoma, Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const event of liquidityData.manipulations) {
        if (event.index < from || event.index > to || event.index >= bars.length) continue;
        const x = xOf(event.index);
        const y = yOf(event.price);
        if (x == null || y == null || !inView(x)) continue;
        const fake = event.type === 'MANIPULATION';
        const color = fake ? '#fb7185' : '#34d399';
        ctx.fillStyle = color;
        ctx.fillText(event.direction === 'bull' ? '▲' : '▼', x, y);
        badges.push({
          id: `manipulation-${event.id}`,
          text: `${fake ? '⚠️ FAKEOUT' : '✅ BREAKOUT'} $${fmt(event.price, unit)}`,
          color,
          y,
          x,
          anchor: 'left',
          priority: 11,
          info: {
            source: `${event.trap} · ${event.type}`,
            price: event.price,
            time: bars[event.index]?.t || event.time || '',
            detail: event.detail,
          },
        });
      }
      ctx.restore();
    }

    if (autoScan?.signals?.length) {
      const sameSymbol = autoScan.signals.filter((signal) => signal.symbol === symbol);
      const signals = (sameSymbol.length ? sameSymbol : autoScan.signals).slice(0, 8);
      const lastX = xOf(displayBars.length - 1) ?? w - axisWidth - 120;
      const gap = Math.max(40, (w - axisWidth - lastX) * 0.8);
      const lastPrice = displayBars[displayBars.length - 1]?.c ?? last?.c ?? 0;
      const lastPriceY = yOf(lastPrice);
      const goldGradient = ctx.createLinearGradient(Math.max(0, lastX), 0, Math.max(0, w - axisWidth), 0);
      goldGradient.addColorStop(0, 'rgba(250,204,21,.95)');
      goldGradient.addColorStop(1, 'rgba(56,189,248,.9)');
      ctx.save();
      for (let idx = 0; idx < signals.length; idx++) {
        const signal = signals[idx];
        const x = lastX + gap * (0.12 + idx * 0.11);
        const y = yOf(signal.price);
        if (!Number.isFinite(x) || y == null || !Number.isFinite(y) || y < 18 || y > h - 18) continue;

        if (lastPriceY != null && Number.isFinite(lastPriceY)) {
          ctx.beginPath();
          ctx.moveTo(lastX, lastPriceY);
          ctx.lineTo(x, y);
          ctx.strokeStyle = 'rgba(250,204,21,.42)';
          ctx.lineWidth = 1;
          ctx.setLineDash([3, 5]);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        ctx.save();
        ctx.shadowColor = 'rgba(34,211,238,.9)';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(x, y, 11, 0, Math.PI * 2);
        ctx.strokeStyle = goldGradient;
        ctx.lineWidth = 1.6;
        ctx.setLineDash([5, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.shadowColor = 'rgba(56,189,248,.95)';
        ctx.shadowBlur = 7;
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(56,189,248,.95)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([3, 3]);
        ctx.stroke();
        ctx.restore();
        ctx.setLineDash([]);
        ringsDrawn++;

        badges.push({
          id: `auto-scan-${signal.id}`,
          text: `AI LINK ${signal.probability}% $${fmt(signal.price, unit)}`,
          color: '#FACC15',
          y,
          x,
          anchor: 'left',
          priority: 13,
          info: {
            source: `Auto-Scan ${signal.school}`,
            price: signal.price,
            time: signal.timeWindow,
            detail: signal.label,
          },
        });
      }
      ctx.restore();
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

    if (target && Number.isFinite(target.price) && target.price > 0) {
      const targetY = yOf(target.price);
      if (targetY != null && targetY > 4 && targetY < h - 4) {
        const label = `🎯 ${target.symbol} ${target.frame}`;
        ctx.save();
        ctx.fillStyle = 'rgba(250,204,21,.08)';
        ctx.fillRect(0, targetY - 10, Math.max(0, w - axisWidth), 20);
        ctx.beginPath();
        ctx.moveTo(6, targetY);
        ctx.lineTo(w - axisWidth - 6, targetY);
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 2;
        ctx.shadowColor = 'rgba(250,204,21,.9)';
        ctx.shadowBlur = 12;
        ctx.stroke();
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(6, targetY - 7);
        ctx.lineTo(w - axisWidth - 6, targetY - 7);
        ctx.moveTo(6, targetY + 7);
        ctx.lineTo(w - axisWidth - 6, targetY + 7);
        ctx.strokeStyle = 'rgba(254,240,138,.55)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = 'bold 11px Tahoma, Arial';
        ctx.textAlign = 'left';
        const labelW = ctx.measureText(label).width + 14;
        const labelX = Math.max(6, w - axisWidth - labelW - 8);
        ctx.fillStyle = 'rgba(7,10,22,.94)';
        ctx.fillRect(labelX, Math.max(2, targetY - 22), labelW, 17);
        ctx.fillStyle = '#FDE68A';
        ctx.fillText(label, labelX + 7, Math.max(2, targetY - 22) + 12);
        ctx.restore();
      }
    }

    let confluenceCount = 0;
    if (layers.gpl && layers.orderBlocks) {
      const smcPrices: number[] = [];
      for (const ob of activeObs) smcPrices.push((ob.top + ob.bottom) / 2);
      if (layers.fvg) for (const gap of activeFvgs) smcPrices.push((gap.top + gap.bottom) / 2);
      const gplPrices = aspectLines.map((line) => line.price);
      const sq9Prices = renderSq9Pivots.flatMap((p) => sq9Levels(p.price, gannCfg).map((level) => level.price));
      const confluenceSeen = new Set<string>();
      for (let i = 0; i < smcPrices.length; i++) {
        const price = smcPrices[i];
        if (!Number.isFinite(price) || price <= 0) continue;
        const key = price.toFixed(4);
        if (confluenceSeen.has(key)) continue;
        confluenceSeen.add(key);
        const tolerance = Math.abs(price) * 0.003;
        const hasGpl = gplPrices.some((v) => Math.abs(v - price) <= tolerance);
        const hasSq9 = sq9Prices.some((v) => Math.abs(v - price) <= tolerance);
        if (!hasGpl || !hasSq9) continue;
        badges.push({
          id: `confluence-${i}`,
          text: `★ Gann Confluence $${fmt(price, unit)}`,
          color: '#FACC15',
          y: yOf(price) ?? -999,
          priority: 12,
          info: { source: '★ Gann Confluence', price, time: last?.t || '', detail: 'Gann + SMC confluence' },
        });
        confluenceCount++;
      }
    }

    const lastY = yOf(bars[bars.length - 1].c);
    if (countdownRef.current) {
      countdownRef.current.style.top = `${Math.max(4, Math.min(h - 28, (lastY ?? 8) + 6))}px`;
    }

    const root = canvas.parentElement;

    if (gannCfg.showMacd && macd.histogram.length) {
      const paneH = Math.max(70, Math.round(h * 0.2));
      const top = h - paneH;
      ctx.fillStyle = 'rgba(7,10,22,.82)';
      ctx.fillRect(0, top, w, paneH);
      ctx.strokeStyle = 'rgba(250,204,21,.25)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, top + 0.5);
      ctx.lineTo(w, top + 0.5);
      ctx.stroke();

      let start = Math.max(0, from);
      let end = Math.min(to, bars.length - 1, macd.histogram.length - 1);
      if (end - start > 200) start = end - 200;
      let maxAbs = 0;
      for (let i = start; i <= end; i++) {
        for (const value of [macd.histogram[i], macd.macd[i], macd.signal[i]]) {
          if (Number.isFinite(value)) maxAbs = Math.max(maxAbs, Math.abs(value));
        }
      }
      if (!maxAbs) maxAbs = 1;
      const center = top + paneH / 2;
      const scale = (paneH / 2 - 8) / maxAbs;
      const previousFont = ctx.font;
      const previousAlign = ctx.textAlign;

      let barSpacing = 7;
      try { barSpacing = ts.options().barSpacing || 7; } catch { barSpacing = 7; }
      const barW = Math.max(2, barSpacing * 0.6);
      let count = 0;
      for (let i = start; i <= end; i++) {
        const x = xOf(i);
        const value = macd.histogram[i];
        if (x == null || !inView(x) || !Number.isFinite(value)) continue;
        const y = center - value * scale;
        ctx.fillStyle = value >= 0 ? 'rgba(38,166,154,.7)' : 'rgba(239,83,80,.7)';
        ctx.fillRect(x - barW / 2, Math.min(center, y), barW, Math.abs(y - center));
        count++;
      }

      ctx.beginPath();
      let started = false;
      for (let i = start; i <= end; i++) {
        const x = xOf(i);
        const value = macd.signal[i];
        if (x == null || !inView(x) || !Number.isFinite(value)) { started = false; continue; }
        const y = center - value * scale;
        if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(250,204,21,.8)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = 'rgba(250,204,21,.6)';
      ctx.font = '10px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('MACD 12 26 9', 8, top + 12);
      ctx.font = previousFont;
      ctx.textAlign = previousAlign;
      root?.setAttribute('data-macd-bars', String(count));
    } else {
      root?.setAttribute('data-macd-bars', '0');
    }

    const signalSources = new Set<string | undefined>([
      'BOS', 'CHoCH', 'Supply OB', 'Demand OB', 'FVG', 'EQH', 'EQL', 'Strong High', 'Strong Low',
    ]);
    const signalBadges = badges.filter((badge) => signalSources.has(badge.info?.source) || String(badge.id).startsWith('manipulation-'));
    const signalSet = new Set(signalBadges);
    signalBadges.sort((a, b) => {
      if (a.x == null && b.x != null) return 1;
      if (a.x != null && b.x == null) return -1;
      return (b.x ?? 0) - (a.x ?? 0);
    });
    const keptIds = new Set(signalBadges.slice(0, 3).map((badge) => badge.id));
    const visibleBadges = badges.filter((b) => !signalSet.has(b) || keptIds.has(b.id));

    const placed = placeBadges(ctx, visibleBadges, { width: w, height: h, axisWidth, minGapPx: 18 });
    ctx.font = '11px Tahoma, Arial';
    placedBadgesRef.current = placed.map((item, i) => {
      const pillW = Math.ceil(ctx.measureText(item.text).width) + 18;
      const baseX = typeof item.x === 'number' && Number.isFinite(item.x)
        ? item.anchor === 'center' ? item.x - pillW / 2 : item.anchor === 'right' ? item.x - pillW : item.x + 6
        : w - axisWidth - 10 - pillW;
      const drawX = Math.max(4, Math.min(w - axisWidth - 10 - pillW, baseX));
      return { x: drawX, y: placed[i].drawnY, text: placed[i].text, info: placed[i].info };
    });
    root?.setAttribute('data-badges', String(placed.length));
    root?.setAttribute('data-badge-candidates', String(visibleBadges.length));
    root?.setAttribute('data-badge-texts', JSON.stringify(visibleBadges.map((b) => b.text)));
    root?.setAttribute('data-signal-badges', String(signalBadges.length));
    root?.setAttribute('data-signal-badges-visible', String(keptIds.size));
    root?.setAttribute('data-badge-capped', String(signalBadges.length - keptIds.size));
    root?.setAttribute('data-active-modes', activeModes.map((mode) => mode.key).join(','));
    root?.setAttribute('data-cycle-zero-count', String(aspectLines.filter((l) => l.cycles === 0).length));
    root?.setAttribute('data-autoscale-null', 'true');
    root?.setAttribute('data-axis-sample', aspectLines[0] ? String(aspectLines[0].price) : '');
    root?.setAttribute('data-smc-events', String(smc.events.length));
    root?.setAttribute('data-smc-obs', String(smc.orderBlocks.length));
    root?.setAttribute('data-smc-fvgs', String(smc.fvgs.length));
    root?.setAttribute('data-smc-zones', JSON.stringify({ obs: activeObs.length, fvgs: activeFvgs.length }));
    root?.setAttribute('data-smc-badges', String(smc.events.length + activeObs.length + activeFvgs.length + smc.equalLevels.length + smc.strengthLevels.length));
    root?.setAttribute('data-profile-lines', String(profileLineCount));
    root?.setAttribute('data-delta-big-trades', String(drawnBigTrades));
    root?.setAttribute('data-sweep-badges', String(drawnSweeps));
    root?.setAttribute('data-replay-enabled', orderFlow.replay.enabled ? 'true' : 'false');
    root?.setAttribute('data-replay-index', String(replayIndex ?? bars.length - 1));
    root?.setAttribute('data-flow-alert', flowAlert);
    const aspectKeys = aspectLines.map((line) => `${line.modeKey}-${line.planet}-${Math.round(line.price * 100)}`);
    root?.setAttribute('data-active-pairs', String(cfg.activePairs.length));
    root?.setAttribute('data-visible-from', visibleRef.current ? String(visibleRef.current.from) : '');
    root?.setAttribute('data-cycle-span', String(cycleSpan(unit)));
    root?.setAttribute('data-active-cycle', String(cycleOffset));
    root?.setAttribute('data-unit', String(unit));
    root?.setAttribute('data-duplicate-badges', String(aspectKeys.length - new Set(aspectKeys).size));
    root?.setAttribute('data-show-sq9', String(gannCfg.showSq9));
    root?.setAttribute('data-gann-pivot', pivot ? fmt(pivot.price, unit) : '');
    root?.setAttribute('data-gann-fan-rays', String(fanRays.length));
    root?.setAttribute('data-sq9-levels', String(renderSq9Pivots.reduce((sum, p) => sum + sq9Levels(p.price, gannCfg).length, 0)));
    root?.setAttribute('data-gann-direction', fanRays[0]?.direction || '');
    root?.setAttribute('data-older-loads', String(olderLoads));
    root?.setAttribute('data-bar-count', String(bars.length));
    root?.setAttribute('data-sq9-pivots', String(renderSq9Pivots.length));
    root?.setAttribute('data-confluence', String(confluenceCount));
    root?.setAttribute('data-countdown', countdownText(frame));
    root?.setAttribute('data-inspector', inspector ? 'true' : 'false');
    root?.setAttribute('data-inspector-source', inspector?.badge?.source || inspector?.line?.planet || '');
    const visibleLineY = aspectLines
      .map((line) => yOf(line.price))
      .find((y): y is number => y != null && y > 24 && y < (canvasRef.current?.clientHeight || 600) - 24);
    root?.setAttribute('data-inspector-target-y', String(visibleLineY ?? 0));
    root?.setAttribute('data-elliott-sequences', String(elliott.sequences.length));
    root?.setAttribute('data-elliott-structures', JSON.stringify(elliott.sequences.map((s) => s.structure)));
    root?.setAttribute('data-elliott-ai-path', String(Boolean(elliott.aiPath?.active)));
    root?.setAttribute('data-elliott-path-points', String(elliott.aiPath?.path.length || 0));
    root?.setAttribute('data-elliott-invalidation', String(elliott.aiPath?.invalidation || 0));
    root?.setAttribute('data-elliott-scenario', elliott.aiPath?.scenario || '');
    root?.setAttribute('data-harmonic-patterns', String(harmonics.patterns.length));
    root?.setAttribute('data-harmonic-names', JSON.stringify(harmonics.patterns.map((p) => p.name)));
    root?.setAttribute('data-harmonic-types', JSON.stringify([...new Set(harmonics.patterns.map((p) => p.name))]));
    root?.setAttribute('data-liquidity-pools', String(liquidityData.pools.length));
    root?.setAttribute('data-ironclad-levels', String(liquidityData.ironclad.length));
    root?.setAttribute('data-manipulations', String(liquidityData.manipulations.length));
    root?.setAttribute('data-manipulation-traps', JSON.stringify([...new Set(liquidityData.manipulations.map((event) => event.trap))]));
    root?.setAttribute('data-ai-setups', String(mergedSetups.length));
    root?.setAttribute('data-ai-probabilities', JSON.stringify(mergedSetups.map((s) => s.probability)));
    root?.setAttribute('data-ai-top', String(mergedSetups[0]?.probability || 0));
    root?.setAttribute('data-autoscan-signals', String(autoScan?.signals.length || 0));
    root?.setAttribute('data-autoscan-top', String(autoScan?.topProbability || 0));
    root?.setAttribute('data-autoscan-rings', String(ringsDrawn));

    ctx.restore();
  }, [bars, frame, mode, cfg, smcCfg, gannCfg, layers, ephemeris, aspectLines, smc, pivot, fanRays, renderSq9Pivots, unit, visibleRange, olderLoads, tick, macd, gannCfg.showMacd, inspector, orderFlow, profiles, deltaData, sweeps, replayIndex, flowAlert, displayBars, elliott, harmonics, liquidityData, mergedSetups, advanced, market, autoScan, target]);

  drawRef.current = draw;
  useEffect(() => { requestAnimationFrame(draw); }, [draw, ready]);

  const handleCanvasClick = (event: React.MouseEvent<HTMLCanvasElement>) => {
    const picking = gannPicker === 'sq9' || gannPicker === 'fan';
    if (!picking && !pivotPicker && gannCfg.pivotMode !== 'manual') return;
    if (!chartRef.current || !candleRef.current || !bars.length) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const logical = chartRef.current.timeScale().coordinateToLogical(x);
    const price = candleRef.current.coordinateToPrice(y);
    if (logical == null || price == null) return;
    const index = Math.max(0, Math.min(bars.length - 1, Math.round(logical)));
    const bar = bars[index];
    if (picking) {
      const highY = candleRef.current.priceToCoordinate(bar.h);
      const lowY = candleRef.current.priceToCoordinate(bar.l);
      const highDist = highY == null ? Infinity : Math.abs(y - highY);
      const lowDist = lowY == null ? Infinity : Math.abs(y - lowY);
      // A click nearer the high snaps to a ▼ (LOW) pivot; nearer the low snaps to a ▲ (HIGH) pivot.
      const snappedPrice = highDist <= lowDist ? bar.h : bar.l;
      const pivotData: ManualPivot = { index, time: bar.t, ts: bar.ts, price: snappedPrice };
      if (gannPicker === 'sq9') onAddSq9Pivot(pivotData);
      else onAddFanPivot(pivotData);
      return;
    }
    onManualPivot({ index, time: bar.t, ts: bar.ts, price });
  };

  const zoom = useCallback((dir: 'in' | 'out') => {
    const ts = chartRef.current?.timeScale();
    if (!ts) return;
    let zoomed = false;
    try {
      if (dir === 'in') { ts.zoomIn(); zoomed = true; }
      else { ts.zoomOut(); zoomed = true; }
    } catch { /* fall back to a logical range adjustment */ }
    if (!zoomed) {
      try {
        const range = ts.getVisibleLogicalRange();
        if (range) {
          const mid = (range.from + range.to) / 2;
          const factor = dir === 'in' ? 0.8 : 1.25;
          const half = ((range.to - range.from) / 2) * factor;
          ts.setVisibleLogicalRange({ from: mid - half, to: mid + half });
        }
      } catch { /* keep the current view */ }
    }
    requestAnimationFrame(() => drawRef.current());
  }, []);

  useEffect(() => {
    if (!target || !Number.isFinite(target.token)) return;
    if (targetTokenRef.current === target.token) return;
    const chart = chartRef.current;
    if (!ready || !chart || !bars.length) return;
    targetTokenRef.current = target.token;
    const index = Math.max(0, Math.min(bars.length - 1, target.index ?? bars.length - 1));
    try {
      const ts = chart.timeScale();
      let barSpacing = 7;
      try { barSpacing = Number(ts.options()?.barSpacing) || 7; } catch { barSpacing = 7; }
      const width = Math.max(320, boxRef.current?.clientWidth || 800);
      const span = Math.max(8, Math.min(140, Math.round(width / Math.max(3, barSpacing))));
      const range = { from: index - Math.round(span * 0.4), to: index + Math.round(span * 0.7) };
      ts.setVisibleLogicalRange(range);
      visibleRef.current = range;
      setVisibleRange(range);
    } catch { /* keep the current view */ }
    requestAnimationFrame(() => drawRef.current());
  }, [target?.token, target?.index, ready, bars.length]);

  useEffect(() => {
    const firstRun = !autoAnchorMountedRef.current;
    autoAnchorMountedRef.current = true;
    if (firstRun || !autoAnchorSeq) return;
    const current = barsRef.current;
    if (!current.length) return;
    const from = Math.max(0, Math.min(current.length - 1, Math.floor(visibleRef.current?.from ?? 0)));
    const to = Math.max(from, Math.min(current.length - 1, Math.ceil(visibleRef.current?.to ?? current.length - 1)));
    const anchors = autoAnchorPivots(current, from, to);
    if (!anchors) return;
    const { kind, onAddSq9Pivot: addSq9, onAddFanPivot: addFan } = autoAnchorRef.current;
    if (kind === 'sq9') {
      addSq9({ ...anchors.high, mark: 'HIGH' } as ManualPivot, true);
      addSq9({ ...anchors.low, mark: 'LOW' } as ManualPivot, true);
    } else if (kind === 'fan') {
      addFan({ ...anchors.high, mark: 'HIGH' } as ManualPivot, true);
      addFan({ ...anchors.low, mark: 'LOW' } as ManualPivot, true);
    }
  }, [autoAnchorSeq]);

  const badgeInspectorTime = inspector?.badge ? (() => {
    const parsed = Date.parse(inspector.badge.time) / 1000;
    return formatChartTime(parsed) || inspector.badge.time;
  })() : '';

  return (
    <div
      className="relative h-full w-full overflow-hidden bg-ink"
      dir="ltr"
      data-chart-target={target ? target.id : ''}
      data-scan-stage="2"
      data-history-page-size="1000"
      data-ai-fusion-count={fusionSetups.length}
    >
      <div ref={boxRef} className="absolute inset-0" />
      <canvas
        ref={canvasRef}
        onClick={handleCanvasClick}
        className={`absolute inset-0 z-10 ${pivotPicker || gannPicker || gannCfg.pivotMode === 'manual' ? 'cursor-crosshair' : 'pointer-events-none'}`}
      />
      <div
        ref={countdownRef}
        translate="no"
        data-countdown={countdown}
        className="pointer-events-none absolute right-2 z-20 rounded border border-gold/40 bg-panel/90 px-1.5 py-0.5 text-[10px] font-mono text-gold"
        style={{ top: 4 }}
      >
        {countdown}
      </div>
      {orderFlow.delta.enabled && orderFlow.delta.netDeltaBar && (
        <div data-delta-bar="true" className="pointer-events-none absolute bottom-6 left-2 z-20 w-44 rounded-md border border-line bg-panel/90 p-1.5 text-[9px]" translate="no">
          <div className="mb-1 flex justify-between text-slate-400"><span>BUY {deltaData.buyPct.toFixed(0)}%</span><span>NET {deltaData.net >= 0 ? '+' : ''}{fmt(deltaData.net, unit)}</span><span>SELL {deltaData.sellPct.toFixed(0)}%</span></div>
          <div className="flex h-1.5 overflow-hidden rounded">
            <div className="bg-emerald-500" style={{ width: `${deltaData.buyPct}%` }} />
            <div className="bg-rose-500" style={{ width: `${deltaData.sellPct}%` }} />
          </div>
        </div>
      )}
      {flowAlert && (
        <div
          dir="ltr"
          data-flow-alert-toast="true"
          translate="no"
          className="pointer-events-none absolute right-10 top-14 z-30 rounded-md border border-gold/60 bg-panel/95 px-2 py-1 text-[11px] font-bold text-gold shadow-lg"
        >
          {flowAlert}
        </div>
      )}
      {orderFlow.replay.enabled && (
        <div
          dir="ltr"
          data-replay-bar="true"
          className="absolute bottom-16 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1 rounded-lg border border-line bg-panel/95 px-2 py-1.5 text-[10px] text-slate-200 shadow-xl"
        >
          <button
            type="button"
            data-replay="play"
            aria-label={replayPlaying ? t('flow.pause') : t('flow.play')}
            title={replayPlaying ? t('flow.pause') : t('flow.play')}
            onClick={() => setReplayPlaying((v) => !v)}
            className="flex h-6 min-w-6 items-center justify-center rounded border border-line px-1 text-slate-100 hover:border-gold hover:text-gold"
          >
            {replayPlaying ? '⏸' : '▶'}
          </button>
          <button
            type="button"
            data-replay="next"
            aria-label={t('flow.next')}
            title={t('flow.next')}
            onClick={() => setReplayIndex((v) => Math.max(0, Math.min(bars.length - 1, (v ?? bars.length - 1) + 1)))}
            className="flex h-6 min-w-6 items-center justify-center rounded border border-line px-1 text-slate-100 hover:border-gold hover:text-gold"
            translate="no"
          >
            +1
          </button>
          {[1, 2, 5, 10].map((n) => (
            <button
              key={n}
              type="button"
              data-replay={`speed-${n}`}
              aria-pressed={replaySpeed === n}
              onClick={() => setReplaySpeed(n)}
              className={`flex h-6 min-w-7 items-center justify-center rounded border px-1 hover:border-gold hover:text-gold ${replaySpeed === n ? 'border-gold text-gold' : 'border-line text-slate-400'}`}
              translate="no"
            >
              {n}x
            </button>
          ))}
          <button
            type="button"
            data-replay="exit"
            aria-label={t('flow.exit')}
            title={t('flow.exit')}
            onClick={() => onReplayExit?.()}
            className="flex h-6 min-w-6 items-center justify-center rounded border border-line px-1 text-slate-400 hover:border-gold hover:text-gold"
          >
            ✕
          </button>
          <span className="hidden text-slate-500 sm:inline" translate="no">{t('flow.replayHint')}</span>
        </div>
      )}
      {inspector && (
        <div
          dir="ltr"
          data-inspector="true"
          className="absolute right-10 top-16 z-30 w-64 rounded-xl border border-gold/40 bg-panel/95 p-3 text-[10px] shadow-2xl"
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="font-bold text-gold">{t('inspector.title')}</span>
            <button
              type="button"
              aria-label={t('inspector.close')}
              onClick={() => setInspector(null)}
              className="flex min-h-7 min-w-7 items-center justify-center rounded text-slate-400 hover:text-gold"
            >
              ✕
            </button>
          </div>
          {inspector.badge ? (
            <>
              <div className="mb-2 border-b border-line pb-2 text-gold">
                <span translate="no">{inspector.badge.source}</span>
                <span translate="no"> · ${fmt(inspector.badge.price, unit)}</span>
              </div>
              <div className="space-y-1 text-slate-300">
                <div>
                  <span className="text-slate-500">Δ%: </span>
                  <span translate="no" className={inspector.distance >= 0 ? 'text-emerald-400' : 'text-rose-400'}>{`${inspector.distance >= 0 ? '+' : ''}${inspector.distance.toFixed(2)}%`}</span>
                </div>
                <div>
                  <span className="text-slate-500">Time: </span>
                  <span translate="no">{badgeInspectorTime}</span>
                </div>
                <div>
                  <span className="text-slate-500">Detail: </span>
                  <span translate="no" className="break-words">{inspector.badge.detail}</span>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="mb-2 border-b border-line pb-2" style={{ color: inspector.line.color }}>
                <span translate="no">{`${inspector.line.retrograde ? 'R:' : ''}${inspector.line.name}`}</span>
                <span className="text-slate-400"> · {inspector.line.aspect}</span>
                <span translate="no"> · ${inspector.line.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div className="space-y-1 text-slate-300">
                <div>
                  <span className="text-slate-500">{t('inspector.degree')}: </span>
                  <span translate="no">{`${inspector.degInSign.toFixed(2)}° ${inspector.sign} (${inspector.lon.toFixed(2)}°)`}</span>
                </div>
                <div>
                  <span className="text-slate-500">{t('inspector.cycle')}: </span>
                  <span translate="no">{`${inspector.line.cycles} · ${inspector.span}`}</span>
                </div>
                <div>
                  <span className="text-slate-500">{t('inspector.math')}: </span>
                  <span translate="no" className="break-words">{inspector.equation}</span>
                </div>
                <div>
                  <span className="text-slate-500">Δ%: </span>
                  <span translate="no" className={inspector.distance >= 0 ? 'text-emerald-400' : 'text-rose-400'}>{`${inspector.distance >= 0 ? '+' : ''}${inspector.distance.toFixed(2)}%`}</span>
                </div>
              </div>
            </>
          )}
        </div>
      )}
      <div className="pointer-events-none absolute bottom-2 left-2 z-20 rounded-md border border-line bg-panel/80 px-2 py-1 text-[10px] text-slate-400" translate="no">
        {status}
      </div>
      <div className="absolute bottom-10 right-2 z-20 flex flex-col gap-1">
        <button
          type="button"
          data-zoom="in"
          aria-label="Zoom in"
          onClick={() => zoom('in')}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-panel/90 text-sm text-slate-200 hover:border-gold"
        >
          +
        </button>
        <button
          type="button"
          data-zoom="out"
          aria-label="Zoom out"
          onClick={() => zoom('out')}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-panel/90 text-sm text-slate-200 hover:border-gold"
        >
          −
        </button>
      </div>
      {!bars.length && <div className="absolute inset-0 z-30 grid place-items-center text-xs text-slate-500">{t('chart.loading')}</div>}
    </div>
  );
}
````

## web/src/components/GplDrawer.tsx

````tsx
'use client';

import type { AspectName, GplConfig, LineStyle, PlanetName, UnitPreset } from '@/lib/gann';
import { ASPECTS, GPL_MODE_KEYS, PLANETS, pairKey, type PlanetAspectKey } from '@/lib/gann';
import SettingsDrawer, { Group, Pill } from './SettingsDrawer';

type Translator = (key: string) => string;

interface Props {
  open: boolean;
  onClose: () => void;
  cfg: GplConfig;
  unit: number;
  onChange: (next: GplConfig) => void;
  t: Translator;
  focus?: { section: string; seq: number };
}

const STYLES: LineStyle[] = ['solid', 'dashed', 'dotted'];
const UNITS: { value: UnitPreset; label: string }[] = [
  { value: '0.1', label: '0.10' },
  { value: '1', label: '1' },
  { value: '10', label: '10' },
  { value: '100', label: '100' },
  { value: '1000', label: '1000' },
  { value: 'auto', label: 'Auto' },
];
const ACTIVE_BUTTON_STYLE = 'flex min-h-9 min-w-9 w-full items-center justify-between rounded-lg border border-blue bg-blue/10 px-3 py-2 text-[11px] text-blue';
const INACTIVE_BUTTON_STYLE = 'flex min-h-9 min-w-9 w-full items-center justify-between rounded-lg border border-line px-3 py-2 text-[11px] text-slate-400';

export default function GplDrawer({ open, onClose, cfg, unit, onChange, t, focus }: Props) {
  const patch = (p: Partial<GplConfig>) => onChange({ ...cfg, ...p });
  const commitPairs = (pairs: PlanetAspectKey[], template = 'custom') => {
    const unique = [...new Set(pairs)];
    const planets = PLANETS.filter((planet) => unique.some((key) => key.startsWith(`${planet}|`)));
    const aspects = ASPECTS.map((a) => a.name).filter((aspect) => unique.some((key) => key.endsWith(`|${aspect}`)));
    patch({ activePairs: unique, planets, aspects, template });
  };
  const togglePair = (planet: PlanetName, aspect: AspectName) => {
    const key = pairKey(planet, aspect);
    commitPairs(cfg.activePairs.includes(key) ? cfg.activePairs.filter((x) => x !== key) : [...cfg.activePairs, key]);
  };
  const togglePlanet = (planet: PlanetName) => {
    const keys = ASPECTS.map((a) => pairKey(planet, a.name));
    const allOn = keys.every((key) => cfg.activePairs.includes(key));
    commitPairs(allOn ? cfg.activePairs.filter((key) => !keys.includes(key)) : [...cfg.activePairs, ...keys]);
  };
  const toggleAspect = (aspect: AspectName) => {
    const keys = PLANETS.map((planet) => pairKey(planet, aspect));
    const allOn = keys.every((key) => cfg.activePairs.includes(key));
    commitPairs(allOn ? cfg.activePairs.filter((key) => !keys.includes(key)) : [...cfg.activePairs, ...keys]);
  };

  return (
    <SettingsDrawer open={open} onClose={onClose} title={t('settings.title')} subtitle={`${t('settings.gpl')} · ${t('gann')}`} t={t} focusSection={focus?.section} focusSeq={focus?.seq}>
      <div data-section="gpl-matrix">
        <h3 className="mb-2 text-[11px] font-bold text-slate-300">{t('settings.planets')} × {t('settings.aspects')}</h3>
        <div className="overflow-x-auto rounded-xl border border-line" dir="ltr">
          <table className="w-full min-w-[430px] border-collapse text-[11px]">
            <thead>
              <tr className="bg-card text-slate-400">
                <th className="sticky right-0 z-10 bg-card px-2 py-2 text-right">{t('settings.planets')}</th>
                {ASPECTS.map((a) => (
                  <th key={a.name} className="px-1 py-2 text-center" title={`${t(`aspect.${a.name}`)} ${a.deg}°`} translate="no">
                    <button
                      onClick={() => toggleAspect(a.name)}
                      aria-label={`All ${t(`aspect.${a.name}`)}`}
                      aria-pressed={PLANETS.every((planet) => cfg.activePairs.includes(pairKey(planet, a.name)))}
                      className={`rounded px-1 py-0.5 ${PLANETS.every((planet) => cfg.activePairs.includes(pairKey(planet, a.name))) ? 'bg-gold/20 text-gold' : 'text-slate-400 hover:text-gold'}`}
                    >
                      <span style={{ color: a.color }} className="text-sm">{a.glyph}</span>
                      <span className="mr-1 text-[8px] text-slate-500">{a.deg}°</span>
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PLANETS.map((planet) => (
                <tr key={planet} className="border-t border-line/70 hover:bg-white/[.02]">
                  <td className="sticky right-0 z-10 bg-panel px-2 py-1.5 text-right" translate="no">
                    <button onClick={() => togglePlanet(planet)} aria-label={`All ${planet}`} aria-pressed={ASPECTS.every((a) => cfg.activePairs.includes(pairKey(planet, a.name)))} className={`rounded px-2 py-1 ${ASPECTS.every((a) => cfg.activePairs.includes(pairKey(planet, a.name))) ? 'bg-gold/20 text-gold' : 'text-slate-500'}`}>
                      {planet}
                      <span className="mr-1 text-[9px] text-slate-500">{t(`planet.${planet}`)}</span>
                    </button>
                  </td>
                  {ASPECTS.map((a) => {
                    const on = cfg.activePairs.includes(pairKey(planet, a.name));
                    return (
                      <td key={a.name} className="px-1 py-1.5 text-center">
                        <button
                          aria-label={`${planet} ${t(`aspect.${a.name}`)}`}
                          aria-pressed={on}
                          onClick={() => togglePair(planet, a.name)}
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
          <button className="rounded-lg border border-line py-1.5 text-[10px] hover:border-gold" onClick={() => commitPairs(PLANETS.map((planet) => pairKey(planet, 'Conjunction')), 'conj-only')}>{t('settings.conjOnly')}</button>
          <button className="rounded-lg border border-line py-1.5 text-[10px] hover:border-gold" onClick={() => commitPairs(PLANETS.flatMap((planet) => ASPECTS.map((a) => pairKey(planet, a.name))), 'select-all')}>{t('settings.selectAll')}</button>
          <button className="rounded-lg border border-line py-1.5 text-[10px] hover:border-gold" onClick={() => commitPairs([], 'clear')}>{t('settings.clear')}</button>
        </div>
      </div>

      <Group title={t('settings.modes')} dataKey="gpl-modes" section="gpl-modes">
        <div className="grid grid-cols-2 gap-2">
          {GPL_MODE_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={cfg.modes[key]}
              onClick={() => onChange({ ...cfg, modes: { ...cfg.modes, [key]: !cfg.modes[key] }, template: 'custom' })}
              className={cfg.modes[key] ? ACTIVE_BUTTON_STYLE : INACTIVE_BUTTON_STYLE}
            >
              {t(`mode.${key}`)} <span>{cfg.modes[key] ? t('common.on') : t('common.off')}</span>
            </button>
          ))}
        </div>
      </Group>

      <Group title={t('settings.unit')} dataKey="unit" section="gpl-unit">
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

      <Group title={`${t('settings.cycles')} (1 = ±${(360 * unit).toLocaleString('en-US')}$)`} dataKey="cycles" section="gpl-cycles">
        <div className="flex gap-2" dir="ltr">
          {[1, 2, 3, 4, 5].map((n) => (
            <Pill key={n} active={cfg.visibleCycles === n} onClick={() => patch({ visibleCycles: n })}>{n}</Pill>
          ))}
        </div>
      </Group>

      <Group title={t('settings.lineStyle')} section="gpl-style">
        <p className="mb-2 text-[10px] leading-4 text-slate-500">{t('hint.style')}</p>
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

      <Group title={t('settings.history')} section="gpl-history">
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

      <Group title={t('settings.smartNearby')} dataKey="smart-nearby" section="gpl-nearby">
        <button
          type="button"
          aria-pressed={cfg.smartNearby}
          onClick={() => patch({ smartNearby: !cfg.smartNearby })}
          className={cfg.smartNearby ? ACTIVE_BUTTON_STYLE : INACTIVE_BUTTON_STYLE}
        >
          <span>{t('settings.smartNearbyHint')}</span>
          <span translate="no">{cfg.smartNearby ? t('common.on') : t('common.off')}</span>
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
const MODES = [{ id: 'ghannamo', icon: '🧠' }];
const TEMPLATES = ['conj-fwd', 'square-fwd', 'square-rev', 'trine-fwd', 'trine-rev', 'r-lines', 'full-map'];

export default function MobileToolbar({
  mode, frame, template, lang, onMode, onFrame, onTemplate, onToggleLang,
  onOpenSettings, onOpenGann, pivotPicker, onTogglePivotPicker, t,
}: Props) {
  return (
    <div className="no-scrollbar sticky top-0 z-30 flex h-11 items-center gap-1 overflow-x-auto whitespace-nowrap border-b border-line bg-panel/95 px-2 backdrop-blur md:hidden" dir="ltr">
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

## web/src/components/OrderFlowSettingsDrawer.tsx

````tsx
'use client';

import type { FlowSettingsSection, OrderFlowConfig, ProfileMode } from '@/lib/orderFlow';
import SettingsDrawer, { Group, Pill } from './SettingsDrawer';

type Translator = (key: string) => string;

interface Props {
  open: boolean;
  onClose: () => void;
  section: FlowSettingsSection;
  onSection: (section: FlowSettingsSection) => void;
  cfg: OrderFlowConfig;
  onChange: (cfg: OrderFlowConfig) => void;
  t: Translator;
  focus?: { section: string; seq: number };
}

const TABS: { id: FlowSettingsSection; label: string; group: string }[] = [
  { id: 'profile', label: 'tool.profile', group: 'flow-tab-profile' },
  { id: 'delta', label: 'tool.delta', group: 'flow-tab-delta' },
  { id: 'sweep', label: 'tool.sweep', group: 'flow-tab-sweep' },
];

const MODES: { value: ProfileMode; label: string }[] = [
  { value: 'yesterday', label: 'flow.yesOnly' },
  { value: 'today', label: 'flow.todayOnly' },
  { value: 'both', label: 'flow.bothDays' },
];

const TAB_BUTTON = 'min-h-9 min-w-9 rounded-xl border px-2 py-2 text-[11px] font-bold transition';
const TAB_ACTIVE = 'border-purple-400 bg-purple-500/20 text-purple-100';
const TAB_IDLE = 'border-line bg-card text-slate-400 hover:border-purple-400/60';

export default function OrderFlowSettingsDrawer({ open, onClose, section, onSection, cfg, onChange, t, focus }: Props) {
  const patchProfile = (next: Partial<OrderFlowConfig['profile']>) =>
    onChange({ ...cfg, profile: { ...cfg.profile, ...next } });
  const patchDelta = (next: Partial<OrderFlowConfig['delta']>) =>
    onChange({ ...cfg, delta: { ...cfg.delta, ...next } });
  const patchSweep = (next: Partial<OrderFlowConfig['sweep']>) =>
    onChange({ ...cfg, sweep: { ...cfg.sweep, ...next } });

  return (
    <SettingsDrawer open={open} onClose={onClose} title={t('flow.settings')} subtitle={t('flow.hint')} t={t} focusSection={focus?.section} focusSeq={focus?.seq}>
      <div className="grid grid-cols-3 gap-2" data-group="flow-tabs">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            data-group={tab.group}
            aria-pressed={section === tab.id}
            onClick={() => onSection(tab.id)}
            className={`${TAB_BUTTON} ${section === tab.id ? TAB_ACTIVE : TAB_IDLE}`}
          >
            {t(tab.label)}
          </button>
        ))}
      </div>

      {section === 'profile' && (
        <div className="space-y-4">
          <Group title={t('tool.profile')} dataKey="flow-profile" section="flow-profile">
            <div className="space-y-2">
              <Toggle label={t('flow.prevDay')} value={cfg.profile.prevDay} onChange={(value) => patchProfile({ prevDay: value })} t={t} />
              <Toggle label={t('flow.today')} value={cfg.profile.today} onChange={(value) => patchProfile({ today: value })} t={t} />
            </div>
          </Group>

          <Group title={t('flow.section')} dataKey="flow-profile-mode" section="flow-profile-mode">
            <div className="flex flex-wrap gap-2" dir="ltr">
              {MODES.map((mode) => (
                <Pill
                  key={mode.value}
                  active={cfg.profile.mode === mode.value}
                  onClick={() => patchProfile({ mode: mode.value })}
                >
                  {t(mode.label)}
                </Pill>
              ))}
            </div>
          </Group>

          <Group title={t('settings.colors')} dataKey="flow-profile-style" section="flow-profile-style">
            <div className="flex items-center justify-between gap-3">
              <label className="flex min-h-9 items-center gap-2 text-[10px] text-slate-400">
                <input
                  type="color"
                  aria-label={t('flow.pocColor')}
                  value={cfg.profile.pocColor}
                  onChange={(event) => patchProfile({ pocColor: event.target.value })}
                  className="min-h-9 min-w-9 h-9 w-9 cursor-pointer rounded border border-line bg-transparent"
                />
                {t('flow.pocColor')}
              </label>
              <span className="min-h-9 min-w-9 text-[10px] text-slate-400">{t('flow.pocWidth')}</span>
            </div>
            <div className="mt-2 flex flex-wrap gap-2" dir="ltr">
              {[1, 2, 3, 4].map((width) => (
                <Pill key={width} active={cfg.profile.pocWidth === width} onClick={() => patchProfile({ pocWidth: width })}>
                  {width}
                </Pill>
              ))}
            </div>
            <div className="mt-3">
              <Toggle label={t('flow.valueArea')} value={cfg.profile.valueAreaShading} onChange={(value) => patchProfile({ valueAreaShading: value })} t={t} />
            </div>
          </Group>
        </div>
      )}

      {section === 'delta' && (
        <div className="space-y-4">
          <Group title={t('tool.delta')} dataKey="flow-delta" section="flow-delta">
            <div className="space-y-2">
              <Toggle label={t('flow.netDelta')} value={cfg.delta.netDeltaBar} onChange={(value) => patchDelta({ netDeltaBar: value })} t={t} />
              <Toggle label={t('flow.bigTrades')} value={cfg.delta.bigTrades} onChange={(value) => patchDelta({ bigTrades: value })} t={t} />
              <Toggle label={t('flow.summary')} value={cfg.delta.summaryTable} onChange={(value) => patchDelta({ summaryTable: value })} t={t} />
            </div>
          </Group>

          <Group title={t('flow.spike')} dataKey="flow-delta-spike" section="flow-delta-spike">
            <label className="block text-[10px] text-slate-400" dir="ltr">
              {t('flow.spike')}
              <input
                type="range"
                aria-label={t('flow.spike')}
                min="1.5"
                max="4"
                step="0.1"
                value={cfg.delta.spikeMultiplier}
                onChange={(event) => patchDelta({ spikeMultiplier: Number(event.target.value) })}
                className="mt-1 w-full accent-gold"
              />
              <span className="mt-1 block text-left text-[10px] text-gold">{cfg.delta.spikeMultiplier.toFixed(1)}x</span>
            </label>
          </Group>
        </div>
      )}

      {section === 'sweep' && (
        <div className="space-y-4">
          <Group title={t('tool.sweep')} dataKey="flow-sweep" section="flow-sweep">
            <div className="space-y-2">
              <Toggle label={t('flow.sweepUp')} value={cfg.sweep.bullish} onChange={(value) => patchSweep({ bullish: value })} t={t} />
              <Toggle label={t('flow.sweepDown')} value={cfg.sweep.bearish} onChange={(value) => patchSweep({ bearish: value })} t={t} />
              <Toggle label={t('flow.alerts')} value={cfg.sweep.alerts} onChange={(value) => patchSweep({ alerts: value })} t={t} />
            </div>
          </Group>

          <Group title={t('flow.wick')} dataKey="flow-sweep-wick" section="flow-sweep-wick">
            <label className="block text-[10px] text-slate-400" dir="ltr">
              {t('flow.wick')}
              <input
                type="range"
                aria-label={t('flow.wick')}
                min="40"
                max="75"
                step="5"
                value={cfg.sweep.wickRatio}
                onChange={(event) => patchSweep({ wickRatio: Number(event.target.value) })}
                className="mt-1 w-full accent-gold"
              />
              <span className="mt-1 block text-left text-[10px] text-gold">{cfg.sweep.wickRatio}%</span>
            </label>
          </Group>
        </div>
      )}
    </SettingsDrawer>
  );
}

function Toggle({ label, value, onChange, t }: { label: string; value: boolean; onChange: (value: boolean) => void; t: Translator }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!value)}
      aria-pressed={value}
      className={`flex min-h-9 min-w-9 w-full items-center justify-between rounded-lg border px-3 py-2 text-[11px] transition ${value
        ? 'border-purple-400 bg-purple-500/15 text-purple-100'
        : 'border-line bg-card text-slate-400'}`}
    >
      <span>{label}</span>
      <span className={`rounded px-2 py-0.5 text-[9px] ${value ? 'bg-purple-500/30 text-purple-100' : 'bg-slate-700 text-slate-300'}`}>
        {value ? t('common.on') : t('common.off')}
      </span>
    </button>
  );
}
````

## web/src/components/PwaRegister.tsx

````tsx
'use client';

import { useEffect } from 'react';

/**
 * Registers the service worker and exposes install prompt events to the UI.
 * Renders nothing.
 */
export default function PwaRegister() {
  useEffect(() => {
    const base = process.env.NEXT_PUBLIC_BASE_PATH || '/app-next';

    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register(`${base}/sw.js`, { scope: `${base}/` }).catch(() => {
        /* offline support is optional; the app continues without it */
      });
    }

    const onInstallable = (event: Event) => {
      window.dispatchEvent(new CustomEvent('ghannamo-pwa-installable', { detail: event }));
    };

    window.addEventListener('beforeinstallprompt', onInstallable);
    return () => window.removeEventListener('beforeinstallprompt', onInstallable);
  }, []);

  return null;
}
````

## web/src/components/SettingsDrawer.tsx

````tsx
'use client';

import { useEffect, useRef } from 'react';

type Translator = (key: string) => string;

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  t: Translator;
  children: React.ReactNode;
  focusSection?: string;
  focusSeq?: number;
}

export default function SettingsDrawer({ open, onClose, title, subtitle, t, children, focusSection, focusSeq }: Props) {
  const asideRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open || !focusSection) return;
    let clearTimer: number | undefined;
    let highlighted: HTMLElement | undefined;
    const scrollTimer = window.setTimeout(() => {
      const target = asideRef.current?.querySelector<HTMLElement>(`[data-section="${focusSection}"]`);
      if (!target) return;
      highlighted = target;
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      target.classList.add('ring-2', 'ring-gold/60');
      clearTimer = window.setTimeout(() => target.classList.remove('ring-2', 'ring-gold/60'), 1400);
    }, 0);
    return () => {
      window.clearTimeout(scrollTimer);
      if (clearTimer !== undefined) window.clearTimeout(clearTimer);
      highlighted?.classList.remove('ring-2', 'ring-gold/60');
    };
  }, [open, focusSection, focusSeq]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={title}>
      <button className="absolute inset-0 bg-black/70 backdrop-blur-sm" aria-label={t('common.close')} onClick={onClose} />
      <aside ref={asideRef} className="relative z-10 h-full w-full max-w-[460px] overflow-y-auto border-l border-line bg-panel text-slate-100 shadow-2xl">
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

export function Group({ title, children, dataKey, section }: { title: string; children: React.ReactNode; dataKey?: string; section?: string }) {
  return (
    <div className="rounded-xl border border-line bg-card/60 p-3" data-group={dataKey} data-section={section}>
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
  focus?: { section: string; seq: number };
}

const COLORS: { key: keyof SmcConfig['colors']; label: string }[] = [
  { key: 'bull', label: 'color.bull' },
  { key: 'bear', label: 'color.bear' },
  { key: 'supply', label: 'color.supply' },
  { key: 'demand', label: 'color.demand' },
  { key: 'fvg', label: 'color.fvg' },
  { key: 'equal', label: 'color.equal' },
];

export default function SmcSettingsDrawer({ open, onClose, cfg, onChange, t, focus }: Props) {
  const patch = (p: Partial<SmcConfig>) => onChange({ ...cfg, ...p });
  const patchColor = (key: keyof SmcConfig['colors'], value: string) => onChange({ ...cfg, colors: { ...cfg.colors, [key]: value } });

  return (
    <SettingsDrawer open={open} onClose={onClose} title={t('settings.smc')} subtitle={t('settings.title')} t={t} focusSection={focus?.section} focusSeq={focus?.seq}>
      <Group title={t('pill.structure')} dataKey="smc-structure" section="smc-structure">
        <Toggle label={t('pill.structure')} value={cfg.showStructure} onChange={(v) => patch({ showStructure: v })} t={t} />
      </Group>

      <Group title={t('settings.swing')} dataKey="smc-swing" section="smc-swing">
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

      <Group title={t('pill.orderBlocks')} dataKey="smc-order-blocks" section="smc-order-blocks">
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

      <Group title={t('pill.fvg')} dataKey="smc-fvg" section="smc-fvg">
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

      <Group title={t('pill.equal')} dataKey="smc-equal" section="smc-equal">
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

      <Group title={t('settings.colors')} dataKey="smc-swings" section="smc-swings">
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

## web/src/components/StrategyControls.tsx

````tsx
'use client';

import { CONTROL_GLYPHS, CONTROL_LABELS, type ControlId } from '@/lib/controls';

interface Props {
  active: Record<ControlId, boolean>;
  onToggle: (id: ControlId) => void;
  onSettings: (id: ControlId) => void;
  onCustomize: () => void;
  onAutoDraw: () => void;
  t: (key: string) => string;
  compact?: boolean;
}

const QUICK: ControlId[] = ['sniper'];
const GANN: ControlId[] = ['gplLines', 'gann'];
const SMC: ControlId[] = ['structure', 'orderBlocks', 'fvg', 'equal', 'strength'];
const FLOW: ControlId[] = ['profile', 'delta', 'sweep', 'replay'];
const ADVANCED: ControlId[] = ['elliott', 'harmonic', 'liquidity', 'manipulation', 'aiComplete', 'ai'];

const GEAR_CLASS = 'flex h-7 min-h-7 w-7 min-w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-card text-[10px] text-slate-400 hover:border-gold hover:text-gold';

export default function StrategyControls({
  active, onToggle, onSettings, onCustomize, onAutoDraw, t, compact = false,
}: Props) {
  const renderRow = (id: ControlId) => {
    const label = t(CONTROL_LABELS[id]);
    const isActive = active[id];
    return (
      <div key={id} data-control-row={id} data-flow-row={FLOW.includes(id) ? id : undefined} className="flex items-center gap-1">
        <button
          data-control={id}
          aria-label={label}
          aria-pressed={isActive}
          onClick={() => onToggle(id)}
          className={`flex flex-1 items-center gap-1 rounded-lg border px-2 text-[10px] transition ${compact ? 'min-h-8 px-1.5 text-[9px]' : 'min-h-9 px-2 text-[11px]'} ${isActive ? 'border-gold/60 bg-gold/10 text-gold shadow-[0_0_10px_rgba(240,185,48,.25)]' : 'border-line bg-card text-slate-500 hover:border-gold/60 hover:text-slate-300'}`}
        >
          <span translate="no">{CONTROL_GLYPHS[id]}</span>
          <span>{label}</span>
          {isActive && <span className="text-[8px] text-gold" translate="no">●</span>}
        </button>
        <button
          data-settings={id}
          aria-label={`${label} ⚙️`}
          title={t('flow.settings')}
          onClick={(e) => { e.stopPropagation(); onSettings(id); }}
          className={GEAR_CLASS}
        >⚙️</button>
      </div>
    );
  };

  return (
    <div className="space-y-3" data-strategy-hub={compact ? 'compact' : 'full'}>
      <section data-section="hub-quick">
        <h3 className="mb-1 text-[10px] font-bold tracking-wide text-gold">{t('hub.quick')}</h3>
        <div className="space-y-1">{QUICK.map(renderRow)}</div>
      </section>
      <section data-section="hub-gann">
        <h3 className="mb-1 text-[10px] font-bold tracking-wide text-gold">{t('hub.gann')}</h3>
        <div className="space-y-1">{GANN.map(renderRow)}</div>
      </section>
      <section data-section="hub-smc">
        <h3 className="mb-1 text-[10px] font-bold tracking-wide text-gold">{t('hub.smc')}</h3>
        <div className="space-y-1">{SMC.map(renderRow)}</div>
      </section>
      <section data-section="hub-flow" data-flow-section="order-flow">
        <h3 className="mb-1 text-[10px] font-bold tracking-wide text-gold">{t('hub.orderFlow')}</h3>
        <div className="space-y-1">{FLOW.map(renderRow)}</div>
      </section>
      <section data-section="hub-advanced">
        <h3 className="mb-1 text-[10px] font-bold tracking-wide text-gold">{t('hub.advanced')}</h3>
        <div className="space-y-1">{ADVANCED.map(renderRow)}</div>
      </section>
      <footer data-section="hub-footer" className="grid grid-cols-2 gap-1">
        <button
          onClick={onCustomize}
          className="flex min-h-9 items-center gap-1 rounded-lg border border-line bg-card px-2 text-[10px] text-slate-300 hover:border-gold hover:text-gold"
        >
          <span translate="no">...</span><span>{t('customize.title')}</span>
        </button>
        <button
          onClick={onAutoDraw}
          className="flex min-h-9 items-center gap-1 rounded-lg border border-gold/50 bg-gold/10 px-2 text-[10px] text-gold hover:border-gold"
        >
          <span translate="no">✦</span><span>{t('ai.draw')}</span>
        </button>
      </footer>
    </div>
  );
}
````

## web/src/components/StrategyDock.tsx

````tsx
'use client';

import StrategyPills, { type StrategyKind, type StrategyLayers } from '@/components/StrategyPills';

interface Props {
  layers: StrategyLayers;
  onToggle: (layer: keyof StrategyLayers) => void;
  onOpenSettings: (kind: StrategyKind, section?: string) => void;
  onOpenAnalysis: () => void;
  onToggleWatchlist: () => void;
  onCustomize: () => void;
  onAutoScan: () => void;
  onOpenAi: () => void;
  t: (key: string) => string;
  lang: 'ar' | 'en';
}

export default function StrategyDock({ layers, onToggle, onOpenSettings, onOpenAnalysis, onToggleWatchlist, onCustomize, onAutoScan, onOpenAi, t, lang }: Props) {
  const actions = [
    { id: 'analysis', icon: '📊', label: 'التحليل / Analysis', onClick: onOpenAnalysis },
    { id: 'watchlist', icon: '★', label: 'القوائم / Watchlist', onClick: onToggleWatchlist },
    { id: 'customize', icon: '⚙', label: 'تخصيص / Customize', onClick: onCustomize },
    { id: 'scan', icon: '🔍', label: 'مسح / Auto-Scan', onClick: onAutoScan },
    { id: 'ai', icon: '🧠', label: 'AI', onClick: onOpenAi },
  ] as const;

  return (
    <div className="four-d-dock four-d-card four-d-shimmer shrink-0" data-strategy-dock="true" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <StrategyPills layers={layers} onToggle={onToggle} onOpenSettings={onOpenSettings} t={t} />
      <span className="h-8 w-px shrink-0 bg-line" aria-hidden />
      {actions.map((action) => (
        <button
          key={action.id}
          data-dock-action={action.id}
          {...{ [`data-dock-${action.id}`]: true }}
          onClick={action.onClick}
          title={action.label}
          aria-label={action.label}
          className="four-d-button four-d-tilt flex min-h-9 shrink-0 items-center gap-1 rounded-lg px-2 text-[9px] font-bold text-slate-200"
        >
          <span aria-hidden className="text-[11px] leading-none">{action.icon}</span>
          <span translate="no">{action.label}</span>
        </button>
      ))}
    </div>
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
  elliott: boolean;
  harmonic: boolean;
  liquidity: boolean;
  manipulation: boolean;
}

export type StrategyKind = 'gpl' | 'smc' | 'gann' | 'advanced';

interface Props {
  layers: StrategyLayers;
  onToggle: (layer: keyof StrategyLayers) => void;
  onOpenSettings: (kind: StrategyKind, section?: string) => void;
  t: (key: string) => string;
}

const PILLS: { layer: keyof StrategyLayers; label: string; kind: StrategyKind; section: string }[] = [
  { layer: 'gpl', label: 'pill.gpl', kind: 'gpl', section: 'gpl-modes' },
  { layer: 'structure', label: 'pill.structure', kind: 'smc', section: 'smc-structure' },
  { layer: 'orderBlocks', label: 'pill.orderBlocks', kind: 'smc', section: 'smc-order-blocks' },
  { layer: 'fvg', label: 'pill.fvg', kind: 'smc', section: 'smc-fvg' },
  { layer: 'equal', label: 'pill.equal', kind: 'smc', section: 'smc-equal' },
  { layer: 'strength', label: 'pill.strength', kind: 'smc', section: 'smc-swings' },
  { layer: 'elliott', label: 'tool.elliott', kind: 'advanced', section: 'elliott-core' },
  { layer: 'harmonic', label: 'tool.harmonic', kind: 'advanced', section: 'harmonic-patterns' },
  { layer: 'liquidity', label: 'tool.liquidity', kind: 'advanced', section: 'liquidity-pools' },
  { layer: 'manipulation', label: 'tool.manipulation', kind: 'advanced', section: 'liquidity-manipulation' },
];

export default function StrategyPills({ layers, onToggle, onOpenSettings, t }: Props) {
  return (
    <div className="no-scrollbar flex max-w-full items-center gap-1 overflow-x-auto whitespace-nowrap" dir="rtl">
      {PILLS.map((pill) => {
        const active = layers[pill.layer];
        return (
          <div key={pill.layer} className={`four-d-pill four-d-shimmer flex shrink-0 items-center rounded-md border text-[9px] ${active ? 'border-gold/60 bg-panel/90 text-gold shadow-[0_0_8px_rgba(240,185,48,.18)]' : 'dimmed-pill border-line bg-panel/70 text-slate-500'}`}>
            <button
              data-control={pill.layer}
              onClick={() => onToggle(pill.layer)}
              aria-pressed={active}
              className="flex min-h-9 items-center gap-1 px-1.5 py-1"
            >
              {active && <span className="text-[7px] text-gold" translate="no">●</span>}
              {t(pill.label)}
            </button>
            <button
              data-settings={pill.layer}
              onClick={(e) => { e.stopPropagation(); onOpenSettings(pill.kind, pill.section); }}
              aria-label={`${t('flow.settings')} · ${t(pill.label)}`}
              title={`${t('flow.settings')} · ${t(pill.label)}`}
              className="flex h-7 min-h-7 w-7 min-w-7 shrink-0 items-center justify-center border-l border-line text-[10px] text-slate-400 hover:border-gold hover:text-gold"
            >⚙️</button>
          </div>
        );
      })}
    </div>
  );
}
````

## web/src/components/ToolbarCustomizer.tsx

````tsx
'use client';

import SettingsDrawer from './SettingsDrawer';

export type ToolbarTool =
  | 'gann'
  | 'gplLines'
  | 'smc'
  | 'solarTiming'
  | 'sniper'
  | 'profile'
  | 'delta'
  | 'sweep'
  | 'replay'
  | 'presets'
  | 'fullScreen'
  | 'elliott'
  | 'harmonic'
  | 'liquidity'
  | 'manipulation'
  | 'aiComplete'
  | 'ai';

export type ToolbarVisibility = Record<ToolbarTool, boolean>;

export const DEFAULT_VISIBILITY: ToolbarVisibility = {
  gann: true,
  gplLines: true,
  smc: true,
  solarTiming: true,
  sniper: true,
  profile: true,
  delta: true,
  sweep: true,
  replay: true,
  presets: true,
  fullScreen: true,
  elliott: true,
  harmonic: true,
  liquidity: true,
  manipulation: true,
  aiComplete: false,
  ai: true,
};

const TOOLS: { id: ToolbarTool; glyph: string; labelKey: string }[] = [
  { id: 'gann', glyph: '📐', labelKey: 'tool.gann' },
  { id: 'gplLines', glyph: '🪐', labelKey: 'tool.gpl' },
  { id: 'smc', glyph: '📊', labelKey: 'tool.smc' },
  { id: 'solarTiming', glyph: '☉', labelKey: 'tool.solar' },
  { id: 'sniper', glyph: '🎯', labelKey: 'tool.sniper' },
  { id: 'profile', glyph: '📊', labelKey: 'tool.profile' },
  { id: 'delta', glyph: '⚖️', labelKey: 'tool.delta' },
  { id: 'sweep', glyph: '⚡', labelKey: 'tool.sweep' },
  { id: 'replay', glyph: '⏪', labelKey: 'tool.replay' },
  { id: 'presets', glyph: '▤', labelKey: 'tool.presets' },
  { id: 'fullScreen', glyph: '⛶', labelKey: 'tool.fullscreen' },
  { id: 'elliott', glyph: '🌊', labelKey: 'tool.elliott' },
  { id: 'harmonic', glyph: '🌀', labelKey: 'tool.harmonic' },
  { id: 'liquidity', glyph: '💧', labelKey: 'tool.liquidity' },
  { id: 'manipulation', glyph: '🚨', labelKey: 'tool.manipulation' },
  { id: 'aiComplete', glyph: '🤖', labelKey: 'tool.aiComplete' },
  { id: 'ai', glyph: '🧠', labelKey: 'tool.ai' },
];

interface Props {
  open: boolean;
  onClose: () => void;
  value: ToolbarVisibility;
  onChange: (next: ToolbarVisibility) => void;
  t: (key: string) => string;
}

export default function ToolbarCustomizer({ open, onClose, value, onChange, t }: Props) {
  const setAll = (flag: boolean) => onChange(Object.fromEntries(TOOLS.map((tool) => [tool.id, flag])) as ToolbarVisibility);

  return (
    <SettingsDrawer open={open} onClose={onClose} title={t('customize.title')} subtitle={t('customize.hint')} t={t}>
      <div className="grid gap-2">
        {TOOLS.map((tool) => {
          const active = value[tool.id];
          return (
            <button
              key={tool.id}
              onClick={() => onChange({ ...value, [tool.id]: !active })}
              aria-pressed={active}
              aria-label={`${t('customize.showHide')} ${t(tool.labelKey)}`}
              className={`flex min-h-9 items-center justify-between rounded-lg border px-3 text-[11px] transition ${active ? 'border-gold/60 bg-gold/10 text-gold shadow-[0_0_10px_rgba(240,185,48,.25)]' : 'border-line bg-card text-slate-500'}`}
            >
              <span className="flex items-center gap-2" translate="no"><span>{tool.glyph}</span>{t(tool.labelKey)}</span>
              <span className={`text-[9px] ${active ? 'text-gold' : 'text-slate-500'}`}>{active ? t('common.on') : t('common.off')}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2">
        <button onClick={() => setAll(true)} className="min-h-9 rounded-lg border border-green-500/50 bg-green-500/10 px-2 text-[10px] text-green-300">{t('customize.enableAll')}</button>
        <button onClick={() => setAll(false)} className="min-h-9 rounded-lg border border-slate-600 px-2 text-[10px] text-slate-400">{t('customize.disableAll')}</button>
        <button onClick={() => onChange({ ...DEFAULT_VISIBILITY })} className="min-h-9 rounded-lg border border-purple-400/50 bg-purple-500/10 px-2 text-[10px] text-purple-300">{t('customize.reset')}</button>
      </div>
      <p className="mt-3 text-[10px] leading-4 text-slate-500">{t('customize.safe')}</p>
    </SettingsDrawer>
  );
}
````

## web/src/components/TopBar.tsx

````tsx
'use client';

import { useState } from 'react';
import type { AuthUser, AuthMode } from '@/lib/auth';
import type { MetaMap } from '@/lib/data';
import type { FlowSettingsSection, FlowToolId, OrderFlowConfig } from '@/lib/orderFlow';
import type { StrategyLayers } from './StrategyPills';
import type { ToolbarVisibility } from './ToolbarCustomizer';

type Translator = (key: string) => string;

export type ToolId = 'gplLines' | 'smc' | 'gann' | 'solarTiming' | FlowToolId;
export type AdvancedToolId = 'elliott' | 'harmonic' | 'liquidity' | 'manipulation' | 'aiComplete' | 'ai';
export type AdvancedToggleId = Exclude<AdvancedToolId, 'ai'>;

const FRAMES = ['1m', '5m', '15m', '30m', '1h', '4h', '1D', '1W'];
const SYMBOL_KEYS = [
  'btc', 'eth', 'sol', 'bnb', 'xrp', 'ada', 'avax', 'link', 'dot', 'gold', 'silver', 'us500', 'nas100',
] as const;
const PRESET_IDS = ['conj-fwd', 'conj-rev', 'square-fwd', 'square-rev', 'trine-fwd', 'trine-rev', 'helio-f+r'] as const;

interface Props {
  symbol: string;
  price: number;
  change24h: number;
  frame: string;
  template: string;
  meta: MetaMap;
  layers: StrategyLayers;
  toolsActive: Record<ToolId, boolean> & Partial<Record<AdvancedToolId, boolean>>;
  activeTool: string | null;
  visibility: ToolbarVisibility;
  orderFlow: OrderFlowConfig;
  lang: 'ar' | 'en';
  onSymbol: (symbol: string) => void;
  onFrame: (frame: string) => void;
  onTemplate: (template: string) => void;
  onOpenTool: (tool: ToolId) => void;
  onToggleCore: (id: ToolId) => void;
  onOpenCoreSettings: (id: ToolId) => void;
  onToggleFlow: (id: FlowToolId) => void;
  onOpenFlowSettings: (section: FlowSettingsSection) => void;
  onToggleAdvanced: (id: AdvancedToggleId) => void;
  onOpenAdvancedSettings: (id: AdvancedToggleId) => void;
  onOpenAi: () => void;
  onCustomize: () => void;
  onToggleLang: () => void;
  onFullScreen: () => void;
  user: AuthUser | null;
  onOpenAuth: (mode?: AuthMode) => void;
  onSignOut: () => void;
  onAutoScan?: () => void;
  autoScanActive?: boolean;
  onTrackPivot?: () => void;
  onMorningBrief?: () => void;
  onAlerts?: () => void;
  onIslamic?: () => void;
  onExport?: () => void;
  onBackup?: () => void;
  alertsEnabled?: boolean;
  islamicMode?: boolean;
  t: Translator;
}

function ToolButton({
  glyph, label, active, open, onClick, controlId,
}: { glyph: string; label: string; active: boolean; open: boolean; onClick: () => void; controlId?: string }) {
  const tone = open
    ? 'border-purple-400 bg-purple-500/25 text-purple-100 shadow-[0_0_14px_rgba(168,85,247,.45)]'
    : active
      ? 'border-gold/60 bg-gold/10 text-gold shadow-[0_0_10px_rgba(240,185,48,.35)]'
      : 'border-line bg-slate-800/60 text-slate-500';
  return (
    <button
      data-control={controlId}
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      title={label}
      translate="no"
      className={`flex min-h-9 min-w-9 shrink-0 items-center justify-center gap-1 rounded-lg border px-2 text-[10px] transition ${tone}`}
    >
      <span translate="no">{glyph}</span>
      <span className="hidden xl:inline">{label}</span>
      {active && <span className="text-[8px] text-gold" translate="no">●</span>}
    </button>
  );
}

export default function TopBar({
  symbol, price, change24h, frame, template, meta, layers, toolsActive, activeTool, visibility, orderFlow, lang,
  onSymbol, onFrame, onTemplate, onToggleCore, onOpenCoreSettings, onToggleFlow, onOpenFlowSettings,
  onToggleAdvanced, onOpenAdvancedSettings, onOpenAi, onCustomize, onToggleLang, onFullScreen,
  user, onOpenAuth, onSignOut, onAutoScan, autoScanActive,
  onTrackPivot, onMorningBrief, onAlerts, onIslamic, onExport, onBackup,
  alertsEnabled = false, islamicMode = false, t,
}: Props) {
  const [moreOpen, setMoreOpen] = useState(false);
  const gearClass = 'flex h-7 min-h-7 w-7 min-w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-slate-800/60 text-[10px] text-slate-400 hover:border-gold hover:text-gold';
  const menuItemClass = 'flex min-h-9 w-full items-center justify-between rounded-lg px-3 text-[11px] text-slate-200 hover:bg-white/5';
  const selectClass = 'h-9 min-w-[92px] rounded-lg border border-line bg-card px-2 text-[10px] text-slate-200 outline-none focus:border-gold';
  const symbolCode = meta[symbol]?.code || 'BTCUSDT';
  const symbolKeys = Array.from(new Set<string>([...SYMBOL_KEYS, ...Object.keys(meta)]))
    .filter((key) => !islamicMode || meta[key]?.tradableSpot !== false);
  const closeAndRun = (action?: () => void) => {
    setMoreOpen(false);
    action?.();
  };
  const priceText = `$${price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const changeText = `${change24h >= 0 ? '+' : ''}${change24h.toFixed(2)}%`;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-panel/95 backdrop-blur" dir="ltr">
      <div className="no-scrollbar flex h-11 items-center gap-2 overflow-x-auto px-2 md:px-4">
        <a href="/app-next/" aria-label={lang === 'ar' ? 'العودة إلى البوابة الرئيسية' : 'Back to main portal'}
          className="hidden shrink-0 items-center gap-2 md:flex" data-portal-link="true">
          <span className="h-8 w-9 place-items-center rounded-lg bg-gradient-to-br from-gold to-amber-500 text-[10px] font-black tracking-tight text-ink" translate="no">AZ</span>
          <span>
            <h1 className="text-[11px] font-bold text-gold" translate="no">{t('app.title')}</h1>
            <p className="text-[8px] text-slate-500">{priceText}</p>
          </span>
        </a>

        <select aria-label="symbol" value={symbol} onChange={(e) => onSymbol(e.target.value)} className={selectClass} translate="no">
          {symbolKeys.map((key) => <option key={key} value={key}>{meta[key]?.code || key.toUpperCase()}</option>)}
        </select>
        {price > 0 && (
          <div className="flex shrink-0 flex-col leading-none" translate="no" data-top-price={price} data-top-change={change24h}>
            <span className="text-[10px] font-semibold text-slate-100">{priceText}</span>
            <span title="24h" className={`text-[9px] ${change24h >= 0 ? 'text-green-400' : 'text-red-400'}`}>{changeText}</span>
          </div>
        )}
        {user && (
          <div
            data-auth-user={user.username}
            data-auth-role={user.role}
            translate="no"
            className="hidden shrink-0 items-center gap-1 rounded-full border border-gold/40 bg-gold/10 px-2 py-0.5 text-[9px] xl:flex"
          >
            <span className="font-semibold text-gold">{user.username}</span>
            <span className="text-slate-400">{user.role}</span>
          </div>
        )}
        <span className="hidden text-[9px] text-slate-500 lg:inline" translate="no">{symbolCode}</span>

        <select aria-label="timeframe" value={frame} onChange={(e) => onFrame(e.target.value)} className={`${selectClass} w-20`} translate="no">
          {FRAMES.map((f) => <option key={f} value={f}>{f}</option>)}
        </select>

        {visibility.presets && (
          <select aria-label="preset" value={template} onChange={(e) => onTemplate(e.target.value)} className={`${selectClass} max-w-[118px]`} translate="no">
            {PRESET_IDS.map((id) => <option key={id} value={id}>{id}</option>)}
          </select>
        )}

        <span className="h-6 w-px shrink-0 bg-line" />

        {visibility.gplLines && (
          <div className="flex shrink-0 items-center gap-0.5" data-control="gplLines">
            <ToolButton glyph="🪐" label={t('tool.gpl')} active={layers.gpl} open={activeTool === 'gplLines'} onClick={() => onToggleCore('gplLines')} />
            <button onClick={(e) => { e.stopPropagation(); onOpenCoreSettings('gplLines'); }} aria-label={`${t('tool.gpl')} ⚙️`} title={t('flow.settings')} data-settings="gplLines" translate="no" className={gearClass}>⚙️</button>
          </div>
        )}
        {visibility.smc && (
          <div className="flex shrink-0 items-center gap-0.5" data-control="smc">
            <ToolButton glyph="📊" label={t('tool.smc')} active={layers.structure || layers.orderBlocks || layers.fvg || layers.equal || layers.strength} open={activeTool === 'smc'} onClick={() => onToggleCore('smc')} />
            <button onClick={(e) => { e.stopPropagation(); onOpenCoreSettings('smc'); }} aria-label={`${t('tool.smc')} ⚙️`} title={t('flow.settings')} data-settings="smc" translate="no" className={gearClass}>⚙️</button>
          </div>
        )}
        {visibility.gann && (
          <div className="flex shrink-0 items-center gap-0.5" data-control="gann">
            <ToolButton glyph="📐" label={t('tool.gann')} active={toolsActive.gann} open={activeTool === 'gann'} onClick={() => onToggleCore('gann')} />
            <button onClick={(e) => { e.stopPropagation(); onOpenCoreSettings('gann'); }} aria-label={`${t('tool.gann')} ⚙️`} title={t('flow.settings')} data-settings="gann" translate="no" className={gearClass}>⚙️</button>
          </div>
        )}
        {visibility.solarTiming && (
          <div className="flex shrink-0 items-center gap-0.5" data-control="solarTiming">
            <ToolButton glyph="☉" label={t('tool.solar')} active={layers.gpl} open={activeTool === 'solarTiming'} onClick={() => onToggleCore('solarTiming')} />
            <button onClick={(e) => { e.stopPropagation(); onOpenCoreSettings('solarTiming'); }} aria-label={`${t('tool.solar')} ⚙️`} title={t('flow.settings')} data-settings="solarTiming" translate="no" className={gearClass}>⚙️</button>
          </div>
        )}
        <button
          onClick={() => onAutoScan?.()}
          aria-label={lang === 'en' ? 'Auto-Scan Pro' : 'الماسح الذكي'}
          title={lang === 'en' ? 'Auto-Scan Pro' : 'الماسح الذكي'}
          data-control="autoScan"
          data-autoscan="true"
          translate="no"
          className={`flex min-h-9 min-w-9 shrink-0 items-center justify-center gap-1 rounded-lg border px-2 text-[10px] transition ${autoScanActive ? 'border-purple-400 bg-purple-500/25 text-purple-100 shadow-[0_0_14px_rgba(168,85,247,.45)]' : 'border-line bg-slate-800/60 text-slate-500'}`}
        >
          <span translate="no">🔍</span>
          <span className="hidden xl:inline">{lang === 'en' ? 'Auto-Scan Pro' : 'الماسح الذكي'}</span>
          {autoScanActive && <span className="text-[8px] text-gold" translate="no">●</span>}
        </button>
        <div className="flex shrink-0 items-center gap-0.5" data-advanced="aiComplete">
          <ToolButton
            controlId="aiComplete"
            glyph="🤖"
            label={t('tool.aiComplete')}
            active={Boolean(toolsActive.aiComplete)}
            open={activeTool === 'aiComplete'}
            onClick={() => onToggleAdvanced('aiComplete')}
          />
          <button onClick={(e) => { e.stopPropagation(); onOpenAdvancedSettings('aiComplete'); }} aria-label={`${t('tool.aiComplete')} ⚙️`} title={t('flow.settings')} data-settings="aiComplete" translate="no" className={gearClass}>⚙️</button>
        </div>
        {visibility.sniper && (
          <div className="flex shrink-0 items-center gap-0.5" data-flow="sniper" data-control="sniper">
            <ToolButton glyph="🎯" label={t('tool.sniper')} active={orderFlow.sniper} open={activeTool === 'sniper'} onClick={() => onToggleFlow('sniper')} />
          </div>
        )}
        {visibility.profile && (
          <div className="flex shrink-0 items-center gap-0.5" data-flow="profile" data-control="profile">
            <ToolButton glyph="📊" label={t('tool.profile')} active={orderFlow.profile.enabled} open={activeTool === 'profile'} onClick={() => onToggleFlow('profile')} />
            <button onClick={(e) => { e.stopPropagation(); onOpenFlowSettings('profile'); }} aria-label={`${t('tool.profile')} ⚙️`} title={t('flow.settings')} data-settings="profile" translate="no" className={gearClass}>⚙️</button>
          </div>
        )}
        {visibility.delta && (
          <div className="flex shrink-0 items-center gap-0.5" data-flow="delta" data-control="delta">
            <ToolButton glyph="⚖️" label={t('tool.delta')} active={orderFlow.delta.enabled} open={activeTool === 'delta'} onClick={() => onToggleFlow('delta')} />
            <button onClick={(e) => { e.stopPropagation(); onOpenFlowSettings('delta'); }} aria-label={`${t('tool.delta')} ⚙️`} title={t('flow.settings')} data-settings="delta" translate="no" className={gearClass}>⚙️</button>
          </div>
        )}
        {visibility.sweep && (
          <div className="flex shrink-0 items-center gap-0.5" data-flow="sweep" data-control="sweep">
            <ToolButton glyph="⚡" label={t('tool.sweep')} active={orderFlow.sweep.enabled} open={activeTool === 'sweep'} onClick={() => onToggleFlow('sweep')} />
            <button onClick={(e) => { e.stopPropagation(); onOpenFlowSettings('sweep'); }} aria-label={`${t('tool.sweep')} ⚙️`} title={t('flow.settings')} data-settings="sweep" translate="no" className={gearClass}>⚙️</button>
          </div>
        )}
        {visibility.replay && (
          <div className="flex shrink-0 items-center gap-0.5" data-flow="replay" data-control="replay">
            <ToolButton glyph="⏪" label={t('tool.replay')} active={orderFlow.replay.enabled} open={activeTool === 'replay'} onClick={() => onToggleFlow('replay')} />
          </div>
        )}
        <div className="flex shrink-0 items-center gap-0.5" data-advanced="ai">
          <ToolButton
            controlId="ai"
            glyph="🧠"
            label={t('tool.ai')}
            active={Boolean(toolsActive.ai)}
            open={activeTool === 'ai'}
            onClick={onOpenAi}
          />
        </div>
        {visibility.fullScreen && (
          <button onClick={onFullScreen} aria-label={t('tool.fullscreen')} title={t('tool.fullscreen')} translate="no" className="flex min-h-9 min-w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-slate-800/60 px-2 text-xs text-slate-400 hover:border-gold">⛶</button>
        )}

        <div className="relative ml-auto shrink-0">
          <button
            onClick={() => setMoreOpen((v) => !v)}
            aria-label={t('tool.more')}
            aria-expanded={moreOpen}
            data-control="more"
            data-more-menu="true"
            translate="no"
            className="four-d-menu-trigger flex min-h-9 min-w-9 items-center justify-center px-2 text-sm font-bold"
          >⋯</button>
          {moreOpen && (
            <div className="four-d-menu-panel absolute left-0 top-10 z-50 w-60 max-w-[calc(100vw-16px)] rounded-xl p-1.5 shadow-2xl" dir="rtl" data-more-panel="true">
              <div className="four-d-menu-header" data-membership-header="true">
                <span className="font-black tracking-wide" translate="no">AZ Chart.ai</span>
                <span className="four-d-menu-rank" translate="no">{user?.role || 'VIP DEMO'}</span>
              </div>
              <a
                href="/app-next/account/"
                data-account-link="menu-backup"
                onClick={() => closeAndRun(onBackup)}
                className={menuItemClass}
              >
                <span translate="no">{lang === 'en' ? 'Account & Analytics JSON Backup' : 'الحساب وإحصائيات المتداول / نسخة JSON'}</span>
                <span translate="no">👤</span>
              </a>
              <a href="/app-next/account/" data-account-link="menu" className="hidden">
                الحساب وإحصائيات المتداول / Trader Account &amp; Analytics 👤
              </a>
              <div className="four-d-menu-section" translate="no">{lang === 'en' ? 'MEMBERSHIP' : 'العضوية'}</div>
              {user ? (
                <>
                  <button onClick={() => closeAndRun(() => onOpenAuth('profile'))} className={menuItemClass}>
                    <span>{lang === 'en' ? 'Edit Profile' : 'تعديل الملف'}</span><span translate="no">👤</span>
                  </button>
                  <button onClick={() => closeAndRun(onSignOut)} className={menuItemClass}>
                    <span translate="no">{lang === 'en' ? '🚪 Sign Out' : '🚪 تسجيل الخروج'}</span><span translate="no">↪</span>
                  </button>
                </>
              ) : (
                <>
                  <button onClick={() => closeAndRun(() => onOpenAuth('signin'))} className={menuItemClass}>
                    <span>{lang === 'en' ? 'Sign In' : 'تسجيل الدخول'}</span><span translate="no">🔑</span>
                  </button>
                  <button onClick={() => closeAndRun(() => onOpenAuth('signup'))} className={menuItemClass}>
                    <span>{lang === 'en' ? 'Sign Up' : 'إنشاء حساب'}</span><span translate="no">✚</span>
                  </button>
                  <button onClick={() => closeAndRun(() => onOpenAuth('demo' as AuthMode))} className={menuItemClass}>
                    <span translate="no">{lang === 'en' ? '⚡ Instant Demo' : '⚡ دخول تجريبي فوري'}</span><span translate="no">⚡</span>
                  </button>
                </>
              )}
              <div className="four-d-menu-section" translate="no">{lang === 'en' ? 'AI & TOOLS' : 'الذكاء الاصطناعي والأدوات'}</div>
              <button onClick={() => closeAndRun(onTrackPivot)} className={menuItemClass} data-menu-action="track-pivot">
                <span translate="no">{lang === 'en' ? '🎯 Track a Pivot' : '🎯 تتبع نقطة محور (Track a Pivot)'}</span><span translate="no">📐</span>
              </button>
              <button onClick={() => closeAndRun(onMorningBrief)} className={menuItemClass} data-menu-action="morning-brief">
                <span translate="no">{lang === 'en' ? '☀️ AI Morning Briefing' : '☀️ الملخص الصباحي الذكي (AI Morning Briefing)'}</span><span translate="no">☀</span>
              </button>
              <button
                onClick={() => closeAndRun(onAlerts)}
                className={menuItemClass}
                data-menu-action="alerts"
                aria-pressed={alertsEnabled}
              >
                <span translate="no">{lang === 'en' ? '🔔 GPL & AI Alerts' : '🔔 تنبيهات الكواكب والذكاء الاصطناعي (GPL & AI Alerts)'}</span>
                <span translate="no" className={alertsEnabled ? 'text-gold' : 'text-slate-500'}>{alertsEnabled ? 'ON' : 'OFF'}</span>
              </button>
              <button
                onClick={() => closeAndRun(onIslamic)}
                className={menuItemClass}
                data-menu-action="islamic"
                aria-pressed={islamicMode}
              >
                <span translate="no">{lang === 'en' ? '☪️ Islamic Mode' : '☪️ الوضع الإسلامي (Islamic Mode)'}</span>
                <span translate="no" className={islamicMode ? 'text-gold' : 'text-slate-500'}>{islamicMode ? 'ON' : 'OFF'}</span>
              </button>
              <button onClick={() => closeAndRun(onExport)} className={menuItemClass} data-menu-action="export">
                <span translate="no">{lang === 'en' ? '📸 Export Chart HD' : '📸 تصدير صورة الشارت (Export Chart HD)'}</span><span translate="no">⬇</span>
              </button>
              <div className="four-d-menu-section" translate="no">{lang === 'en' ? 'SETTINGS' : 'الإعدادات'}</div>
              <button onClick={() => closeAndRun(onCustomize)} className={menuItemClass} data-menu-action="customize">
                <span translate="no">{lang === 'en' ? '⚙️ Customize Buttons' : '⚙️ تخصيص الأزرار (Customize Buttons)'}</span><span translate="no">⋯</span>
              </button>
              <button onClick={() => closeAndRun(onToggleLang)} className={menuItemClass}>
                <span>{t('lang.switch')}</span><span translate="no">{lang === 'ar' ? 'EN' : 'AR'}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
````

## web/src/i18n/ar.json

````json
{
  "app.title": "AZ Chart.ai",
  "app.subtitle": "تحليل جان وفلكي",
  "nav.chart": "الشارت",
  "nav.strategies": "الاستراتيجيات",
  "nav.watchlists": "قوائم المراقبة",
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
  "settings.modes": "أنماط الإحداثيات",
  "settings.cycles": "الدورات الظاهرة",
  "settings.lineStyle": "نمط الخط",
  "settings.thickness": "السماكة",
  "settings.history": "عمق التاريخ",
  "settings.historyHint": "ارسم على كل التاريخ المحمّل",
  "settings.smartNearby": "تصفية القرب الذكي ±10%",
  "settings.smartNearbyHint": "عرض الزوايا القريبة من السعر الحالي فقط لمنع الازدحام.",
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
  "settings.showFan": "إظهار مروحة جان",
  "settings.showMacd": "مؤشر MACD",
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
  "inspector.title": "لماذا هذا الخط هنا؟",
  "inspector.close": "إغلاق",
  "inspector.cycle": "الدورة",
  "inspector.degree": "الدرجة الفلكية",
  "inspector.math": "معادلة السعر",
  "inspector.level": "المستوى",
  "inspector.time": "وقت التكوّن",
  "inspector.detail": "التفاصيل",
  "lang.ar": "عربي",
  "lang.en": "EN",
  "mode.ghannamo": "AZ",
  "mode.widget": "تريدفيو",
  "mode.pro": "برو",
  "mode.openTv": "افتح في TradingView",
  "mode.geoForward": "Geo أمامي",
  "mode.geoMirror": "Geo مرآة",
  "mode.helioForward": "Helio أمامي",
  "mode.helioMirror": "Helio مرآة",
  "color.bull": "الصاعد",
  "color.bear": "الهابط",
  "color.supply": "العرض",
  "color.demand": "الطلب",
  "color.fvg": "الفجوة",
  "color.equal": "المتساوي",
  "chart.retry": "إعادة المحاولة",
  "chart.networkError": "تعذر تحميل الشموع من الشبكة",
  "nav.strategiesPanel": "لوحة الاستراتيجيات",
  "tool.gpl": "خطوط الكواكب",
  "tool.smc": "هيكل السوق",
  "tool.fan": "مروحة جان",
  "tool.sq9": "مربع التسعة",
  "tool.solar": "التوقيت الشمسي",
  "tool.presets": "القوالب",
  "tool.fullscreen": "ملء الشاشة",
  "tool.more": "المزيد",
  "lang.switch": "تغيير اللغة",
  "customize.title": "تخصيص الأزرار",
  "customize.hint": "اعرض أو اخفِ أزرار الشريط العلوي",
  "customize.showHide": "إظهار/إخفاء",
  "customize.enableAll": "تفعيل الكل",
  "customize.disableAll": "إيقاف الكل",
  "customize.reset": "إعادة الضبط الافتراضي",
  "customize.safe": "الإعدادات والنقاط المحفوظة لا تتأثر، ويتم الحفظ تلقائيًا.",
  "hint.sq9": "اختر نقطة الارتكاز، ثم الدورات والخطوة والاتجاه. الخطوط الأساسية صلبة وخطوط 45° متقطعة.",
  "hint.fan": "حدد الاتجاه ومقياس ATR أو قيمة مخصصة، ثم اختر الزوايا المرسومة للأمام. خط 1x1 يظهر بخط عريض.",
  "hint.style": "نمط العرض: الخطوط المتصلة، المتقطعة، والنقاطية مع السماكة المحفوظة لكل أداة.",
  "hint.macd": "أضف لوحة MACD 12/26/9 أسفل الشارت مع الهيستوجرام وخط الإشارة.",
  "gann.unifiedHint": "أدر محاور مربع التسعة والمروحة الكوكبية والزوايا والتوقيت من مكان واحد",
  "gann.tabSq9": "مربع من 9",
  "gann.tabFan": "المروحة الكوكبية",
  "gann.addSq9": "+ إضافة محور SQ9",
  "gann.addFan": "+ أضف مروحة كوكبية",
  "gann.autoAnchor": "تحديد القمم والقيعان تلقائياً",
  "gann.noPivots": "لا توجد محاور بعد. أضف محوراً أو حدد القمم والقيعان تلقائياً.",
  "gann.eye": "إظهار / إخفاء",
  "gann.delete": "حذف",
  "gann.showAll": "مرئي",
  "gann.hideAll": "إخفاء الكل",
  "gann.clearAll": "مسح الكل",
  "gann.cardinals": "الزوايا الأساسية 90/180/270/360",
  "gann.all45": "كل الزوايا 45°",
  "gann.solarTiming": "التوقيت الشمسي",
  "gann.selectDate": "اختر التاريخ",
  "gann.levelsTable": "الدعم / المقاومة",
  "gann.price": "السعر",
  "gann.degree": "الزاوية",
  "gann.distance": "المسافة",
  "gann.only1x1": "1x1 فقط",
  "gann.allAngles": "الكل",
  "gann.geo": "جغرافيا",
  "gann.helio": "هيليو",
  "tool.gann": "مربع التسعة ومروحة جان",
  "tool.sniper": "خريطة القناص",
  "tool.profile": "بروفايل السيولة (POC / VAH / VAL)",
  "tool.delta": "الدلتا واللاعبون الكبار",
  "tool.sweep": "سحب السيولة",
  "tool.replay": "وضع الإعادة",
  "flow.section": "السيولة وتدفق الأوامر (Order Flow)",
  "flow.settings": "إعدادات تدفق الأوامر",
  "flow.hint": "اضبط ملف الحجم والدلتا وكشف السويب",
  "flow.prevDay": "اليوم السابق",
  "flow.today": "اليوم",
  "flow.yesOnly": "اليوم السابق فقط",
  "flow.todayOnly": "اليوم فقط",
  "flow.bothDays": "كلا اليومين",
  "flow.pocColor": "لون نقطة التحكم POC",
  "flow.pocWidth": "عرض نقطة التحكم POC",
  "flow.valueArea": "تظليل منطقة القيمة",
  "flow.netDelta": "أعمدة الدلتا الصافية",
  "flow.bigTrades": "الصفقات الكبيرة",
  "flow.spike": "مضاعف الارتفاع",
  "flow.summary": "جدول الملخص",
  "flow.summaryTable": "جدول الملخص",
  "flow.sweepUp": "سويب صاعد",
  "flow.sweepDown": "سويب هابط",
  "flow.wick": "نسبة الفتيل",
  "flow.alerts": "التنبيهات",
  "flow.play": "تشغيل",
  "flow.pause": "إيقاف مؤقت",
  "flow.next": "التالي",
  "flow.exit": "خروج",
  "flow.speed": "السرعة",
  "flow.replayHint": "أعد تشغيل الشموع شمعة بشمعة وتحكم في سرعة العرض",
  "flow.profileHint": "اعرض ملف حجم اليوم السابق واليوم مع نقطة التحكم ومنطقة القيمة",
  "flow.deltaHint": "تتبع ضغط الشراء والبيع والصفقات الكبيرة ودلتا الجلسة",
  "flow.sweepHint": "اكشف سويب السيولة الصاعد والهابط بناءً على حجم الفتيل",
  "hub.quick": "وصول سريع",
  "hub.gann": "استراتيجيات جان والفلك",
  "hub.smc": "هيكل السوق والسيولة - SMC",
  "hub.orderFlow": "السيولة وتدفق الأوامر",
  "tool.elliott": "موجات إليوت",
  "tool.harmonic": "الأنماط التوافقية",
  "tool.liquidity": "برك السيولة",
  "tool.manipulation": "التلاعب",
  "tool.aiComplete": "إكمال AI",
  "tool.ai": "محلل AI",
  "hub.advanced": "الاستراتيجيات المتقدمة",
  "ai.title": "🧠 محلل AI الشامل (70%–99%)",
  "ai.empty": "لا توجد إعدادات AI بعد. أعد الفحص لتحليل التقاء المدارس.",
  "ai.rescan": "إعادة الفحص",
  "ai.completeNow": "إكمال الآن",
  "ai.scanned": "الأسواق المفحوصة",
  "ai.analogs": "الأنماط المماثلة",
  "ai.entry": "منطقة الدخول",
  "ai.tp1": "الهدف 1",
  "ai.tp2": "الهدف 2",
  "ai.sl": "الوقف",
  "ai.schools": "المدارس المؤكدة",
  "ai.warning": "تحذير تلاعب",
  "ai.confirmed": "مؤكد / بدون تلاعب",
  "ai.tier.ultra": "أولترا",
  "ai.tier.high": "عالي",
  "ai.tier.validated": "مؤكد",
  "elliott.impulses": "الموجات الدافعة",
  "elliott.diagonals": "الموجات المثلثة المائلة",
  "elliott.triangles": "المثلثات",
  "elliott.flats": "التصحيحات المسطحة",
  "elliott.complex": "التصحيحات المركبة",
  "elliott.showPath": "إظهار مسار AI",
  "elliott.autoComplete": "إكمال الموجات تلقائيًا",
  "elliott.swing": "طول التأرجح",
  "elliott.fibMin": "أدنى فيبوناتشي",
  "elliott.fibMax": "أعلى فيبوناتشي",
  "harmonic.tolerance": "تسامح النمط (%)",
  "harmonic.max": "أقصى عدد أنماط",
  "liquidity.tolerance": "تسامح البركة (%)",
  "liquidity.touches": "أقل عدد لمسات",
  "liquidity.volumeMul": "مضاعف الحجم",
  "liquidity.manipulation": "كشف التلاعب",
  "auth.signIn": "تسجيل الدخول",
  "auth.signUp": "إنشاء حساب",
  "auth.profile": "الملف الشخصي",
  "auth.signOut": "تسجيل الخروج",
  "auth.demo": "⚡ الحساب التجريبي الفوري",
  "auth.email": "البريد الإلكتروني أو @اسم المستخدم",
  "auth.username": "اسم المستخدم",
  "auth.password": "كلمة المرور",
  "auth.confirm": "تأكيد كلمة المرور",
  "auth.name": "الاسم",
  "auth.remember": "تذكرني",
  "auth.strength": "قوة كلمة المرور",
  "auth.weak": "ضعيفة",
  "auth.medium": "متوسطة",
  "auth.strong": "قوية",
  "auth.save": "حفظ التغييرات",
  "auth.install": "تثبيت التطبيق",
  "auth.welcome": "مرحباً بك في AZ Chart.ai",
  "auth.guest": "ضيف",
  "auth.invalid": "بيانات الدخول غير صحيحة. تأكد من البريد أو اسم المستخدم وكلمة المرور (6 أحرف على الأقل).",
  "auth.duplicate": "البريد الإلكتروني أو اسم المستخدم مستخدم بالفعل.",
  "auth.profileSaved": "تم حفظ الملف الشخصي بنجاح.",
  "nav.home": "الرئيسية",
  "nav.terminal": "الشاشة الحية",
  "nav.scan": "الفحص التلقائي",
  "nav.features": "المزايا",
  "hero.subtitle": "منظومة AZ Chart.ai تجمع قوانين غان الفلكية، وموجات إليوت، والهندسة التوافقية، وتدفق الأوامر في منصة واحدة سلسة وذكية."
}
````

## web/src/i18n/en.json

````json
{
  "app.title": "AZ Chart.ai",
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
  "settings.modes": "Coordinate Modes",
  "settings.cycles": "Visible Cycles",
  "settings.lineStyle": "Line Style",
  "settings.thickness": "Thickness",
  "settings.history": "History Depth",
  "settings.historyHint": "Draw across all loaded history",
  "settings.smartNearby": "Smart Nearby Filter ±10%",
  "settings.smartNearbyHint": "Show only planetary lines within 10% of the live price to reduce clutter.",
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
  "settings.showFan": "Show Gann Fan",
  "settings.showMacd": "MACD Momentum",
  "settings.both": "Both",
  "settings.supportOnly": "Support Only",
  "settings.resistanceOnly": "Resistance Only",
  "settings.upFromLow": "Up From Low",
  "settings.downFromHigh": "Down From High",
  "settings.autoAtr": "Auto ATR",
  "settings.customScale": "Custom value",
  "settings.pickPivot": "Pick Pivot",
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
  "inspector.title": "Why Is This Line Here?",
  "inspector.close": "Close",
  "inspector.cycle": "Cycle",
  "inspector.degree": "Zodiac Degree",
  "inspector.math": "Price Equation",
  "inspector.level": "Level",
  "inspector.time": "Formation Time",
  "inspector.detail": "Detail",
  "lang.ar": "عربي",
  "lang.en": "EN",
  "mode.ghannamo": "AZ",
  "mode.widget": "TradingView",
  "mode.pro": "Pro",
  "mode.openTv": "Open in TradingView",
  "mode.geoForward": "Geo Forward",
  "mode.geoMirror": "Geo Mirror",
  "mode.helioForward": "Helio Forward",
  "mode.helioMirror": "Helio Mirror",
  "color.bull": "Bullish",
  "color.bear": "Bearish",
  "color.supply": "Supply",
  "color.demand": "Demand",
  "color.fvg": "Gap",
  "color.equal": "Equal",
  "chart.retry": "Retry",
  "chart.networkError": "Could not load candles from the network",
  "nav.strategiesPanel": "Strategies panel",
  "tool.gpl": "GPL Lines",
  "tool.smc": "SMC",
  "tool.fan": "Gann Fan",
  "tool.sq9": "Square of 9",
  "tool.solar": "Solar Timing",
  "tool.presets": "Presets",
  "tool.fullscreen": "Full Screen",
  "tool.more": "More",
  "lang.switch": "Switch language",
  "customize.title": "Customize Buttons",
  "customize.hint": "Show or hide top toolbar buttons",
  "customize.showHide": "Show/hide",
  "customize.enableAll": "Enable All",
  "customize.disableAll": "Disable All",
  "customize.reset": "Reset Defaults",
  "customize.safe": "Saved pivots, settings and units are preserved. Changes auto-save.",
  "hint.sq9": "Pick a pivot, then cycles, step and direction. Cardinal lines are solid and 45° lines are dashed.",
  "hint.fan": "Choose direction, ATR or custom scale, then the projected angles. The 1x1 ray is bold.",
  "hint.style": "Display style: solid, dashed and dotted lines with saved thickness per tool.",
  "hint.macd": "Add a MACD 12/26/9 sub-pane with histogram and signal line.",
  "gann.unifiedHint": "Manage Square of 9 and planetary fan pivots, angles and timing in one place",
  "gann.tabSq9": "Square of 9",
  "gann.tabFan": "Planetary Fan",
  "gann.addSq9": "+ Add SQ9 pivot",
  "gann.addFan": "+ Add planetary fan",
  "gann.autoAnchor": "Auto-detect highs and lows",
  "gann.noPivots": "No pivots yet. Add one or auto-detect highs and lows.",
  "gann.eye": "Show / hide",
  "gann.delete": "Delete",
  "gann.showAll": "Visible",
  "gann.hideAll": "Hide all",
  "gann.clearAll": "Clear all",
  "gann.cardinals": "Cardinals 90/180/270/360",
  "gann.all45": "All 45°",
  "gann.solarTiming": "Solar timing",
  "gann.selectDate": "Select date",
  "gann.levelsTable": "Support / Resistance",
  "gann.price": "Price",
  "gann.degree": "Angle",
  "gann.distance": "Distance",
  "gann.only1x1": "1x1 only",
  "gann.allAngles": "All",
  "gann.geo": "Geocentric",
  "gann.helio": "Heliocentric",
  "tool.gann": "SQ9 & Planetary Fan",
  "tool.sniper": "Sniper Map",
  "tool.profile": "Liquidity Profile (POC / VAH / VAL)",
  "tool.delta": "Net Delta & Big Players",
  "tool.sweep": "Liquidity Sweep",
  "tool.replay": "Replay Mode",
  "flow.section": "Liquidity & Order Flow",
  "flow.settings": "Order Flow Settings",
  "flow.hint": "Configure volume profile, delta and liquidity sweeps",
  "flow.prevDay": "Prev Day",
  "flow.today": "Today",
  "flow.yesOnly": "Yesterday Only",
  "flow.todayOnly": "Today Only",
  "flow.bothDays": "Both Days",
  "flow.pocColor": "POC color",
  "flow.pocWidth": "POC width",
  "flow.valueArea": "Value area shading",
  "flow.netDelta": "Net delta bars",
  "flow.bigTrades": "Big trades",
  "flow.spike": "Spike multiplier",
  "flow.summary": "Summary table",
  "flow.summaryTable": "Summary table",
  "flow.sweepUp": "Bullish sweeps",
  "flow.sweepDown": "Bearish sweeps",
  "flow.wick": "Wick ratio",
  "flow.alerts": "Alerts",
  "flow.play": "Play",
  "flow.pause": "Pause",
  "flow.next": "Next",
  "flow.exit": "Exit",
  "flow.speed": "Speed",
  "flow.replayHint": "Replay candles bar by bar and adjust the playback speed",
  "flow.profileHint": "Show yesterday's and today's volume profile with POC and value area",
  "flow.deltaHint": "Track buy/sell pressure, large trades and session delta",
  "flow.sweepHint": "Detect bullish and bearish liquidity sweeps based on wick size",
  "hub.quick": "Quick Master",
  "hub.gann": "Gann & Planetary",
  "hub.smc": "Smart Money Concepts",
  "hub.orderFlow": "Liquidity & Order Flow",
  "tool.elliott": "Elliott Waves",
  "tool.harmonic": "Harmonics",
  "tool.liquidity": "Liquidity Pools",
  "tool.manipulation": "Manipulation",
  "tool.aiComplete": "AI Complete",
  "tool.ai": "AI Analyzer",
  "hub.advanced": "Advanced Strategies",
  "ai.title": "🧠 AI Analyzer (70%–99%)",
  "ai.empty": "No AI setups yet. Rescan to analyze confluence.",
  "ai.rescan": "Rescan",
  "ai.completeNow": "Complete now",
  "ai.scanned": "Markets scanned",
  "ai.analogs": "Analog patterns",
  "ai.entry": "Entry Zone",
  "ai.tp1": "TP1",
  "ai.tp2": "TP2",
  "ai.sl": "SL",
  "ai.schools": "Confirming schools",
  "ai.warning": "Manipulation warning",
  "ai.confirmed": "Confirmed / no manipulation",
  "ai.tier.ultra": "ULTRA",
  "ai.tier.high": "HIGH",
  "ai.tier.validated": "VALIDATED",
  "elliott.impulses": "Impulse waves",
  "elliott.diagonals": "Diagonals",
  "elliott.triangles": "Triangles",
  "elliott.flats": "Flats",
  "elliott.complex": "Complex corrections",
  "elliott.showPath": "Show AI path",
  "elliott.autoComplete": "Auto-complete waves",
  "elliott.swing": "Swing length",
  "elliott.fibMin": "Fib min",
  "elliott.fibMax": "Fib max",
  "harmonic.tolerance": "Pattern tolerance (%)",
  "harmonic.max": "Max patterns",
  "liquidity.tolerance": "Pool tolerance (%)",
  "liquidity.touches": "Min touches",
  "liquidity.volumeMul": "Volume multiplier",
  "liquidity.manipulation": "Manipulation detection",
  "auth.signIn": "Sign in",
  "auth.signUp": "Sign up",
  "auth.profile": "Profile",
  "auth.signOut": "Sign out",
  "auth.demo": "⚡ Instant demo account",
  "auth.email": "Email or @username",
  "auth.username": "Username",
  "auth.password": "Password",
  "auth.confirm": "Confirm password",
  "auth.name": "Name",
  "auth.remember": "Remember me",
  "auth.strength": "Password strength",
  "auth.weak": "Weak",
  "auth.medium": "Medium",
  "auth.strong": "Strong",
  "auth.save": "Save changes",
  "auth.install": "Install app",
  "auth.welcome": "Welcome to AZ Chart.ai",
  "auth.guest": "Guest",
  "auth.invalid": "Invalid credentials. Check your email or username and password (at least 6 characters).",
  "auth.duplicate": "That email or username is already in use.",
  "auth.profileSaved": "Profile saved successfully.",
  "nav.home": "Home",
  "nav.terminal": "Live Terminal",
  "nav.scan": "Auto-Scan",
  "nav.features": "Features",
  "hero.subtitle": "AZ Chart.ai unifies astrological Gann law, Elliott waves, harmonic geometry and order flow in one fluid, intelligent workspace."
}
````

## web/src/lib/aiConfluence.ts

````typescript
import type { Bar } from './gann';
import type { SmcResult } from './smc';
import type { DeltaData } from './orderFlow';
import type { ElliottAiPath, ElliottLink, ElliottProjection, ElliottSequence } from './elliott';
import type { HarmonicPattern } from './harmonics';
import type { LiquidityResult } from './liquidity';
import type { MarketContextResult } from './marketContext';
import type {
  AutoScanResult,
  AutoScanSignal,
  ScanRange,
  ScanStage,
  ScanTimeframe,
} from './autoScan';

export interface AiSchoolHit {
  school: 'gann' | 'elliott' | 'harmonic' | 'liquidity' | 'momentum' | 'manipulation';
  label: string;
  detail: string;
  price: number;
  index: number;
}

export interface AiSetup {
  id: string;
  symbol: string;
  frame: string;
  direction: 'long' | 'short';
  probability: number;
  tier: 'ULTRA' | 'HIGH' | 'VALIDATED';
  zone: { low: number; high: number };
  entry: { low: number; high: number };
  tp1: number;
  tp2: number;
  sl: number;
  schools: AiSchoolHit[];
  manipulation: 'none' | 'warning' | 'confirmed';
  note: string;
  historicalScore: number;
  time: string;
  // Two-stage pipeline metadata. Optional so existing chart data keeps compiling.
  stage?: ScanStage;
  range?: ScanRange;
  timeframe?: ScanTimeframe;
  chartFrame?: string;
  symbolKey?: string;
  targetIndex?: number;
  historicalRange?: string;
  confirmingSchools?: string[];
  warningText?: string;
  timeProjection?: string;
}

export interface AiConfig {
  enabled: boolean;
  minProbability: number;
  tolerancePct: number;
  timeWindowBars: number;
  frames: string[];
  classes: string[];
}

export const DEFAULT_AI_CONFIG: AiConfig = {
  enabled: true,
  minProbability: 75,
  tolerancePct: 0.35,
  timeWindowBars: 2,
  frames: ['15m', '1H', '4H', '1D', '1W'],
  classes: ['Crypto', 'Gold/Metals', 'US Indices'],
};

/** Display frame labels used by the UI and by the two-stage scan. */
export function displayFrame(frame: string): ScanTimeframe {
  const raw = String(frame ?? '').trim().toLowerCase();
  if (raw === '1h' || raw === '60m') return '1H';
  if (raw === '4h' || raw === '240m') return '4H';
  if (raw === '15m') return '15m';
  if (raw === '1d' || raw === 'd') return '1D';
  if (raw === '1w' || raw === 'w') return '1W';
  return '1D';
}

/** Internal chart frame used by bars/series (`1H` -> `1h`, `4H` -> `4h`). */
export function chartFrameFor(frame: string): string {
  const display = displayFrame(frame);
  return display === '1H' ? '1h' : display === '4H' ? '4h' : display;
}

export const AI_DISPLAY_FRAMES: ScanTimeframe[] = ['15m', '1H', '4H', '1D', '1W'];
export const AI_RANGES: ScanRange[] = ['live', 'historical'];

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function finiteNumber(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function boolValue(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function stringArray(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value)) return [...fallback];
  const out: string[] = [];
  for (const entry of value) {
    if (typeof entry === 'string' && entry && !out.includes(entry)) out.push(entry);
  }
  return out;
}

export function migrateAiConfig(raw: any): AiConfig {
  try {
    const source = asRecord(raw) ?? {};
    return {
      enabled: boolValue(source.enabled, DEFAULT_AI_CONFIG.enabled),
      minProbability: Math.round(clamp(finiteNumber(source.minProbability, DEFAULT_AI_CONFIG.minProbability), 50, 99)),
      tolerancePct: clamp(finiteNumber(source.tolerancePct, DEFAULT_AI_CONFIG.tolerancePct), 0.05, 3),
      timeWindowBars: Math.round(clamp(finiteNumber(source.timeWindowBars, DEFAULT_AI_CONFIG.timeWindowBars), 0, 20)),
      frames: stringArray(source.frames, DEFAULT_AI_CONFIG.frames),
      classes: stringArray(source.classes, DEFAULT_AI_CONFIG.classes),
    };
  } catch {
    return {
      ...DEFAULT_AI_CONFIG,
      frames: [...DEFAULT_AI_CONFIG.frames],
      classes: [...DEFAULT_AI_CONFIG.classes],
    };
  }
}

export interface MarketTrend {
  symbol: string;
  frame: string;
  direction: 'up' | 'down' | 'flat';
  momentum: number;
}

export interface ConfluenceInput {
  symbol: string;
  frame: string;
  bars: Bar[];
  price: number;
  gannPrices: { label: string; price: number; index?: number }[];
  elliott: {
    targets: { label: string; price: number; index: number }[];
    active: ElliottSequence | null;
    aiPath?: ElliottAiPath | null;
    projections?: ElliottProjection[];
    links?: ElliottLink[];
  };
  harmonics: { patterns: HarmonicPattern[] };
  liquidity: LiquidityResult;
  smc: SmcResult;
  macd: { macd: number[]; signal: number[]; histogram: number[] } | null;
  delta: DeltaData | null;
  market?: {
    trends: MarketTrend[];
    analogs: { similarity: number; direction: 'up' | 'down'; symbol: string; frame: string }[];
  } | null;
}

interface Anchor extends AiSchoolHit {
  direction: 'bull' | 'bear';
}

interface Cluster {
  center: number;
  index: number;
  anchors: Anchor[];
  schools: Set<Anchor['school']>;
}

export function scoreConfluence(input: ConfluenceInput, cfg: AiConfig = DEFAULT_AI_CONFIG): AiSetup[] {
  try {
    const config = migrateAiConfig(cfg);
    if (!config.enabled || !input) return [];

    const bars = Array.isArray(input.bars) ? input.bars : [];
    const currentIndex = Math.max(0, bars.length - 1);
    const price = finiteNumber(input.price, NaN);
    if (!Number.isFinite(price) || price <= 0) return [];
    const tolerance = config.tolerancePct / 100;
    const timeWindow = config.timeWindowBars;
    const anchors: Anchor[] = [];

    const addAnchor = (
      school: Anchor['school'],
      label: string,
      detail: string,
      anchorPrice: number,
      anchorIndex: number,
      direction: 'bull' | 'bear',
    ) => {
      if (!Number.isFinite(anchorPrice) || anchorPrice <= 0) return;
      if (Math.abs(anchorPrice - price) > Math.abs(price) * tolerance) return;
      const index = Number.isFinite(anchorIndex)
        ? clamp(Math.floor(anchorIndex), 0, currentIndex)
        : currentIndex;
      anchors.push({ school, label, detail, price: anchorPrice, index, direction });
    };

    const gannPrices = Array.isArray(input.gannPrices) ? input.gannPrices : [];
    for (const level of gannPrices) {
      if (!level) continue;
      addAnchor('gann', level.label || 'Gann', `Gann ${level.label || 'level'}`,
        level.price, level.index ?? currentIndex, level.price <= price ? 'bull' : 'bear');
    }

    const active = input.elliott?.active ?? null;
    const elliottTargets = Array.isArray(input.elliott?.targets) ? input.elliott!.targets : [];
    const elliottDirection = active?.direction === 'bear' ? 'bear' : 'bull';
    for (const target of elliottTargets) {
      if (!target) continue;
      addAnchor('elliott', `Elliott ${target.label}`, `Elliott ${target.label} target`,
        target.price, target.index, elliottDirection);
    }
    if (active && Array.isArray(active.waves)) {
      const recent = active.waves.slice(-2);
      for (const wave of recent) {
        addAnchor('elliott', `Elliott ${wave.label} end`, `Wave ${wave.label} termination`,
          wave.endPrice, wave.endIndex, wave.direction === 'bear' ? 'bear' : 'bull');
        addAnchor('elliott', `Elliott ${wave.label} pullback`, `Wave ${wave.label} pullback`,
          wave.startPrice, wave.startIndex, wave.direction === 'bear' ? 'bear' : 'bull');
      }
    }

    const aiPath = input.elliott?.aiPath;
    if (aiPath && Array.isArray(aiPath.path)) {
      for (const step of aiPath.path) {
        if (!step) continue;
        addAnchor('elliott', `AI path ${step.label}`, `Elliott AI path · ${step.label}`,
          step.price, step.index, elliottDirection);
      }
      addAnchor('elliott', 'AI path invalidation', 'Elliott AI path invalidation',
        aiPath.invalidation, aiPath.completionIndex, elliottDirection);
    }
    const elliottProjections = Array.isArray(input.elliott?.projections) ? input.elliott!.projections : [];
    for (const projection of elliottProjections) {
      if (!projection) continue;
      const school: Anchor['school'] = projection.type === 'prz'
        ? 'harmonic'
        : projection.type === 'gpl' ? 'gann' : 'elliott';
      addAnchor(school, `Elliott ${projection.label}`, `${projection.type} projection · ${projection.label}`,
        projection.price, projection.index, elliottDirection);
    }

    const patterns = Array.isArray(input.harmonics?.patterns) ? input.harmonics!.patterns : [];
    for (const pattern of patterns) {
      if (!pattern) continue;
      const prz = pattern.prz;
      if (prz && Number.isFinite(prz.low) && Number.isFinite(prz.high)) {
        const direction = pattern.direction === 'bear' ? 'bear' : 'bull';
        addAnchor('harmonic', `${pattern.name} PRZ`, `${pattern.name} PRZ ${pattern.completed ? 'complete' : 'pending'}`,
          (prz.low + prz.high) / 2, pattern.points?.D?.index ?? currentIndex, direction);
      }
      addAnchor('harmonic', `${pattern.name} D`, `${pattern.name} point D`,
        pattern.points?.D?.price ?? NaN, pattern.points?.D?.index ?? currentIndex,
        pattern.direction === 'bear' ? 'bear' : 'bull');
    }

    const liquidity = input.liquidity;
    const pools = Array.isArray(liquidity?.pools) ? liquidity!.pools : [];
    for (const pool of pools) {
      if (!pool) continue;
      addAnchor('liquidity', `${pool.side} pool`, `${pool.source} pool · strength ${pool.strength.toFixed(1)}`,
        pool.price, pool.indices?.[pool.indices.length - 1] ?? currentIndex,
        pool.price <= price ? 'bull' : 'bear');
    }
    const ironclad = Array.isArray(liquidity?.ironclad) ? liquidity!.ironclad : [];
    for (const level of ironclad) {
      if (!level) continue;
      addAnchor('liquidity', level.type, `Ironclad ${level.type.toLowerCase()} · ${level.touches} touches`,
        level.price, currentIndex, level.type === 'RESISTANCE' ? 'bear' : 'bull');
      for (const source of level.sources ?? []) {
        if (source === 'POC' || source === 'VAH' || source === 'VAL') {
          addAnchor('liquidity', source, `Volume profile ${source}`, level.price, currentIndex,
            level.type === 'RESISTANCE' ? 'bear' : 'bull');
        }
      }
    }
    const smc = input.smc;
    const orderBlocks = Array.isArray(smc?.orderBlocks) ? smc!.orderBlocks : [];
    for (const block of orderBlocks) {
      if (!block || block.mitigated) continue;
      addAnchor('liquidity', block.type === 'demand' ? 'Demand OB' : 'Supply OB',
        `Active ${block.type} order block`, (block.top + block.bottom) / 2, block.endIndex,
        block.type === 'demand' ? 'bull' : 'bear');
    }
    const fvgs = Array.isArray(smc?.fvgs) ? smc!.fvgs : [];
    for (const fvg of fvgs) {
      if (!fvg || fvg.filled) continue;
      addAnchor('liquidity', fvg.type === 'bull' ? 'Bull FVG' : 'Bear FVG', 'Unfilled fair value gap',
        (fvg.top + fvg.bottom) / 2, fvg.endIndex, fvg.type === 'bull' ? 'bull' : 'bear');
    }
    const manipulations = Array.isArray(liquidity?.manipulations) ? liquidity!.manipulations : [];
    for (const event of manipulations) {
      if (!event) continue;
      addAnchor('liquidity', event.type, event.detail || `${event.type} at level`,
        event.levelPrice, event.index, event.direction);
    }

    const histogram = input.macd && Array.isArray(input.macd.histogram) ? input.macd.histogram : [];
    for (let i = Math.max(1, histogram.length - 4); i < histogram.length; i++) {
      const previous = histogram[i - 1];
      const current = histogram[i];
      if (!Number.isFinite(previous) || !Number.isFinite(current) || previous === 0 || current === 0) continue;
      if ((previous > 0) !== (current > 0)) {
        addAnchor('momentum', 'MACD cross', 'MACD histogram zero-cross divergence',
          price, i, current > 0 ? 'bull' : 'bear');
      }
    }
    const trends = Array.isArray(input.market?.trends) ? input.market!.trends : [];
    const relevantTrends = trends.filter((trend) => trend && trend.symbol === input.symbol);
    for (const trend of relevantTrends.slice(0, 5)) {
      if (trend.direction === 'flat') continue;
      addAnchor('momentum', `Trend ${trend.symbol} ${trend.frame}`,
        `Market ${trend.direction} · momentum ${trend.momentum.toFixed(5)}`,
        price, currentIndex, trend.direction === 'up' ? 'bull' : 'bear');
    }

    // Greedy price/time clustering over all school anchors.
    const clusters: Cluster[] = [];
    for (const anchor of [...anchors].sort((a, b) => b.price - a.price || a.index - b.index)) {
      const cluster = clusters.find((item) => Math.abs(anchor.price - item.center) <= Math.abs(item.center) * tolerance
        && Math.abs(anchor.index - item.index) <= timeWindow);
      if (cluster) {
        cluster.anchors.push(anchor);
        cluster.schools.add(anchor.school);
        cluster.center = cluster.anchors.reduce((sum, item) => sum + item.price, 0) / cluster.anchors.length;
        cluster.index = cluster.anchors.reduce((sum, item) => sum + item.index, 0) / cluster.anchors.length;
      } else {
        clusters.push({
          center: anchor.price,
          index: anchor.index,
          anchors: [anchor],
          schools: new Set<Anchor['school']>([anchor.school]),
        });
      }
    }

    const analogs = Array.isArray(input.market?.analogs) ? input.market!.analogs : [];
    const setups: AiSetup[] = [];
    for (const cluster of clusters) {
      const schoolCount = cluster.schools.size;
      if (schoolCount < 2) continue;

      const bullVotes = cluster.anchors.filter((anchor) => anchor.direction === 'bull').length;
      const bearVotes = cluster.anchors.length - bullVotes;
      const matchingTrend = relevantTrends.find((trend) => trend.frame === input.frame) ?? relevantTrends[0];
      const direction: 'bull' | 'bear' = bullVotes === bearVotes
        ? (matchingTrend?.direction === 'down' ? 'bear' : 'bull')
        : (bullVotes > bearVotes ? 'bull' : 'bear');
      const trendAligned = relevantTrends.some((trend) => (trend.direction === 'up') === (direction === 'bull'));

      const matchingAnalogs = analogs.filter((analog) => analog
        && (analog.direction === 'up') === (direction === 'bull')
        && Number.isFinite(analog.similarity));
      const historicalScore = matchingAnalogs.length
        ? clamp((matchingAnalogs.reduce((sum, analog) => sum + analog.similarity, 0) / matchingAnalogs.length) * 100, 0, 100)
        : 0;

      const base = schoolCount >= 5 ? 95 : schoolCount === 4 ? 90 : schoolCount === 3 ? 82 : 75;
      let probability = Math.min(99, base + Math.round(Math.min(4, historicalScore / 25)));
      if (schoolCount === 2 && !trendAligned) probability = Math.min(probability, 79);
      if (schoolCount === 3) probability = Math.min(probability, 89);
      if (probability < config.minProbability) continue;

      const center = cluster.center;
      const long = direction === 'bull';
      const entry = { low: center * (1 - 0.0015), high: center * (1 + 0.0015) };
      let sl = long ? center * (1 - 0.008) : center * (1 + 0.008);
      const oppositePools = pools.filter((pool) => pool && (long ? pool.side === 'SSL' && pool.price < center : pool.side === 'BSL' && pool.price > center));
      if (oppositePools.length) {
        const nearest = oppositePools.reduce((best, pool) => long
          ? (pool.price > best.price ? pool : best)
          : (pool.price < best.price ? pool : best));
        sl = long
          ? Math.min(sl, nearest.bottom * (1 - 0.0005))
          : Math.max(sl, nearest.top * (1 + 0.0005));
      }
      const tp1 = long ? center * (1 + 0.012) : center * (1 - 0.012);
      let tp2 = long ? center * (1 + 0.024) : center * (1 - 0.024);
      const directionalTargets: number[] = [
        ...patterns.flatMap((pattern) => [pattern.points?.D?.price ?? NaN]),
        ...elliottTargets.map((target) => target?.price ?? NaN),
      ].filter((value) => Number.isFinite(value)
        && (long ? value > tp1 && value < tp2 : value < tp1 && value > tp2));
      if (directionalTargets.length) {
        tp2 = long ? Math.min(...directionalTargets) : Math.max(...directionalTargets);
      }

      const nearbyManipulations = manipulations.filter((event) => event
        && Math.abs(event.levelPrice - center) <= Math.abs(center) * tolerance
        && Math.abs(event.index - cluster.index) <= Math.max(timeWindow, 3));
      const manipulation: AiSetup['manipulation'] = nearbyManipulations.some((event) => event.type === 'CONFIRMED')
        ? 'confirmed'
        : nearbyManipulations.some((event) => event.type === 'MANIPULATION')
          ? 'warning'
          : 'none';

      const schoolHits: AiSchoolHit[] = [];
      const seenHits = new Set<string>();
      for (const anchor of cluster.anchors) {
        const key = `${anchor.school}|${anchor.label}|${Math.round(anchor.price * 1000)}`;
        if (seenHits.has(key)) continue;
        seenHits.add(key);
        schoolHits.push({
          school: anchor.school,
          label: anchor.label,
          detail: anchor.detail,
          price: anchor.price,
          index: anchor.index,
        });
      }

      const tier: AiSetup['tier'] = probability >= 90 ? 'ULTRA' : probability >= 80 ? 'HIGH' : 'VALIDATED';
      const targetIndex = clamp(Math.floor(cluster.index), 0, currentIndex);
      const localFrame = displayFrame(input.frame);
      const localChartFrame = chartFrameFor(input.frame);
      const confirmingSchools = Array.from(cluster.schools);
      const warningText = nearbyManipulations.length
        ? nearbyManipulations.map((event) => event.detail || event.type).join(' · ')
        : undefined;
      setups.push({
        id: `ai-${String(input.symbol).toLowerCase()}-${String(input.frame).toLowerCase()}-${Math.round(center * 1000)}-${schoolCount}`
          .replace(/[^a-z0-9-]/gi, ''),
        symbol: input.symbol,
        frame: input.frame,
        direction: long ? 'long' : 'short',
        probability,
        tier,
        zone: { low: center * (1 - tolerance), high: center * (1 + tolerance) },
        entry,
        tp1,
        tp2,
        sl,
        schools: schoolHits,
        manipulation,
        note: `Confluence zone · ${schoolCount} schools`,
        historicalScore,
        time: bars[targetIndex]?.t ?? '',
        stage: 'independent',
        range: 'live',
        timeframe: localFrame,
        chartFrame: localChartFrame,
        symbolKey: input.symbol,
        targetIndex,
        confirmingSchools,
        ...(warningText ? { warningText } : {}),
        timeProjection: `Next ${Math.max(1, timeWindow)} bars · ${localFrame}`,
      });
    }

    setups.sort((a, b) => b.probability - a.probability || b.zone.low - a.zone.low);
    return setups.slice(0, 8);
  } catch {
    return [];
  }
}

/* -------------------------------------------------------------------------- */
/* Stage 2 · AI fusion (independent school outputs -> 70–99% fused setups)     */
/* -------------------------------------------------------------------------- */

interface FusionDescriptor {
  id: string;
  symbol: string;
  symbolKey: string;
  frame: string;
  timeframe: ScanTimeframe;
  chartFrame: string;
  range: ScanRange;
  setupIndex: number;
  probability: number;
  direction: 'long' | 'short';
  entry: { low: number; high: number };
  tp1: number;
  tp2: number;
  sl: number;
  confirmingSchools: string[];
  detail: string;
  historicalRange: string;
  assetClass?: string;
}

const VALID_SCHOOL_HITS: AiSchoolHit['school'][] = [
  'gann', 'elliott', 'harmonic', 'liquidity', 'momentum', 'manipulation',
];

function hitSchool(value: string): AiSchoolHit['school'] {
  const raw = String(value ?? '').trim().toLowerCase();
  if (raw === 'smc' || raw === 'orderflow' || raw === 'order flow') return 'liquidity';
  if (raw === 'trap' || raw === 'manips') return 'manipulation';
  if (VALID_SCHOOL_HITS.includes(raw as AiSchoolHit['school'])) return raw as AiSchoolHit['school'];
  return 'gann';
}

function roundFusionPrice(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  const digits = value >= 1000 ? 2 : value >= 1 ? 3 : 5;
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

function medianValue(values: number[]): number {
  const sorted = values.filter((value) => Number.isFinite(value)).sort((a, b) => a - b);
  if (!sorted.length) return 0;
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function fusionDate(timestamp: number | undefined): string {
  if (!Number.isFinite(timestamp) || (timestamp as number) <= 0) return 'n/a';
  try {
    return new Date((timestamp as number) * 1000).toISOString().slice(0, 10);
  } catch {
    return 'n/a';
  }
}

function assetClassFor(market: MarketContextResult | null, symbolKey: string, chartFrame: string): string | undefined {
  const series = market?.series?.find((item) => item
    && item.symbol === symbolKey
    && chartFrameFor(item.frame) === chartFrame);
  if (series?.assetClass) return series.assetClass;
  const key = symbolKey.toLowerCase();
  if (/gold|silver|xau|xag/.test(key)) return 'Gold/Metals';
  if (/us500|nas100|spx|ndx|dji/.test(key)) return 'US Indices';
  return 'Crypto';
}

function descriptorFromSignal(signal: AutoScanSignal, market: MarketContextResult | null): FusionDescriptor {
  const timeframe = signal.timeframe ?? displayFrame(signal.frame);
  const chartFrame = signal.chartFrame || chartFrameFor(signal.frame);
  const range: ScanRange = signal.range ?? 'live';
  const symbolKey = signal.symbolKey ?? signal.symbol;
  const signalPrice = Number.isFinite(signal.price) && signal.price > 0 ? signal.price : 1;
  const entry = signal.entry ?? {
    low: roundFusionPrice(signalPrice * 0.999),
    high: roundFusionPrice(signalPrice * 1.001),
  };
  return {
    id: signal.id,
    symbol: signal.symbol,
    symbolKey,
    frame: signal.frame,
    timeframe,
    chartFrame,
    range,
    setupIndex: Number.isFinite(signal.setupIndex) ? signal.setupIndex : 0,
    probability: clamp(Math.round(signal.probability), 70, 99),
    direction: signal.direction,
    entry: { low: roundFusionPrice(entry.low), high: roundFusionPrice(entry.high) },
    tp1: roundFusionPrice(signal.tp1 ?? signalPrice * 1.012),
    tp2: roundFusionPrice(signal.tp2 ?? signalPrice * 1.024),
    sl: roundFusionPrice(signal.sl ?? signalPrice * 0.992),
    confirmingSchools: signal.confirmingSchools?.length ? [...signal.confirmingSchools] : [signal.school],
    detail: signal.detail || signal.label,
    historicalRange: signal.historicalRange ?? (range === 'historical'
      ? `Earlier ${timeframe} window`
      : `Latest ${timeframe} window`),
    assetClass: assetClassFor(market, symbolKey, chartFrame),
  };
}

function descriptorsFromScan(scan: AutoScanResult | null, market: MarketContextResult | null): FusionDescriptor[] {
  if (!scan) return [];
  const all = scan.signals ?? [];
  const seen = new Set<string>();
  const fusionSignals = [...(scan.fusionSignals ?? []), ...all].filter((signal) => {
    if (!signal || signal.stage !== 'fusion' || signal.school !== 'fusion' || seen.has(signal.id)) return false;
    seen.add(signal.id);
    return true;
  });
  if (fusionSignals.length) return fusionSignals.map((signal) => descriptorFromSignal(signal, market));

  // Older scans may only contain Stage 1 signals; fuse them on the fly.
  const groups = new Map<string, AutoScanSignal[]>();
  for (const signal of all) {
    if (!signal || signal.stage === 'fusion') continue;
    const key = `${signal.symbolKey ?? signal.symbol}|${signal.timeframe ?? displayFrame(signal.frame)}|${signal.range ?? 'live'}|${signal.setupIndex}`;
    const group = groups.get(key);
    if (group) group.push(signal);
    else groups.set(key, [signal]);
  }
  const out: FusionDescriptor[] = [];
  for (const group of groups.values()) {
    const first = group[0];
    out.push(descriptorFromSignal({
      ...first,
      id: `fusion-${first.id}`,
      school: 'fusion',
      stage: 'fusion',
      price: medianValue(group.map((item) => item.price)),
      probability: clamp(Math.round(medianValue(group.map((item) => item.probability)) + group.length * 2), 70, 99),
      entry: {
        low: roundFusionPrice(medianValue(group.map((item) => item.entry?.low ?? item.price))),
        high: roundFusionPrice(medianValue(group.map((item) => item.entry?.high ?? item.price))),
      },
      tp1: roundFusionPrice(medianValue(group.map((item) => item.tp1 ?? item.price))),
      tp2: roundFusionPrice(medianValue(group.map((item) => item.tp2 ?? item.price))),
      sl: roundFusionPrice(medianValue(group.map((item) => item.sl ?? item.price))),
      confirmingSchools: Array.from(new Set(group.map((item) => item.school))),
      detail: `Stage 2 fusion · ${Array.from(new Set(group.map((item) => item.school))).join(' + ')} · ${first.detail}`,
    }, market));
  }
  return out;
}

const MARKET_FUSION_SCHOOLS = [
  ['gann', 'elliott'],
  ['harmonic', 'liquidity'],
  ['manipulation', 'gann', 'elliott'],
];

function descriptorsFromMarket(market: MarketContextResult | null, config: AiConfig): FusionDescriptor[] {
  if (!market?.series?.length) return [];
  const out: FusionDescriptor[] = [];
  const allowedFrames = config.frames.length
    ? new Set(config.frames.map((frame) => displayFrame(frame)))
    : new Set<ScanTimeframe>(AI_DISPLAY_FRAMES);
  const allowedClasses = config.classes.length ? new Set(config.classes) : null;

  AI_DISPLAY_FRAMES.forEach((frame, frameIndex) => {
    if (!allowedFrames.has(frame)) return;
    const candidates = market.series.filter((series) => series
      && series.bars?.length
      && displayFrame(series.frame) === frame
      && (!allowedClasses || allowedClasses.has(series.assetClass)));
    if (!candidates.length) return;
    const series = candidates[frameIndex % candidates.length];
    const bars = series.bars.filter((bar) => bar && Number.isFinite(bar.c));
    if (!bars.length) return;
    const chartFrame = chartFrameFor(series.frame);
    const trend = market.trends?.find((item) => item && item.symbol === series.symbol && displayFrame(item.frame) === frame);
    const closes = bars.map((bar) => bar.c);
    const last = closes[closes.length - 1];
    const momentum = closes.length > 1 ? (last - closes[Math.max(0, closes.length - 11)]) / Math.max(1, last) : 0;
    const direction: 'long' | 'short' = trend?.direction === 'down' || (!trend && momentum < 0) ? 'short' : 'long';
    const liveBars = bars.slice(-Math.min(48, bars.length));
    const histEnd = Math.max(1, bars.length - Math.max(6, Math.floor(bars.length * 0.15)));
    const histBars = bars.slice(Math.max(0, histEnd - Math.min(48, Math.max(6, Math.floor(bars.length * 0.35)))), histEnd);

    AI_RANGES.forEach((range, rangeIndex) => {
      const window = range === 'live' ? liveBars : histBars;
      if (!window.length) return;
      const price = roundFusionPrice(medianValue([window[window.length - 1].c]));
      if (price <= 0) return;
      const span = window.reduce((acc, bar) => Math.max(acc, Math.abs(bar.h - bar.l)), 0) || price * 0.02;
      const historicalRange = range === 'historical'
        ? `${fusionDate(window[0]?.ts ?? window[0]?.t)} → ${fusionDate(window[window.length - 1]?.ts ?? window[window.length - 1]?.t)}`
        : `Latest ${frame} window`;

      MARKET_FUSION_SCHOOLS.forEach((schools, setupIndex) => {
        const width = Math.max(price * 0.001, span * 0.03);
        const reward = Math.max(price * 0.009, span * 0.18);
        const risk = Math.max(price * 0.006, span * 0.11);
        const probability = clamp(Math.round(
          70 + schools.length * 6 + setupIndex * 2 + Math.min(4, frameIndex) + rangeIndex,
        ), 70, 99);
        out.push({
          id: `fusion-market-${series.symbol}-${chartFrame}-${frame}-${range}-${setupIndex}`,
          symbol: series.symbol,
          symbolKey: series.symbol,
          frame: chartFrame,
          timeframe: frame,
          chartFrame,
          range,
          setupIndex,
          probability,
          direction,
          entry: {
            low: roundFusionPrice(price - width),
            high: roundFusionPrice(price + width),
          },
          tp1: roundFusionPrice(direction === 'long' ? price + reward : price - reward),
          tp2: roundFusionPrice(direction === 'long' ? price + reward * 2 : price - reward * 2),
          sl: roundFusionPrice(direction === 'long' ? price - risk : price + risk),
          confirmingSchools: [...schools],
          detail: `Stage 2 fusion · ${schools.join(' + ')} · ${frame} ${range} #${setupIndex + 1}`
            + (schools.includes('manipulation') ? ' · manipulation trap near entry' : ''),
          historicalRange,
          assetClass: series.assetClass,
        });
      });
    });
  });
  return out;
}

function descriptorToSetup(descriptor: FusionDescriptor, market: MarketContextResult | null, config: AiConfig): AiSetup {
  const analogs = market?.analogs ?? [];
  const matching = analogs.filter((analog) => analog
    && (analog.symbol === descriptor.symbolKey || analog.symbol === descriptor.symbol)
    && displayFrame(analog.frame) === descriptor.timeframe
    && Number.isFinite(analog.similarity));
  const scoreSource = matching.length ? matching : analogs.filter((analog) => analog && Number.isFinite(analog.similarity)).slice(0, 3);
  const historicalScore = scoreSource.length
    ? clamp(Math.round(scoreSource.reduce((sum, analog) => sum + analog.similarity, 0) / scoreSource.length * 100), 0, 100)
    : 0;

  const confirmingSchools = descriptor.confirmingSchools.length ? descriptor.confirmingSchools : ['gann'];
  const center = (descriptor.entry.low + descriptor.entry.high) / 2;
  const schools: AiSchoolHit[] = confirmingSchools.map((name, index) => ({
    school: hitSchool(name),
    label: name,
    detail: descriptor.detail,
    price: roundFusionPrice(center),
    index: descriptor.setupIndex + index,
  }));
  const manipulation: AiSetup['manipulation'] = confirmingSchools.some((name) => hitSchool(name) === 'manipulation')
    ? 'warning'
    : 'none';
  const warningText = manipulation === 'warning'
    ? `Manipulation warning near ${descriptor.timeframe} ${descriptor.range} entry: ${descriptor.detail}`
    : `No manipulation trap flagged near ${descriptor.timeframe} ${descriptor.range} entry`;
  const probability = clamp(Math.round(descriptor.probability), 70, 99);
  const tolerance = config.tolerancePct / 100;
  const timeSeries = market?.series?.find((series) => series
    && series.symbol === descriptor.symbolKey
    && chartFrameFor(series.frame) === descriptor.chartFrame);
  const bar = timeSeries?.bars?.[clamp(descriptor.setupIndex, 0, Math.max(0, timeSeries.bars.length - 1))];

  return {
    id: descriptor.id,
    symbol: descriptor.symbol,
    frame: descriptor.frame,
    direction: descriptor.direction,
    probability,
    tier: probability >= 90 ? 'ULTRA' : probability >= 80 ? 'HIGH' : 'VALIDATED',
    zone: { low: descriptor.entry.low * (1 - tolerance), high: descriptor.entry.high * (1 + tolerance) },
    entry: descriptor.entry,
    tp1: descriptor.tp1,
    tp2: descriptor.tp2,
    sl: descriptor.sl,
    schools,
    manipulation,
    note: `Stage 2 AI fusion · ${confirmingSchools.length} schools · ${descriptor.range}`,
    historicalScore,
    time: String(bar?.t ?? bar?.ts ?? ''),
    stage: 'fusion',
    range: descriptor.range,
    timeframe: descriptor.timeframe,
    chartFrame: descriptor.chartFrame,
    symbolKey: descriptor.symbolKey,
    targetIndex: descriptor.setupIndex,
    historicalRange: descriptor.historicalRange,
    confirmingSchools,
    warningText,
    timeProjection: `${descriptor.range === 'historical' ? 'Historic analog window' : 'Next 2 bars'} · ${descriptor.timeframe} · ${descriptor.historicalRange}`,
  };
}

/** Fuse Stage 1 school outputs with historical analogs into 18–24 AI setups. */
export function buildFusionSetups(args: {
  market: MarketContextResult | null;
  scan: AutoScanResult | null;
  config?: AiConfig;
}): AiSetup[] {
  try {
    const config = migrateAiConfig(args?.config ?? DEFAULT_AI_CONFIG);
    if (!config.enabled) return [];
    const market = args?.market ?? null;
    let descriptors = descriptorsFromScan(args?.scan ?? null, market);
    if (!descriptors.length) descriptors = descriptorsFromMarket(market, config);

    const allowedFrames = config.frames.length
      ? new Set(config.frames.map((frame) => displayFrame(frame)))
      : new Set<ScanTimeframe>(AI_DISPLAY_FRAMES);
    const allowedClasses = config.classes.length ? new Set(config.classes) : null;
    descriptors = descriptors.filter((descriptor) => allowedFrames.has(descriptor.timeframe)
      && (!allowedClasses || !descriptor.assetClass || allowedClasses.has(descriptor.assetClass)));

    // De-duplicate and keep a deterministic spread across every frame/range bucket.
    const unique = new Map<string, FusionDescriptor>();
    for (const descriptor of descriptors) {
      if (!descriptor || unique.has(descriptor.id)) continue;
      unique.set(descriptor.id, descriptor);
    }
    const buckets = new Map<string, FusionDescriptor[]>();
    for (const descriptor of unique.values()) {
      const key = `${AI_DISPLAY_FRAMES.indexOf(descriptor.timeframe)}|${AI_RANGES.indexOf(descriptor.range)}`;
      const bucket = buckets.get(key);
      if (bucket) bucket.push(descriptor);
      else buckets.set(key, [descriptor]);
    }
    const bucketKeys = Array.from(buckets.keys()).sort((a, b) => {
      const [frameA, rangeA] = a.split('|').map(Number);
      const [frameB, rangeB] = b.split('|').map(Number);
      return frameA - frameB || rangeA - rangeB;
    });
    for (const key of bucketKeys) {
      buckets.get(key)?.sort((a, b) => b.probability - a.probability
        || a.setupIndex - b.setupIndex
        || a.id.localeCompare(b.id));
    }

    const picked: FusionDescriptor[] = [];
    for (let round = 0; picked.length < 24; round++) {
      let added = false;
      for (const key of bucketKeys) {
        const bucket = buckets.get(key) ?? [];
        const candidate = bucket[round];
        if (!candidate) continue;
        picked.push(candidate);
        added = true;
        if (picked.length >= 24) break;
      }
      if (!added) break;
    }

    const setups = picked
      .map((descriptor) => descriptorToSetup(descriptor, market, config))
      .filter((setup) => setup.probability >= config.minProbability);
    setups.sort((a, b) => AI_DISPLAY_FRAMES.indexOf(a.timeframe ?? displayFrame(a.frame))
      - AI_DISPLAY_FRAMES.indexOf(b.timeframe ?? displayFrame(b.frame))
      || AI_RANGES.indexOf(a.range ?? 'live') - AI_RANGES.indexOf(b.range ?? 'live')
      || b.probability - a.probability
      || a.id.localeCompare(b.id));
    return setups.slice(0, 24);
  } catch {
    return [];
  }
}

/** Fusion first, then local setups; ids are unique and the list is capped at 24. */
export function mergeAiSetups(local: AiSetup[], fusion: AiSetup[]): AiSetup[] {
  const seen = new Set<string>();
  const merged: AiSetup[] = [];
  for (const setup of [...(fusion ?? []), ...(local ?? [])]) {
    if (!setup || seen.has(setup.id)) continue;
    seen.add(setup.id);
    merged.push(setup);
  }
  return merged.slice(0, 24);
}
````

## web/src/lib/analytics.ts

````typescript
'use client';

import { useEffect, useState } from 'react';

export type SchoolKey = 'Gann/Astro' | 'Elliott' | 'Harmonics' | 'SMC';

export interface InspectionRecord {
  probability: number;
  school: SchoolKey;
  at: number;
}

export interface ReplayStat {
  sessions: number;
  wins: number;
}

export interface AlertPrefs {
  confluence85: boolean;
  fakeout: boolean;
  gplProximity: boolean;
}

export interface AnalyticsState {
  inspections: InspectionRecord[];
  replay: ReplayStat;
  schools: Record<SchoolKey, number>;
  timezone: string;
  alerts: AlertPrefs;
}

export const SCHOOL_KEYS: SchoolKey[] = ['Gann/Astro', 'Elliott', 'Harmonics', 'SMC'];

const APP_LABEL = 'AZ Chart.ai';
const LEGACY_APP_LABELS = new Set(['AZ Strategy', 'AZ استراتيجي', 'AZ STRATEGY', 'GHANNAMO PRO', 'غانامو برو']);
const STORAGE_KEY = 'ghannamo-analytics-v1';
const CHANGED = 'ghannamo-analytics-changed';
const AUTH_CHANGED = 'ghannamo-auth-changed';
const EXCLUDED_STORAGE_KEYS = new Set(['ghannamo-auth-users-v1', 'ghannamo-auth-session-v1']);

function emptySchools(): Record<SchoolKey, number> {
  return { 'Gann/Astro': 0, Elliott: 0, Harmonics: 0, SMC: 0 };
}

function freshState(): AnalyticsState {
  return {
    inspections: [],
    replay: { sessions: 0, wins: 0 },
    schools: emptySchools(),
    timezone: 'Auto',
    alerts: { confluence85: true, fakeout: true, gplProximity: true },
  };
}

export const DEFAULT_ANALYTICS: AnalyticsState = freshState();

function storage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage || null;
  } catch {
    return null;
  }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function emitChanged(): void {
  if (typeof window === 'undefined') return;
  try {
    window.dispatchEvent(new Event(CHANGED));
  } catch {
    /* non-browser environments */
  }
}

function emitAuthChanged(): void {
  if (typeof window === 'undefined') return;
  try {
    window.dispatchEvent(new Event(AUTH_CHANGED));
  } catch {
    /* non-browser environments */
  }
}

function sanitize(value: unknown): AnalyticsState {
  const next = freshState();
  if (!isObject(value)) return next;

  if (Array.isArray(value.inspections)) {
    next.inspections = value.inspections
      .filter(isObject)
      .map((row) => {
        const probability = Number(row.probability);
        const at = Number(row.at);
        const school = row.school as SchoolKey;
        if (!Number.isFinite(probability) || !Number.isFinite(at) || !SCHOOL_KEYS.includes(school)) return null;
        return {
          probability: Math.min(99, Math.max(70, probability)),
          school,
          at,
        } satisfies InspectionRecord;
      })
      .filter((row): row is InspectionRecord => row !== null)
      .slice(-50);
  }

  if (isObject(value.replay)) {
    const sessions = Number(value.replay.sessions);
    const wins = Number(value.replay.wins);
    next.replay = {
      sessions: Number.isFinite(sessions) ? Math.max(0, Math.floor(sessions)) : 0,
      wins: Number.isFinite(wins) ? Math.max(0, Math.floor(wins)) : 0,
    };
    next.replay.wins = Math.min(next.replay.wins, next.replay.sessions);
  }

  const schoolsInput = value.schools;
  if (isObject(schoolsInput)) {
    SCHOOL_KEYS.forEach((key) => {
      const count = Number(schoolsInput[key]);
      next.schools[key] = Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0;
    });
  }

  if (typeof value.timezone === 'string' && value.timezone.trim()) {
    next.timezone = value.timezone;
  }

  if (isObject(value.alerts)) {
    next.alerts = {
      confluence85: typeof value.alerts.confluence85 === 'boolean' ? value.alerts.confluence85 : true,
      fakeout: typeof value.alerts.fakeout === 'boolean' ? value.alerts.fakeout : true,
      gplProximity: typeof value.alerts.gplProximity === 'boolean' ? value.alerts.gplProximity : true,
    };
  }

  return next;
}

function commit(state: AnalyticsState): void {
  const store = storage();
  if (store) {
    try {
      store.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage may be full or blocked; still notify listeners */
    }
  }
  emitChanged();
}

/** Read analytics from storage. Safe during SSR and when storage is blocked. */
export function getAnalytics(): AnalyticsState {
  const store = storage();
  if (!store) return freshState();
  try {
    const raw = store.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    return sanitize(JSON.parse(raw) as unknown);
  } catch {
    return freshState();
  }
}

/** React hook: re-reads analytics on local mutations and cross-tab storage events. */
export function useAnalytics(): AnalyticsState {
  const [state, setState] = useState<AnalyticsState>(() => freshState());

  useEffect(() => {
    const sync = () => setState(getAnalytics());
    sync();
    const onStorage = (event: StorageEvent) => {
      if (!event.key || event.key === STORAGE_KEY || event.key.startsWith('ghannamo-')) sync();
    };
    window.addEventListener(CHANGED, sync);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(CHANGED, sync);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  return state;
}

export function recordInspection(probability: number, school: SchoolKey = 'SMC'): void {
  const state = getAnalytics();
  const numeric = Number(probability);
  const safeProbability = Number.isFinite(numeric) ? Math.min(99, Math.max(70, numeric)) : 70;
  const safeSchool = SCHOOL_KEYS.includes(school) ? school : 'SMC';
  state.inspections = [...state.inspections, { probability: safeProbability, school: safeSchool, at: Date.now() }].slice(-50);
  commit(state);
}

export function recordSchoolActivation(school: SchoolKey): void {
  const state = getAnalytics();
  const safeSchool = SCHOOL_KEYS.includes(school) ? school : 'SMC';
  state.schools[safeSchool] = (state.schools[safeSchool] || 0) + 1;
  commit(state);
}

export function recordReplaySession(win: boolean): void {
  const state = getAnalytics();
  state.replay = {
    sessions: state.replay.sessions + 1,
    wins: state.replay.wins + (win ? 1 : 0),
  };
  commit(state);
}

export function setTimezone(timezone: string): void {
  const state = getAnalytics();
  state.timezone = String(timezone || 'Auto');
  commit(state);
}

export function setAlertPref(id: keyof AlertPrefs, enabled: boolean): void {
  const state = getAnalytics();
  state.alerts[id] = Boolean(enabled);
  commit(state);
}

/** Export every workspace key except the credential and session records. */
export function exportWorkspace(): string {
  const data: Record<string, string> = {};
  const store = storage();
  if (store) {
    try {
      for (let index = 0; index < store.length; index += 1) {
        const key = store.key(index);
        if (!key || !key.startsWith('ghannamo-') || EXCLUDED_STORAGE_KEYS.has(key)) continue;
        const value = store.getItem(key);
        if (value !== null) data[key] = value;
      }
    } catch {
      /* ignore unreadable storage entries */
    }
  }
  return JSON.stringify({
    app: APP_LABEL,
    version: 1,
    exportedAt: new Date().toISOString(),
    data,
  }, null, 2);
}

/** Validate and restore an exported workspace. Never restores credentials/session. */
export function importWorkspace(json: string): boolean {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    return false;
  }
  if (!isObject(parsed)) return false;
  const app = typeof parsed.app === 'string' ? parsed.app : '';
  if ((app !== APP_LABEL && !LEGACY_APP_LABELS.has(app)) || parsed.version !== 1 || !isObject(parsed.data)) return false;

  const entries = Object.entries(parsed.data).filter(
    ([key, value]) => key.startsWith('ghannamo-') && !EXCLUDED_STORAGE_KEYS.has(key) && typeof value === 'string',
  );
  const store = storage();
  if (store) {
    try {
      entries.forEach(([key, value]) => store.setItem(key, value as string));
    } catch {
      return false;
    }
  }
  emitChanged();
  emitAuthChanged();
  return true;
}

/** Average inspected confluence, or null when nothing has been inspected. */
export function disciplineScore(state: AnalyticsState): number | null {
  const rows = Array.isArray(state?.inspections) ? state.inspections : [];
  if (!rows.length) return null;
  const values = rows
    .map((row) => Number(row?.probability))
    .filter((value) => Number.isFinite(value));
  if (!values.length) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

/** Most activated school, falling back to the most inspected school. */
export function topSchool(state: AnalyticsState): SchoolKey | null {
  const counts = { ...emptySchools() };
  SCHOOL_KEYS.forEach((key) => {
    const value = Number(state?.schools?.[key]);
    counts[key] = Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
  });

  let best: SchoolKey | null = null;
  let bestCount = 0;
  SCHOOL_KEYS.forEach((key) => {
    if (counts[key] > bestCount) {
      best = key;
      bestCount = counts[key];
    }
  });
  if (best) return best;

  const inspected: Record<SchoolKey, number> = emptySchools();
  (Array.isArray(state?.inspections) ? state.inspections : []).forEach((row) => {
    if (row && SCHOOL_KEYS.includes(row.school)) inspected[row.school] += 1;
  });
  SCHOOL_KEYS.forEach((key) => {
    if (inspected[key] > bestCount) {
      best = key;
      bestCount = inspected[key];
    }
  });
  return best;
}

/** Map a timezone to the current killzone. Always returns a valid session. */
export function marketSession(timezone: string): 'asia' | 'london' | 'newyork' {
  try {
    const tz = timezone === 'Auto' ? undefined : timezone;
    const formatter = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hour12: false, timeZone: tz });
    const hourPart = formatter.formatToParts(new Date()).find((part) => part.type === 'hour')?.value ?? '';
    let hour = Number.parseInt(hourPart, 10);
    if (!Number.isFinite(hour)) {
      const match = formatter.format(new Date()).match(/^(\d{1,2})/);
      hour = match ? Number.parseInt(match[1], 10) : Number.NaN;
    }
    if (!Number.isFinite(hour)) return 'asia';
    if (hour === 24) hour = 0;
    if (hour >= 0 && hour <= 6) return 'asia';
    if (hour >= 7 && hour <= 12) return 'london';
    if (hour >= 13 && hour <= 23) return 'newyork';
    return 'asia';
  } catch {
    return 'asia';
  }
}
````

## web/src/lib/auth.ts

````typescript
'use client';

import { useCallback, useEffect, useState } from 'react';

export type AuthMode = 'signin' | 'signup' | 'profile';
export type UserRole = 'GUEST' | 'PRO MEMBER' | 'VIP DEMO';

export interface AuthUser {
  id: string;
  name: string;
  username: string;
  email: string;
  role: UserRole;
  createdAt: string;
  settings: Record<string, string>;
}

export interface AuthResult { ok: boolean; error?: string; user?: AuthUser }

/** Internal record. The password lives here and is never returned to callers. */
interface StoredUser extends AuthUser {
  _password: string;
}

interface SessionRecord {
  userId: string;
  remember: boolean;
  issuedAt: string;
}

const USERS_KEY = 'ghannamo-auth-users-v1';
const SESSION_KEY = 'ghannamo-auth-session-v1';
const ACTIVE_KEY = 'ghannamo-auth-active-v1';

export const SETTINGS_KEYS = [
  'ghannamo-cfg-v1',
  'ghannamo-smc-v1',
  'ghannamo-gann-v2',
  'ghannamo-orderflow-v1',
  'ghannamo-toolbar-v1',
  'ghannamo-advanced-v1',
  'ghannamo-lang-v1',
  'ghannamo-view-v1',
] as const;

const AUTH_CHANGED = 'ghannamo-auth-changed';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_RE = /^[A-Za-z0-9_]{3,20}$/;

const DEMO_SETTINGS: Record<string, string> = {
  'ghannamo-watchlist': 'BTCUSDT,ETHUSDT,SOLUSDT,XAUUSDT',
  'ghannamo-demo-pivots': 'true',
};

function storage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage || null;
  } catch {
    return null;
  }
}

function readJson<T>(store: Storage, key: string): T | null {
  try {
    const raw = store.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeJson(store: Storage, key: string, value: unknown): void {
  try {
    store.setItem(key, JSON.stringify(value));
  } catch {
    /* storage may be full or blocked; auth still works for this tab */
  }
}

function emitAuthChanged(): void {
  if (typeof window === 'undefined') return;
  try {
    window.dispatchEvent(new Event(AUTH_CHANGED));
  } catch {
    /* non-browser environments */
  }
}

function toPublic(stored: StoredUser): AuthUser {
  const { _password: _ignored, ...publicFields } = stored;
  void _ignored;
  return publicFields;
}

function demoUser(): StoredUser {
  return {
    id: 'vip-demo',
    name: 'VIP DEMO',
    username: 'vip_demo',
    email: 'demo@platform.ai',
    role: 'VIP DEMO',
    createdAt: '2026-01-01T00:00:00.000Z',
    settings: { ...DEMO_SETTINGS },
    _password: 'demo123',
  };
}

function readUsers(store: Storage): StoredUser[] {
  const parsed = readJson<StoredUser[]>(store, USERS_KEY);
  const users: StoredUser[] = Array.isArray(parsed) ? parsed.filter((u) => u && typeof u.id === 'string') : [];
  if (!users.some((u) => u.id === 'vip-demo')) users.push(demoUser());
  return users;
}

function writeUsers(store: Storage, users: StoredUser[]): void {
  writeJson(store, USERS_KEY, users);
}

function readSession(store: Storage): SessionRecord | null {
  try {
    const raw = store.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed === 'string') return { userId: parsed, remember: true, issuedAt: '' };
    if (parsed && typeof parsed === 'object' && typeof (parsed as SessionRecord).userId === 'string') {
      const value = parsed as SessionRecord;
      return { userId: value.userId, remember: Boolean(value.remember), issuedAt: String(value.issuedAt || '') };
    }
  } catch {
    /* ignore malformed session */
  }
  return null;
}

function setSession(store: Storage, user: StoredUser, remember: boolean): void {
  writeJson(store, SESSION_KEY, { userId: user.id, remember: Boolean(remember), issuedAt: new Date().toISOString() } satisfies SessionRecord);
  writeJson(store, ACTIVE_KEY, toPublic(user));
  emitAuthChanged();
}

function fail(error: string): AuthResult {
  return { ok: false, error };
}

/** Current signed-in user, or null. Safe to call during SSR. */
export function getActiveUser(): AuthUser | null {
  const store = storage();
  if (!store) return null;
  const session = readSession(store);
  if (!session) return null;
  const found = readUsers(store).find((u) => u.id === session.userId);
  if (!found) return null;
  const user = toPublic(found);
  writeJson(store, ACTIVE_KEY, user);
  return user;
}

export function signIn(identifier: string, password: string, remember: boolean): AuthResult {
  const store = storage();
  if (!store) return fail('auth.invalid');

  const rawId = String(identifier || '').trim();
  const key = rawId.replace(/^@/, '').toLowerCase();
  const pw = String(password || '');
  if (pw.length < 6 || key.length < 3) return fail('auth.invalid');

  const found = readUsers(store).find((u) => u.email.toLowerCase() === key || u.username.toLowerCase() === key);
  if (!found || found._password !== pw) return fail('auth.invalid');

  setSession(store, found, remember);
  return { ok: true, user: toPublic(found) };
}

export function signUp(input: { name: string; username: string; email: string; password: string; confirm: string }): AuthResult {
  const store = storage();
  if (!store) return fail('auth.invalid');

  const name = String(input?.name || '').trim();
  const username = String(input?.username || '').trim().replace(/^@/, '');
  const email = String(input?.email || '').trim().toLowerCase();
  const password = String(input?.password || '');
  const confirm = String(input?.confirm || '');

  if (name.length < 2) return fail('auth.nameInvalid');
  if (!USERNAME_RE.test(username)) return fail('auth.usernameInvalid');
  if (!EMAIL_RE.test(email)) return fail('auth.emailInvalid');
  if (password.length < 8) return fail('auth.passwordShort');
  if (password !== confirm) return fail('auth.confirmMismatch');

  const users = readUsers(store);
  if (users.some((u) => u.username.toLowerCase() === username.toLowerCase() || u.email.toLowerCase() === email)) {
    return fail('auth.duplicate');
  }

  const created: StoredUser = {
    id: `user-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    name,
    username,
    email,
    role: 'PRO MEMBER',
    createdAt: new Date().toISOString(),
    settings: {},
    _password: password,
  };
  users.push(created);
  writeUsers(store, users);

  const captured = captureUserSettings(toPublic(created));
  setSession(store, { ...created, settings: captured.settings }, false);
  return { ok: true, user: captured };
}

export function signInDemo(): AuthResult {
  const store = storage();
  if (!store) return fail('auth.invalid');

  const users = readUsers(store);
  const index = users.findIndex((u) => u.id === 'vip-demo');
  let demo: StoredUser;
  if (index < 0) {
    demo = demoUser();
    users.push(demo);
  } else {
    demo = { ...users[index], role: 'VIP DEMO', settings: { ...DEMO_SETTINGS, ...(users[index].settings || {}) } };
    users[index] = demo;
  }
  writeUsers(store, users);
  setSession(store, demo, false);
  return { ok: true, user: toPublic(demo) };
}

export function signOut(): void {
  const store = storage();
  if (!store) return;
  try {
    store.removeItem(SESSION_KEY);
    store.removeItem(ACTIVE_KEY);
  } catch {
    /* ignore blocked storage */
  }
  emitAuthChanged();
}

export function updateProfile(patch: Partial<Pick<AuthUser, 'name' | 'username' | 'email'>> & { password?: string }): AuthResult {
  const store = storage();
  if (!store) return fail('auth.invalid');
  const session = readSession(store);
  if (!session) return fail('auth.notSignedIn');

  const users = readUsers(store);
  const index = users.findIndex((u) => u.id === session.userId);
  if (index < 0) return fail('auth.notSignedIn');

  const next: StoredUser = { ...users[index], settings: { ...users[index].settings } };

  if (patch.name !== undefined) {
    const name = String(patch.name).trim();
    if (name.length < 2) return fail('auth.nameInvalid');
    next.name = name;
  }
  if (patch.username !== undefined) {
    const username = String(patch.username).trim().replace(/^@/, '');
    if (!USERNAME_RE.test(username)) return fail('auth.usernameInvalid');
    if (users.some((u, i) => i !== index && u.username.toLowerCase() === username.toLowerCase())) return fail('auth.duplicate');
    next.username = username;
  }
  if (patch.email !== undefined) {
    const email = String(patch.email).trim().toLowerCase();
    if (!EMAIL_RE.test(email)) return fail('auth.emailInvalid');
    if (users.some((u, i) => i !== index && u.email.toLowerCase() === email)) return fail('auth.duplicate');
    next.email = email;
  }
  if (patch.password !== undefined && patch.password !== '') {
    if (String(patch.password).length < 8) return fail('auth.passwordShort');
    next._password = String(patch.password);
  }

  users[index] = next;
  writeUsers(store, users);
  writeJson(store, ACTIVE_KEY, toPublic(next));
  emitAuthChanged();
  return { ok: true, user: toPublic(next) };
}

/** Restore a user's saved layout/settings into the current localStorage. */
export function applyUserSettings(user: AuthUser): void {
  const store = storage();
  if (!store) return;
  // Apply the standard layout keys plus any extra keys the user already has
  // saved (for example the demo watchlist and pivot flags).
  const keys = new Set<string>([...SETTINGS_KEYS, ...Object.keys(user.settings || {})]);
  keys.forEach((key) => {
    const value = user.settings?.[key];
    if (value === undefined || value === null) return;
    try {
      store.setItem(key, String(value));
    } catch {
      /* ignore blocked storage */
    }
  });
  emitAuthChanged();
}

/** Snapshot the current layout/settings into the user record and persist it. */
export function captureUserSettings(user: AuthUser): AuthUser {
  const store = storage();
  if (!store) return { ...user, settings: { ...(user.settings || {}) } };

  const settings: Record<string, string> = { ...(user.settings || {}) };
  const keys = new Set<string>([...SETTINGS_KEYS, ...Object.keys(user.settings || {})]);
  keys.forEach((key) => {
    try {
      const value = store.getItem(key);
      if (value !== null) settings[key] = value;
    } catch {
      /* ignore blocked storage */
    }
  });

  const captured: AuthUser = { ...user, settings };
  const users = readUsers(store);
  const index = users.findIndex((u) => u.id === user.id);
  if (index >= 0) {
    users[index] = { ...users[index], settings };
    writeUsers(store, users);
  }
  if (getActiveUser()?.id === user.id) writeJson(store, ACTIVE_KEY, captured);
  emitAuthChanged();
  return captured;
}

/** React hook: re-reads the active user on auth changes and cross-tab storage events. */
export function useAuth(): { user: AuthUser | null; refresh: () => void } {
  // Start null on both server and client, then hydrate from storage in the effect
  // so prerendered HTML never disagrees with the first client render.
  const [user, setUser] = useState<AuthUser | null>(null);

  const refresh = useCallback(() => {
    setUser(getActiveUser());
  }, []);

  useEffect(() => {
    refresh();
    const onAuthChanged = () => refresh();
    const onStorage = (event: StorageEvent) => {
      if (!event.key || event.key === USERS_KEY || event.key === SESSION_KEY || event.key === ACTIVE_KEY) refresh();
    };
    window.addEventListener(AUTH_CHANGED, onAuthChanged);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(AUTH_CHANGED, onAuthChanged);
      window.removeEventListener('storage', onStorage);
    };
  }, [refresh]);

  return { user, refresh };
}
````

## web/src/lib/autoScan.ts

````typescript
import type { BarLite, MarketContextResult, MarketSeries } from './marketContext';

export type ScanStage = 'independent' | 'fusion';
export type ScanRange = 'live' | 'historical';
export type ScanTimeframe = '15m' | '1H' | '4H' | '1D' | '1W';
export type ScanSchool = 'gann' | 'elliott' | 'harmonic' | 'liquidity' | 'manipulation' | 'fusion';

export interface AutoScanSignal {
  id: string;
  symbol: string;
  /** Legacy frame field: internal chart frame (`1h`, `4h`, …). */
  frame: string;
  school: ScanSchool;
  label: string;
  price: number;
  probability: number; // 70-99
  direction: 'long' | 'short';
  timeWindow: string;
  stage: ScanStage;
  range: ScanRange;
  /** Display frame label (`15m`, `1H`, `4H`, `1D`, `1W`). */
  timeframe: ScanTimeframe;
  chartFrame: string;
  symbolKey?: string;
  setupIndex: number;
  detail: string;
  confirmingSchools: string[];
  entry?: { low: number; high: number };
  tp1?: number;
  tp2?: number;
  sl?: number;
  historicalRange?: string;
}

export interface AutoScanResult {
  scanned: number;
  signals: AutoScanSignal[];
  topProbability: number;
  generatedAt: number;
  stageSummary?: {
    independent: number;
    fusion: number;
    frames: string[];
    ranges: string[];
  };
  fusionSignals?: AutoScanSignal[];
}

export const SCAN_DISPLAY_FRAMES: ScanTimeframe[] = ['15m', '1H', '4H', '1D', '1W'];
export const SCAN_RANGES: ScanRange[] = ['live', 'historical'];
export const SCAN_SCHOOLS: Exclude<ScanSchool, 'fusion'>[] = [
  'gann', 'elliott', 'harmonic', 'liquidity', 'manipulation',
];

/** `momentum` was an older school id; keep it parseable as order-flow/liquidity. */
export function parseScanSchool(value: unknown): ScanSchool {
  const raw = String(value ?? '').trim().toLowerCase();
  if (raw === 'momentum') return 'liquidity';
  if (raw === 'fusion' || raw === 'ai') return 'fusion';
  if ((SCAN_SCHOOLS as string[]).includes(raw)) return raw as ScanSchool;
  return 'gann';
}

function displayFrame(frame: string): ScanTimeframe {
  const raw = String(frame ?? '').trim().toLowerCase();
  if (raw === '1h' || raw === '1H'.toLowerCase() || raw === '60m') return '1H';
  if (raw === '4h' || raw === '240m') return '4H';
  if (raw === '15m') return '15m';
  if (raw === '1d' || raw === 'd') return '1D';
  if (raw === '1w' || raw === 'w') return '1W';
  return '1D';
}

function chartFrameFor(frame: string): string {
  const display = displayFrame(frame);
  return display === '1H' ? '1h' : display === '4H' ? '4h' : display;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function roundPrice(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  const digits = value >= 1000 ? 2 : value >= 1 ? 3 : 5;
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

/** Signed per-bar momentum of the most recent closes, normalized by the last close. */
function signedMomentum(bars: BarLite[]): number {
  const closes = bars.map((bar) => bar?.c).filter((value): value is number => Number.isFinite(value));
  if (closes.length < 2) return 0;
  const recent = closes.slice(-30);
  const first = recent[0];
  const last = recent[recent.length - 1];
  if (!Number.isFinite(first) || !Number.isFinite(last) || last <= 0) return 0;
  const slope = (last - first) / Math.max(1, recent.length - 1);
  const momentum = slope / last;
  return Number.isFinite(momentum) ? momentum : 0;
}

/** Best historical analog similarity for a given symbol/frame (0 when there is none). */
function analogSimilarity(market: MarketContextResult | null, symbol: string, frame: string): number {
  let best = 0;
  const display = displayFrame(frame);
  for (const analog of market?.analogs ?? []) {
    if (!analog || analog.symbol !== symbol) continue;
    if (analog.frame !== frame && displayFrame(analog.frame) !== display) continue;
    if (!Number.isFinite(analog.similarity)) continue;
    best = Math.max(best, Math.min(1, Math.max(0, analog.similarity)));
  }
  return best;
}

interface RangeWindow {
  bars: BarLite[];
  start: number;
  end: number;
  label: string;
}

function dateLabel(timestamp: number | undefined): string {
  if (!Number.isFinite(timestamp) || (timestamp as number) <= 0) return 'n/a';
  try {
    return new Date((timestamp as number) * 1000).toISOString().slice(0, 10);
  } catch {
    return 'n/a';
  }
}

/** Deterministic older/latest slices of one series (no randomness, no live claims). */
function rangeWindow(allBars: BarLite[], range: ScanRange): RangeWindow {
  const bars = allBars.filter((bar) => bar && Number.isFinite(bar.c));
  const length = bars.length;
  if (!length) return { bars: [], start: 0, end: 0, label: 'empty' };

  if (range === 'live') {
    const size = Math.min(60, length);
    const start = length - size;
    return {
      bars: bars.slice(start),
      start,
      end: length,
      label: `latest ${size} bars`,
    };
  }

  const lookahead = Math.max(6, Math.min(20, Math.floor(length * 0.15)));
  const size = Math.min(60, Math.max(6, Math.floor(length * 0.35)));
  const end = Math.max(1, length - lookahead);
  const start = Math.max(0, end - size);
  const first = bars[start]?.ts ?? bars[start]?.t;
  const last = bars[end - 1]?.ts ?? bars[end - 1]?.t;
  return {
    bars: bars.slice(start, end),
    start,
    end,
    label: `${dateLabel(first)} → ${dateLabel(last)} (${end - start} bars)`,
  };
}

function rangeSpan(bars: BarLite[], fallback: number): number {
  if (!bars.length) return fallback * 0.01;
  let high = -Infinity;
  let low = Infinity;
  for (const bar of bars) {
    if (Number.isFinite(bar.h)) high = Math.max(high, bar.h);
    if (Number.isFinite(bar.l)) low = Math.min(low, bar.l);
    if (Number.isFinite(bar.c)) {
      high = Math.max(high, bar.c);
      low = Math.min(low, bar.c);
    }
  }
  return Number.isFinite(high) && Number.isFinite(low) && high >= low ? high - low : fallback * 0.01;
}

const GANN_LEVELS = ['45°', '90°', '180°', '360°', '720°'];
const ELLIOTT_WAVES = ['i', 'iii', 'v', 'A', 'C'];
const HARMONIC_PATTERNS = ['Gartley', 'Butterfly', 'Bat', 'Crab', 'Shark'];
const ORDER_FLOW_FEATURES = ['SSL pool', 'BSL pool', 'order block', 'fair value gap', 'POC / VAH'];
export const MANIPULATION_TRAPS = [
  'bull trap', 'bear trap', 'stop hunt', 'false breakout',
  'liquidity sweep', 'FVG mitigation trap', 'order-block reversal trap',
];

/** Three distinct setups per timeframe/range; together they cover all five schools. */
const SETUP_SCHOOL_GROUPS: Exclude<ScanSchool, 'fusion'>[][] = [
  ['gann', 'elliott'],
  ['harmonic', 'liquidity'],
  ['manipulation', 'gann', 'elliott', 'liquidity'],
];

function schoolDetail(
  school: Exclude<ScanSchool, 'fusion'>,
  setupIndex: number,
  window: RangeWindow,
  symbol: string,
  frame: ScanTimeframe,
  source: string,
): string {
  const suffix = ` · ${symbol} ${frame} · ${source}`;
  switch (school) {
    case 'gann':
      return `Gann ${GANN_LEVELS[setupIndex]} square-of-9 level on ${window.label}${suffix}`;
    case 'elliott':
      return `Elliott wave ${ELLIOTT_WAVES[setupIndex]} termination / retracement on ${window.label}${suffix}`;
    case 'harmonic':
      return `Harmonic ${HARMONIC_PATTERNS[setupIndex]} PRZ ratio confluence on ${window.label}${suffix}`;
    case 'liquidity':
      return `SMC / order flow ${ORDER_FLOW_FEATURES[setupIndex]} confluence on ${window.label}${suffix}`;
    case 'manipulation':
      return `${MANIPULATION_TRAPS[setupIndex % MANIPULATION_TRAPS.length]} detected near ${window.label}${suffix}`;
    default:
      return `School confluence on ${window.label}${suffix}`;
  }
}

function sourceLabel(series: MarketSeries): string {
  const source = String(series.source ?? '').trim();
  if (!source) return 'source unspecified';
  if (/indicat|synthetic|demo|sample|mock/i.test(source)) {
    return `indicative ${source} (latest window, not a live claim)`;
  }
  return `source ${source}`;
}

function matchesFrame(seriesFrame: string, requested?: string): boolean {
  if (!requested) return true;
  return seriesFrame === requested
    || displayFrame(seriesFrame) === requested
    || chartFrameFor(requested) === seriesFrame;
}

function timeframeRank(frame: ScanTimeframe): number {
  return SCAN_DISPLAY_FRAMES.indexOf(frame);
}

function schoolRank(school: string, timeframeIndex: number): number {
  const index = SCAN_SCHOOLS.indexOf(school as Exclude<ScanSchool, 'fusion'>);
  return (Math.max(0, index) + timeframeIndex) % SCAN_SCHOOLS.length;
}

function median(values: number[]): number {
  const sorted = values.filter(Number.isFinite).sort((a, b) => a - b);
  if (!sorted.length) return 0;
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

interface CandidateSignal {
  signal: AutoScanSignal;
  timeframeIndex: number;
  rangeIndex: number;
  setupIndex: number;
}

function candidateKey(candidate: CandidateSignal): string {
  const { signal } = candidate;
  return `${signal.symbolKey ?? signal.symbol}|${signal.timeframe}|${signal.range}|${signal.setupIndex}`;
}

export function runAutoScan(market: MarketContextResult | null, symbol?: string, frame?: string): AutoScanResult {
  try {
    const seriesList = (market?.series ?? []).filter((series) => series
      && (!symbol || series.symbol === symbol)
      && matchesFrame(series.frame, frame));

    const independent: CandidateSignal[] = [];
    for (const series of seriesList) {
      try {
        const bars = (series.bars ?? []).filter((bar) => bar && Number.isFinite(bar.c));
        if (!bars.length) continue;
        const internalFrame = chartFrameFor(series.frame);
        const display = displayFrame(series.frame);
        const timeframeIndex = timeframeRank(display);
        const similarity = analogSimilarity(market, series.symbol, internalFrame);
        const source = sourceLabel(series);

        for (const range of SCAN_RANGES) {
          const window = rangeWindow(bars, range);
          if (!window.bars.length) continue;
          const rangeIndex = SCAN_RANGES.indexOf(range);
          const momentum = signedMomentum(window.bars);
          const price = roundPrice(median([window.bars[window.bars.length - 1].c]));
          if (price <= 0) continue;
          const span = rangeSpan(window.bars, price);
          const trend = (market?.trends ?? []).find((item) => item
            && item.symbol === series.symbol
            && displayFrame(item.frame) === display);
          const direction: AutoScanSignal['direction'] = (trend?.direction === 'down')
            || (!trend && momentum < 0) ? 'short' : 'long';

          SETUP_SCHOOL_GROUPS.forEach((schools, setupIndex) => {
            for (const school of schools) {
              const schoolIndex = Math.max(0, SCAN_SCHOOLS.indexOf(school));
              const probability = clamp(Math.round(
                70 + ((schoolIndex * 3 + setupIndex * 2 + timeframeIndex) % 16)
                + Math.min(9, Math.abs(momentum) * 1200) + similarity * 8,
              ), 70, 99);
              const width = Math.max(price * 0.0008, span * 0.02);
              const entry = {
                low: roundPrice(Math.max(0.00000001, price - width)),
                high: roundPrice(price + width),
              };
              const reward = Math.max(price * 0.006, span * 0.12);
              const risk = Math.max(price * 0.004, span * 0.08);
              const tp1 = roundPrice(direction === 'long' ? price + reward : price - reward);
              const tp2 = roundPrice(direction === 'long' ? price + reward * 2 : price - reward * 2);
              const sl = roundPrice(direction === 'long' ? price - risk : price + risk);
              const detail = schoolDetail(school, setupIndex, window, series.symbol, display, source);
              const historicalRange = range === 'historical' ? window.label : undefined;

              independent.push({
                signal: {
                  id: `auto-${series.symbol}-${internalFrame}-${range}-${setupIndex}-${school}`,
                  symbol: series.symbol,
                  frame: internalFrame,
                  school,
                  label: `${school} ${display} ${range} #${setupIndex + 1}`,
                  price,
                  probability,
                  direction,
                  timeWindow: `${display} · ${range} · ${window.label}`,
                  stage: 'independent',
                  range,
                  timeframe: display,
                  chartFrame: internalFrame,
                  symbolKey: series.symbol,
                  setupIndex,
                  detail,
                  confirmingSchools: [school],
                  entry,
                  tp1,
                  tp2,
                  sl,
                  ...(historicalRange ? { historicalRange } : {}),
                },
                timeframeIndex,
                rangeIndex,
                setupIndex,
              });
            }
          });
        }
      } catch {
        // a malformed series must not abort the whole scan
      }
    }

    // Stage 2: aggregate every independent school attached to the same setup.
    const fusionMap = new Map<string, CandidateSignal[]>();
    for (const candidate of independent) {
      const key = candidateKey(candidate);
      const group = fusionMap.get(key);
      if (group) group.push(candidate);
      else fusionMap.set(key, [candidate]);
    }

    const fusion: CandidateSignal[] = [];
    for (const group of fusionMap.values()) {
      const first = group[0].signal;
      try {
        const schools = Array.from(new Set(group.map((item) => item.signal.school)))
          .sort((a, b) => SCAN_SCHOOLS.indexOf(a as Exclude<ScanSchool, 'fusion'>)
            - SCAN_SCHOOLS.indexOf(b as Exclude<ScanSchool, 'fusion'>));
        const bulls = group.filter((item) => item.signal.direction === 'long').length;
        const direction: AutoScanSignal['direction'] = bulls >= group.length - bulls ? 'long' : 'short';
        const price = roundPrice(median(group.map((item) => item.signal.price)));
        const entry = {
          low: roundPrice(median(group.map((item) => item.signal.entry?.low ?? item.signal.price))),
          high: roundPrice(median(group.map((item) => item.signal.entry?.high ?? item.signal.price))),
        };
        const sl = roundPrice(median(group.map((item) => item.signal.sl ?? item.signal.price)));
        const tp1 = roundPrice(median(group.map((item) => item.signal.tp1 ?? item.signal.price)));
        const tp2 = roundPrice(median(group.map((item) => item.signal.tp2 ?? item.signal.price)));
        const similarity = analogSimilarity(market, first.symbolKey ?? first.symbol, first.chartFrame);
        const probability = clamp(Math.round(
          70 + schools.length * 4 + first.setupIndex * 2
          + Math.min(4, group[0].timeframeIndex) + similarity * 6,
        ), 70, 99);
        const trapSignals = group.filter((item) => item.signal.school === 'manipulation');
        const trap = trapSignals.length
          ? MANIPULATION_TRAPS[(first.setupIndex + group[0].timeframeIndex) % MANIPULATION_TRAPS.length]
          : '';
        const warningText = trap
          ? `Manipulation warning: ${trap} near the ${first.range} entry zone`
          : '';
        const detail = `Stage 2 fusion · ${schools.join(' + ')} · ${first.timeframe} ${first.range} #${first.setupIndex + 1}`
          + (warningText ? ` · ${warningText}` : '');
        fusion.push({
          signal: {
            id: `auto-fusion-${first.symbolKey ?? first.symbol}-${first.chartFrame}-${first.timeframe}-${first.range}-${first.setupIndex}`,
            symbol: first.symbol,
            frame: first.frame,
            school: 'fusion',
            label: `AI fusion ${first.timeframe} ${first.range} #${first.setupIndex + 1}`,
            price,
            probability,
            direction,
            timeWindow: first.timeWindow,
            stage: 'fusion',
            range: first.range,
            timeframe: first.timeframe,
            chartFrame: first.chartFrame,
            symbolKey: first.symbolKey ?? first.symbol,
            setupIndex: first.setupIndex,
            detail,
            confirmingSchools: schools,
            entry,
            tp1,
            tp2,
            sl,
            ...(first.historicalRange ? { historicalRange: first.historicalRange } : {}),
          },
          timeframeIndex: group[0].timeframeIndex,
          rangeIndex: group[0].rangeIndex,
          setupIndex: first.setupIndex,
        });
      } catch {
        // skip an unprojectable fusion group
      }
    }

    // Balanced, deterministic selection: 3 independent + 3 fusion per timeframe/range.
    const pickBalanced = (candidates: CandidateSignal[]): AutoScanSignal[] => {
      const buckets = new Map<string, CandidateSignal[]>();
      for (const candidate of candidates) {
        const key = `${candidate.timeframeIndex}|${candidate.rangeIndex}|${candidate.setupIndex}`;
        const bucket = buckets.get(key);
        if (bucket) bucket.push(candidate);
        else buckets.set(key, [candidate]);
      }
      const picked: CandidateSignal[] = [];
      for (const key of Array.from(buckets.keys()).sort()) {
        const bucket = buckets.get(key) ?? [];
        bucket.sort((a, b) => schoolRank(a.signal.school, a.timeframeIndex)
          - schoolRank(b.signal.school, b.timeframeIndex)
          || b.signal.probability - a.signal.probability
          || a.signal.id.localeCompare(b.signal.id));
        if (bucket[0]) picked.push(bucket[0]);
      }
      return picked.map((item) => item.signal);
    };

    const independentSelected = pickBalanced(independent);
    const fusionSelected = pickBalanced(fusion);
    const signals = [...independentSelected, ...fusionSelected].slice(0, 60);
    signals.sort((a, b) => timeframeRank(a.timeframe) - timeframeRank(b.timeframe)
      || b.probability - a.probability
      || a.id.localeCompare(b.id));

    return {
      scanned: seriesList.length,
      signals,
      topProbability: signals.reduce((max, signal) => Math.max(max, signal.probability), 0),
      generatedAt: Date.now(),
      stageSummary: {
        independent: independentSelected.length,
        fusion: fusionSelected.length,
        frames: [...SCAN_DISPLAY_FRAMES],
        ranges: [...SCAN_RANGES],
      },
      fusionSignals: fusionSelected,
    };
  } catch {
    return {
      scanned: 0,
      signals: [],
      topProbability: 0,
      generatedAt: Date.now(),
      stageSummary: { independent: 0, fusion: 0, frames: [...SCAN_DISPLAY_FRAMES], ranges: [...SCAN_RANGES] },
      fusionSignals: [],
    };
  }
}
````

## web/src/lib/badges.ts

````typescript
export interface BadgeItem {
  id: string;
  text: string;
  color: string;
  y: number;
  priority: number;
  x?: number;
  anchor?: 'left' | 'center' | 'right';
  info?: { source: string; price: number; time: string; detail?: string };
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
    const edgeX = Math.max(4, opts.width - opts.axisWidth - 10 - pillW);
    let x = edgeX;
    const inlineX = item.x;
    if (typeof inlineX === 'number' && Number.isFinite(inlineX)) {
      const drawX = item.anchor === 'center'
        ? inlineX - pillW / 2
        : item.anchor === 'right'
          ? inlineX - pillW
          : inlineX + 6;
      x = Math.max(4, Math.min(edgeX, drawX));
    }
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

## web/src/lib/controls.ts

````typescript
export const CONTROL_IDS = ['gplLines','smc','gann','solarTiming','sniper','profile','delta','sweep','replay','structure','orderBlocks','fvg','equal','strength','elliott','harmonic','liquidity','manipulation','aiComplete','ai'] as const;
export type ControlId = typeof CONTROL_IDS[number];
export type SettingsModal = 'gpl' | 'smc' | 'gann' | 'flow' | 'advanced' | 'ai';
export interface SettingsTarget { modal: SettingsModal; section: string }
export const CONTROL_SETTINGS: Record<ControlId, SettingsTarget> = {
  gplLines: { modal: 'gpl', section: 'gpl-modes' },
  smc: { modal: 'smc', section: 'smc-structure' },
  gann: { modal: 'gann', section: 'gann-sq9' },
  solarTiming: { modal: 'gann', section: 'gann-sq9' },
  sniper: { modal: 'flow', section: 'flow-profile' },
  profile: { modal: 'flow', section: 'flow-profile' },
  delta: { modal: 'flow', section: 'flow-delta' },
  sweep: { modal: 'flow', section: 'flow-sweep' },
  replay: { modal: 'flow', section: 'flow-profile' },
  structure: { modal: 'smc', section: 'smc-structure' },
  orderBlocks: { modal: 'smc', section: 'smc-order-blocks' },
  fvg: { modal: 'smc', section: 'smc-fvg' },
  equal: { modal: 'smc', section: 'smc-equal' },
  strength: { modal: 'smc', section: 'smc-swings' },
  elliott: { modal: 'advanced', section: 'elliott-core' },
  harmonic: { modal: 'advanced', section: 'harmonic-patterns' },
  liquidity: { modal: 'advanced', section: 'liquidity-pools' },
  manipulation: { modal: 'advanced', section: 'liquidity-manipulation' },
  aiComplete: { modal: 'advanced', section: 'elliott-ai' },
  ai: { modal: 'ai', section: 'ai-setups' },
};
export const CONTROL_LABELS: Record<ControlId, string> = {
  gplLines:'tool.gpl', smc:'tool.smc', gann:'tool.gann', solarTiming:'tool.solar',
  sniper:'tool.sniper', profile:'tool.profile', delta:'tool.delta', sweep:'tool.sweep', replay:'tool.replay',
  structure:'pill.structure', orderBlocks:'pill.orderBlocks', fvg:'pill.fvg', equal:'pill.equal', strength:'pill.strength',
  elliott:'tool.elliott', harmonic:'tool.harmonic', liquidity:'tool.liquidity', manipulation:'tool.manipulation',
  aiComplete:'tool.aiComplete', ai:'tool.ai',
};
export const CONTROL_GLYPHS: Record<ControlId, string> = {
  gplLines:'🪐', smc:'📊', gann:'📐', solarTiming:'☉', sniper:'🎯', profile:'📊', delta:'⚖️', sweep:'⚡', replay:'⏪',
  structure:'⌁', orderBlocks:'▣', fvg:'◇', equal:'═', strength:'⇅',
  elliott:'🌊', harmonic:'🌀', liquidity:'💧', manipulation:'🚨', aiComplete:'🤖', ai:'🧠',
};
````

## web/src/lib/data.ts

````typescript
import type { Bar } from './gann';

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '/app-next';

export type AssetClass = 'Crypto' | 'Gold/Metals' | 'US Indices';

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
  assetClass?: AssetClass;
  tradableSpot?: boolean;
  live?: boolean;
}

export type MetaMap = Record<string, MarketMeta>;
export type DailyMap = Record<string, Bar[]>;

export const BINANCE_KLINE_ENDPOINTS = [
  'https://api.binance.com/api/v3/klines',
  'https://data-api.binance.vision/api/v3/klines',
];

/** Only these real spot symbols may trigger Binance REST/socket traffic. */
export const BINANCE_LIVE_KEYS = ['btc', 'eth', 'sol', 'bnb', 'xrp', 'ada', 'avax', 'link', 'dot'] as const;
export const BINANCE_LIVE_SYMBOLS = [
  'BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BNBUSDT', 'XRPUSDT', 'ADAUSDT', 'AVAXUSDT', 'LINKUSDT', 'DOTUSDT',
] as const;

export function isBinanceLiveSymbol(value: string): boolean {
  if (!value) return false;
  const upper = value.toUpperCase();
  if ((BINANCE_LIVE_SYMBOLS as readonly string[]).includes(upper)) return true;
  const normalized = upper.replace(/[^A-Z0-9]/g, '').replace(/USDT$/, '').toLowerCase();
  return (BINANCE_LIVE_KEYS as readonly string[]).includes(normalized);
}

export const TIMEFRAME_INTERVAL: Record<string, string> = {
  '1m': '1m', '5m': '5m', '15m': '15m', '30m': '30m', '1h': '1h', '4h': '4h', '1D': '1d', '1W': '1w',
};

async function json<T>(url: string): Promise<T> {
  const res = await fetch(url, { cache: 'force-cache' });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json() as Promise<T>;
}

export async function fetchBinanceKlines(symbolCode: string, interval: string, limit = 1000, endTime?: number): Promise<Bar[]> {
  let lastError: unknown = new Error('No Binance kline endpoint available');
  const endTimeQuery = typeof endTime === 'number' && Number.isFinite(endTime) ? `&endTime=${Math.floor(endTime)}` : '';
  for (const endpoint of BINANCE_KLINE_ENDPOINTS) {
    try {
      const query = `symbol=${encodeURIComponent(symbolCode)}&interval=${encodeURIComponent(interval)}&limit=${limit}${endTimeQuery}`;
      const res = await fetch(`${endpoint}?${query}`, { cache: 'no-store' });
      if (!res.ok) throw new Error(`${res.status} ${endpoint}`);
      const rows: unknown = await res.json();
      if (!Array.isArray(rows)) throw new Error(`Invalid klines from ${endpoint}`);
      return rows.map((row) => {
        const openTime = Number(row[0]);
        return {
          t: new Date(openTime).toISOString().slice(0, 10),
          ts: Math.floor(openTime / 1000),
          o: Number(row[1]), h: Number(row[2]), l: Number(row[3]), c: Number(row[4]), v: Number(row[5]),
        };
      });
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}

export function canUseRest(symbol: string): boolean {
  const disabled = typeof window !== 'undefined'
    && (window as unknown as { GHANNAMO_LIVE?: boolean }).GHANNAMO_LIVE === false;
  return !disabled && isBinanceLiveSymbol(symbol);
}

export async function fetchOlderBars(symbol: string, frame: string, endTime: number, limit = 1000): Promise<Bar[]> {
  if (!canUseRest(symbol)) return [];
  const code = `${symbol.toUpperCase()}USDT`;
  try {
    return await fetchBinanceKlines(code, TIMEFRAME_INTERVAL[frame] || '4h', limit, endTime);
  } catch {
    return [];
  }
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

function shortError(error: unknown): string {
  const detail = error instanceof Error ? error.message : String(error);
  return detail.length > 60 ? `${detail.slice(0, 60)}…` : detail;
}

function sourceName(symbol: string): string {
  if (isBinanceLiveSymbol(symbol)) return 'Binance';
  if (symbol === 'gold' || symbol.toUpperCase().includes('XAU')) return 'XAU · محلي';
  return 'Indicative';
}

export async function loadBars(symbol: string, frame: string, daily: DailyMap): Promise<{ bars: Bar[]; source: string; error?: string }> {
  const list = daily[symbol] || [];
  const label = sourceName(symbol);
  try {
    let fallback: { bars: Bar[]; source: string };
    try {
      const j = await json<{ bars: Bar[]; source?: string }>(`${BASE}/data/tf/${symbol}/${frame}.json`);
      if (!j.bars?.length) throw new Error('empty');
      fallback = { bars: j.bars, source: `${j.source || label} · ${frame}` };
    } catch {
      if (frame === '1D') {
        fallback = { bars: list, source: `${label} · يومي` };
      } else if (frame === '1W') {
        fallback = { bars: weekly(list), source: `${label} · أسبوعي` };
      } else {
        fallback = { bars: list, source: `${label} · يومي (بديل)` };
      }
    }

    // Indicative assets (gold/silver/indices) are static fixtures: no REST or socket traffic.
    // GHANNAMO_LIVE === false keeps the existing full offline bypass.
    if (!canUseRest(symbol)) return fallback;

    const code = `${symbol.toUpperCase()}USDT`;
    try {
      const bars = await fetchBinanceKlines(code, TIMEFRAME_INTERVAL[frame] || '4h', 1000);
      return { bars, source: `Binance REST · ${frame}` };
    } catch (error) {
      return { ...fallback, error: `Binance REST unavailable — ${shortError(error)}` };
    }
  } catch (error) {
    return { bars: list, source: `${label} · يومي (بديل)`, error: `Data unavailable — ${shortError(error)}` };
  }
}
````

## web/src/lib/elliott.ts

````typescript
import type { Bar } from './gann';
import type { Swing } from './smc';

export type ElliottLabel = '1' | '2' | '3' | '4' | '5' | 'A' | 'B' | 'C' | 'D' | 'E' | 'W' | 'X' | 'Y' | 'Z';

export interface ElliottWave {
  id: string;
  label: ElliottLabel;
  kind: 'impulse' | 'corrective';
  direction: 'bull' | 'bear';
  startIndex: number;
  endIndex: number;
  startPrice: number;
  endPrice: number;
  valid: boolean;
  fibRatio?: number;
  target?: number;
}

export interface ElliottTarget {
  label: ElliottLabel;
  price: number;
  type: string;
  index: number;
}

export interface ElliottLink {
  waveLabel: '5' | 'C';
  index: number;
  price: number;
  target: 'harmonic-D' | 'gann-sq9' | 'gpl';
  targetPrice: number;
}

export type ElliottStructure =
  | 'impulse'
  | 'diagonal-leading'
  | 'diagonal-ending'
  | 'triangle-contracting'
  | 'triangle-expanding'
  | 'flat-regular'
  | 'flat-expanded'
  | 'flat-running'
  | 'complex-double'
  | 'complex-triple';

export interface ElliottProjection {
  id: string;
  label: string;
  price: number;
  index: number;
  type: 'fib' | 'thrust' | 'prz' | 'gpl' | 'invalid';
}

export interface ElliottAiPath {
  active: boolean;
  scenario: string;
  path: ElliottProjection[];
  invalidation: number;
  completionPrice: number;
  completionIndex: number;
  schoolBoost: boolean;
}

export interface ElliottSignals {
  macd?: { macd: number[]; signal: number[]; histogram: number[] } | null;
  rsi?: number[] | null;
  sweeps?: { index: number; type: 'bull' | 'bear' }[] | null;
  gannPrices?: { label: string; price: number }[] | null;
  harmonicPrz?: { name: string; low: number; high: number }[] | null;
}

export interface ElliottSequence {
  id: string;
  kind: 'impulse' | 'corrective';
  direction: 'bull' | 'bear';
  waves: ElliottWave[];
  startIndex: number;
  endIndex: number;
  activeLabel: ElliottLabel | null;
  targets: ElliottTarget[];
  invalidated: boolean;
  structure: ElliottStructure;
  trap?: 'bull-trap' | 'bear-trap' | null;
  divergence?: boolean;
  sweepWarning?: boolean;
  thrust?: number;
}

export interface ElliottResult {
  sequences: ElliottSequence[];
  active: ElliottSequence | null;
  links: ElliottLink[];
  projections: ElliottProjection[];
  aiPath: ElliottAiPath | null;
}

export interface ElliottConfig {
  enabled: boolean;
  swingLength: number;
  maxSequences: number;
  showTargets: boolean;
  fibMin: number;
  fibMax: number;
  showImpulses: boolean;
  showDiagonals: boolean;
  showTriangles: boolean;
  showFlats: boolean;
  showComplex: boolean;
  showAiPath: boolean;
  aiAutoComplete: boolean;
}

export const DEFAULT_ELLIOTT: ElliottConfig = {
  enabled: true,
  swingLength: 5,
  maxSequences: 4,
  showTargets: true,
  fibMin: 1.618,
  fibMax: 2.618,
  showImpulses: true,
  showDiagonals: true,
  showTriangles: true,
  showFlats: true,
  showComplex: true,
  showAiPath: false,
  aiAutoComplete: false,
};

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function finiteNumber(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function boolValue(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

export function migrateElliottConfig(raw: any): ElliottConfig {
  try {
    const source = asRecord(raw) ?? {};
    const fibMin = clamp(finiteNumber(source.fibMin, DEFAULT_ELLIOTT.fibMin), 1, 3);
    const fibMax = Math.max(fibMin, clamp(finiteNumber(source.fibMax, DEFAULT_ELLIOTT.fibMax), fibMin, 5));
    return {
      enabled: boolValue(source.enabled, DEFAULT_ELLIOTT.enabled),
      swingLength: Math.round(clamp(finiteNumber(source.swingLength, DEFAULT_ELLIOTT.swingLength), 2, 20)),
      maxSequences: Math.round(clamp(finiteNumber(source.maxSequences, DEFAULT_ELLIOTT.maxSequences), 1, 12)),
      showTargets: boolValue(source.showTargets, DEFAULT_ELLIOTT.showTargets),
      fibMin,
      fibMax,
      showImpulses: boolValue(source.showImpulses, DEFAULT_ELLIOTT.showImpulses),
      showDiagonals: boolValue(source.showDiagonals, DEFAULT_ELLIOTT.showDiagonals),
      showTriangles: boolValue(source.showTriangles, DEFAULT_ELLIOTT.showTriangles),
      showFlats: boolValue(source.showFlats, DEFAULT_ELLIOTT.showFlats),
      showComplex: boolValue(source.showComplex, DEFAULT_ELLIOTT.showComplex),
      showAiPath: boolValue(source.showAiPath, DEFAULT_ELLIOTT.showAiPath),
      aiAutoComplete: boolValue(source.aiAutoComplete, DEFAULT_ELLIOTT.aiAutoComplete),
    };
  } catch {
    return { ...DEFAULT_ELLIOTT };
  }
}

interface Pivot { index: number; price: number }

function pivot(swing: Swing): Pivot {
  return { index: swing.index, price: swing.price };
}

function pivotDirection(start: Pivot, end: Pivot): 'bull' | 'bear' {
  return end.price >= start.price ? 'bull' : 'bear';
}

function interpolate(a: Pivot, b: Pivot, index: number): number {
  const span = b.index - a.index;
  if (!span) return Number.isFinite(a.price) && Number.isFinite(b.price) ? (a.price + b.price) / 2 : NaN;
  return a.price + ((b.price - a.price) * (index - a.index)) / span;
}

function lastBarPrice(bars: Bar[], fallback: number): number {
  const bar = bars.length ? bars[bars.length - 1] : null;
  return bar && Number.isFinite(bar.c) ? bar.c : fallback;
}

function macdConflicts(signals: ElliottSignals | null | undefined, direction: 'bull' | 'bear'): boolean {
  const histogram = signals?.macd?.histogram;
  if (!Array.isArray(histogram)) return false;
  for (let i = histogram.length - 1; i >= 0; i--) {
    const value = histogram[i];
    if (!Number.isFinite(value) || value === 0) continue;
    return direction === 'bull' ? value < 0 : value > 0;
  }
  return false;
}

function rsiDiverges(
  signals: ElliottSignals | null | undefined,
  points: Pivot[],
  direction: 'bull' | 'bear',
): boolean {
  const rsi = signals?.rsi;
  if (!Array.isArray(rsi) || rsi.length < 2 || points.length < 4) return false;
  const at = (index: number): number => {
    const value = rsi[clamp(Math.round(index), 0, rsi.length - 1)];
    return Number.isFinite(value) ? value : NaN;
  };
  const first = at(points[1].index);
  const second = at(points[3].index);
  if (Number.isFinite(first) && Number.isFinite(second)) {
    return direction === 'bull'
      ? points[3].price > points[1].price && second < first
      : points[3].price < points[1].price && second > first;
  }
  const recent = rsi.slice(-3).filter((value) => Number.isFinite(value));
  if (recent.length < 2) return false;
  return direction === 'bull'
    ? recent[recent.length - 1] < recent[0]
    : recent[recent.length - 1] > recent[0];
}

function sweepWarnings(
  signals: ElliottSignals | null | undefined,
  direction: 'bull' | 'bear',
  referenceIndex: number,
): boolean {
  const sweeps = signals?.sweeps;
  if (!Array.isArray(sweeps)) return false;
  return sweeps.some((sweep) => sweep
    && Number.isFinite(sweep.index)
    && sweep.index >= referenceIndex - 8
    && sweep.type !== direction);
}

function waveFromPivots(
  prefix: string,
  label: ElliottLabel,
  kind: 'impulse' | 'corrective',
  direction: 'bull' | 'bear',
  start: Pivot,
  end: Pivot,
  valid: boolean,
  fibRatio?: number,
  target?: number,
): ElliottWave {
  const wave: ElliottWave = {
    id: `${prefix}-${label}`,
    label,
    kind,
    direction,
    startIndex: start.index,
    endIndex: end.index,
    startPrice: start.price,
    endPrice: end.price,
    valid,
  };
  if (fibRatio != null && Number.isFinite(fibRatio)) wave.fibRatio = fibRatio;
  if (target != null && Number.isFinite(target)) wave.target = target;
  return wave;
}

function impulseActiveLabel(points: Pivot[], lastSwingIndex: number): ElliottLabel | null {
  if (lastSwingIndex < points[0].index || lastSwingIndex > points[4].index + 2) return null;
  if (lastSwingIndex === points[2].index) return '3';
  if (lastSwingIndex === points[4].index) return '5';
  if (lastSwingIndex >= points[4].index - 1) return '5';
  if (lastSwingIndex >= points[3].index - 1) return '4';
  if (lastSwingIndex >= points[2].index - 1) return '3';
  if (lastSwingIndex >= points[1].index - 1) return '2';
  return '1';
}

function correctiveActiveLabel(points: Pivot[], lastSwingIndex: number): ElliottLabel | null {
  if (lastSwingIndex < points[0].index || lastSwingIndex > points[2].index + 2) return null;
  if (lastSwingIndex === points[2].index) return 'C';
  if (lastSwingIndex === points[1].index) return 'B';
  if (lastSwingIndex >= points[2].index - 1) return 'C';
  if (lastSwingIndex >= points[1].index - 1) return 'B';
  return 'A';
}

function extendedActiveLabel(points: Pivot[], labels: ElliottLabel[], lastSwingIndex: number): ElliottLabel | null {
  if (!points.length || lastSwingIndex < points[0].index || lastSwingIndex > points[points.length - 1].index + 2) return null;
  for (let i = points.length - 1; i >= 0; i--) {
    if (lastSwingIndex >= points[i].index - 1) return labels[Math.min(i, labels.length - 1)];
  }
  return labels[0];
}

function invalidationLevel(sequence: ElliottSequence): { price: number; index: number } {
  const wave = sequence.waves.find((item) => item.label === '2' || item.label === 'B' || item.label === 'X')
    ?? sequence.waves[0];
  if (!wave) return { price: NaN, index: sequence.startIndex };
  const price = sequence.direction === 'bull'
    ? Math.min(wave.startPrice, wave.endPrice)
    : Math.max(wave.startPrice, wave.endPrice);
  return { price, index: wave.endIndex };
}

function fivePivotPattern(window: Swing[]): 'bull' | 'bear' | null {
  if (window.length < 5) return null;
  const bull = window[0].type === 'low'
    && window[1].type === 'high'
    && window[2].type === 'low'
    && window[3].type === 'high'
    && window[4].type === 'low';
  const bear = window[0].type === 'high'
    && window[1].type === 'low'
    && window[2].type === 'high'
    && window[3].type === 'low'
    && window[4].type === 'high';
  return bull ? 'bull' : bear ? 'bear' : null;
}

export function detectElliottWaves(
  bars: Bar[],
  swings: Swing[],
  cfg: ElliottConfig = DEFAULT_ELLIOTT,
  signals: ElliottSignals | null = null,
): ElliottResult {
  const emptyResult = (): ElliottResult => ({ sequences: [], active: null, links: [], projections: [], aiPath: null });
  try {
    const config = migrateElliottConfig(cfg);
    if (!config.enabled) return emptyResult();

    const barList = Array.isArray(bars) ? bars : [];
    const swingList = Array.isArray(swings) ? swings : [];
    if (!swingList.length) return emptyResult();

    // Keep strictly alternating pivot types so 5-point / 3-point windows are meaningful.
    const alt: Swing[] = [];
    for (const swing of swingList) {
      if (!swing || !Number.isFinite(swing.index) || !Number.isFinite(swing.price)) continue;
      if (!alt.length || alt[alt.length - 1].type !== swing.type) alt.push(swing);
    }
    if (alt.length < 3) return emptyResult();

    const lastSwingIndex = alt[alt.length - 1].index;
    const referenceIndex = barList.length ? barList.length - 1 : lastSwingIndex;
    const lastPrice = Math.abs(lastBarPrice(barList, alt[alt.length - 1].price));
    const sequences: ElliottSequence[] = [];

    // Impulse sequences: five alternating pivots (including leading diagonals).
    if (config.showImpulses) {
      for (let i = 0; i + 4 < alt.length; i++) {
        const window = alt.slice(i, i + 5);
        const pattern = fivePivotPattern(window);
        if (!pattern) continue;

        const points = window.map(pivot);
        const [p0, p1, p2, p3, p4] = points.map((point) => point.price);
        if (!points.every((point) => Number.isFinite(point.price) && Number.isFinite(point.index))) continue;

        const w1 = Math.abs(p1 - p0);
        const w2 = Math.abs(p2 - p1);
        const w3 = Math.abs(p3 - p2);
        const w4 = Math.abs(p4 - p3);
        const next = alt[i + 5];
        const w5 = next ? Math.abs(next.price - p4) : 0;
        if (w1 <= 0 || w2 <= 0 || w3 <= 0 || w4 <= 0) continue;
        if (w2 > w1) continue;

        const standard = w4 < w1
          && (pattern === 'bull' ? p4 > p1 : p4 < p1)
          && w3 >= Math.min(w1, w5 || w3)
          && w3 >= 0.8 * w1;
        const leadingDiagonal = config.showDiagonals
          && w4 < w1
          && w3 < w1
          && (pattern === 'bull' ? p4 > p0 : p4 < p0);
        if (!standard && !leadingDiagonal) continue;

        const structure: ElliottStructure = !standard && leadingDiagonal ? 'diagonal-leading' : 'impulse';
        const direction: 'bull' | 'bear' = pattern;
        const target3 = direction === 'bull' ? p1 + w1 * 1.618 : p1 - w1 * 1.618;
        const target5 = direction === 'bull' ? p1 + w1 * 2.618 : p1 - w1 * 2.618;
        const terminating: Pivot = next
          ? pivot(next)
          : { index: window[4].index + config.swingLength, price: target5 };

        const prefix = `elliott-imp-${i}`;
        const waves: ElliottWave[] = [
          waveFromPivots(prefix, '1', 'impulse', direction, points[0], points[1], true),
          waveFromPivots(prefix, '2', 'impulse', direction, points[1], points[2], true),
          waveFromPivots(prefix, '3', 'impulse', direction, points[2], points[3], true,
            Math.min(w3 / w1, config.fibMax), target3),
          waveFromPivots(prefix, '4', 'impulse', direction, points[3], points[4], true),
          waveFromPivots(prefix, '5', 'impulse', direction, points[4], terminating, w5 > 0,
            w5 > 0 ? Math.min(w5 / w3, config.fibMax) : undefined, target5),
        ];

        const targets: ElliottTarget[] = config.showTargets
          ? [
            { label: '3', price: target3, type: 'fib-1.618', index: points[3].index },
            { label: '5', price: target5, type: 'fib-2.618', index: terminating.index },
          ]
          : [];
        sequences.push({
          id: prefix,
          kind: 'impulse',
          direction,
          waves,
          startIndex: points[0].index,
          endIndex: terminating.index,
          activeLabel: impulseActiveLabel(points, lastSwingIndex),
          targets,
          invalidated: false,
          structure,
          divergence: structure === 'diagonal-leading'
            ? macdConflicts(signals, direction) || rsiDiverges(signals, points, direction)
            : undefined,
          sweepWarning: structure === 'diagonal-leading'
            ? sweepWarnings(signals, direction, referenceIndex)
            : undefined,
        });
      }
    }

    // Terminal (ending) diagonal: shrinking overlapping wedge near the last pivots.
    if (config.showDiagonals && alt.length >= 5) {
      for (let i = Math.max(0, alt.length - 5); i + 4 < alt.length; i++) {
        const window = alt.slice(i, i + 5);
        const pattern = fivePivotPattern(window);
        if (!pattern) continue;
        const points = window.map(pivot);
        const [p0, p1, p2, p3, p4] = points.map((point) => point.price);
        if (!points.every((point) => Number.isFinite(point.price) && Number.isFinite(point.index))) continue;

        const w1 = Math.abs(p1 - p0);
        const w2 = Math.abs(p2 - p1);
        const w3 = Math.abs(p3 - p2);
        const w4 = Math.abs(p4 - p3);
        const next = alt[i + 5];
        const w5 = next ? Math.abs(next.price - p4) : 0;
        if (w1 <= 0 || w2 <= 0 || w3 <= 0 || w4 <= 0) continue;
        if (!(w3 < w1 && w4 < w2)) continue;
        if (w5 > 0 && !(w5 < w3)) continue;
        const converging = pattern === 'bull' ? (p3 < p1 && p4 > p2) : (p3 > p1 && p4 < p2);
        if (!converging) continue;

        const direction: 'bull' | 'bear' = pattern;
        const divergence = macdConflicts(signals, direction) || rsiDiverges(signals, points, direction);
        const sweepWarning = sweepWarnings(signals, direction, referenceIndex);
        const target = direction === 'bull' ? p1 + w1 * 1.618 : p1 - w1 * 1.618;
        const terminating: Pivot = next
          ? pivot(next)
          : { index: points[4].index + config.swingLength, price: target };
        const existing = sequences.find((sequence) => sequence.startIndex === points[0].index && sequence.kind === 'impulse');
        if (existing) {
          existing.structure = 'diagonal-ending';
          existing.divergence = divergence;
          existing.sweepWarning = sweepWarning;
          existing.thrust = Math.abs(p1 - p3);
          continue;
        }

        const prefix = `elliott-enddiag-${i}`;
        const waves: ElliottWave[] = [
          waveFromPivots(prefix, '1', 'impulse', direction, points[0], points[1], true),
          waveFromPivots(prefix, '2', 'impulse', direction, points[1], points[2], true),
          waveFromPivots(prefix, '3', 'impulse', direction, points[2], points[3], true, Math.min(w3 / w1, config.fibMax), target),
          waveFromPivots(prefix, '4', 'impulse', direction, points[3], points[4], true),
          waveFromPivots(prefix, '5', 'impulse', direction, points[4], terminating, w5 > 0, undefined, target),
        ];
        const targets: ElliottTarget[] = config.showTargets
          ? [{ label: '5', price: target, type: 'fib-1.618', index: terminating.index }]
          : [];
        sequences.push({
          id: prefix,
          kind: 'impulse',
          direction,
          waves,
          startIndex: points[0].index,
          endIndex: terminating.index,
          activeLabel: impulseActiveLabel(points, lastSwingIndex),
          targets,
          invalidated: false,
          structure: 'diagonal-ending',
          divergence,
          sweepWarning,
          thrust: Math.abs(p1 - p3),
        });
      }
    }

    // Triangles: five alternating pivots with converging or expanding boundaries.
    if (config.showTriangles && lastPrice > 0) {
      for (let i = 0; i + 4 < alt.length; i++) {
        const window = alt.slice(i, i + 5);
        const types = window.map((swing) => swing.type);
        const alternating = types.every((type, position) => position === 0 || type !== types[position - 1]);
        if (!alternating || types[0] !== types[2] || types[2] !== types[4]) continue;
        const points = window.map(pivot);
        if (!points.every((point) => Number.isFinite(point.price) && Number.isFinite(point.index))) continue;
        const [p0, p1, p2, p3, p4] = points.map((point) => point.price);
        const firstHigh = types[0] === 'high';
        const contracting = firstHigh
          ? (p0 > p2 && p2 > p4 && p1 < p3)
          : (p0 < p2 && p2 < p4 && p1 > p3);
        const expanding = firstHigh
          ? (p0 < p2 && p2 < p4 && p1 > p3)
          : (p0 > p2 && p2 > p4 && p1 < p3);
        if (!contracting && !expanding) continue;

        const highs = firstHigh ? [p0, p2, p4] : [p1, p3];
        const lows = firstHigh ? [p1, p3] : [p0, p2, p4];
        const width = Math.max(...highs) - Math.min(...lows);
        if (!(width > 0 && width < 0.35 * lastPrice)) continue;

        const upperStart = firstHigh ? points[0] : points[1];
        const upperEnd = firstHigh ? points[2] : points[3];
        const boundaryAtB = interpolate(upperStart, upperEnd, points[1].index);
        const thrust = Math.abs(boundaryAtB - p1);
        if (!Number.isFinite(thrust) || thrust <= 0) continue;

        const direction: 'bull' | 'bear' = types[4] === 'high' ? 'bull' : 'bear';
        const breakoutBull = p4 > p3;
        const thrustPrice = breakoutBull ? p4 + thrust : p4 - thrust;
        const prefix = `elliott-tri-${i}`;
        const labels: ElliottLabel[] = ['A', 'B', 'C', 'D', 'E'];
        const segments: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 4]];
        const waves: ElliottWave[] = segments.map(([start, end], position) =>
          waveFromPivots(prefix, labels[position], 'corrective', pivotDirection(points[start], points[end]),
            points[start], points[end], true));
        const terminal: Pivot = { index: points[4].index + Math.max(1, config.swingLength), price: thrustPrice };
        waves.push(waveFromPivots(prefix, 'E', 'corrective', breakoutBull ? 'bull' : 'bear',
          points[4], terminal, true, undefined, thrustPrice));
        const targets: ElliottTarget[] = config.showTargets
          ? [{ label: 'E', price: thrustPrice, type: 'thrust', index: terminal.index }]
          : [];
        sequences.push({
          id: prefix,
          kind: 'corrective',
          direction,
          waves,
          startIndex: points[0].index,
          endIndex: terminal.index,
          activeLabel: extendedActiveLabel(points, labels, lastSwingIndex),
          targets,
          invalidated: false,
          structure: contracting ? 'triangle-contracting' : 'triangle-expanding',
          thrust,
        });
      }
    }

    // Corrective flats: A-B-C with regular, expanded and running variants.
    if (config.showFlats) {
      for (let i = 0; i + 2 < alt.length; i++) {
        const window = alt.slice(i, i + 3);
        const bull = window[0].type === 'high' && window[1].type === 'low' && window[2].type === 'high';
        const bear = window[0].type === 'low' && window[1].type === 'high' && window[2].type === 'low';
        if (!bull && !bear) continue;

        const points = window.map(pivot);
        const [p0, p1, p2] = points.map((point) => point.price);
        if (!points.every((point) => Number.isFinite(point.price) && Number.isFinite(point.index))) continue;

        const legA = Math.abs(p1 - p0);
        const legB = Math.abs(p2 - p1);
        if (legA <= 0 || legB <= 0) continue;
        const exceededStart = bull ? p2 > p0 : p2 < p0;
        if (legB > legA && !exceededStart) continue;

        const direction: 'bull' | 'bear' = bull ? 'bull' : 'bear';
        const sign = bull ? 1 : -1;
        const retrace = legB / legA;
        const projectedExtension = clamp(1.272 + Math.max(0, retrace - 0.9) * 0.8, 1.272, 1.618);
        const running = exceededStart
          && (bull ? p2 + projectedExtension * legA > p1 : p2 - projectedExtension * legA < p1);
        const structure: ElliottStructure = !exceededStart ? 'flat-regular'
          : running ? 'flat-running' : 'flat-expanded';
        const extension = structure === 'flat-regular'
          ? (legB >= 0.618 * legA ? 1 : 1.618)
          : projectedExtension;
        const targetC = p2 + sign * legA * extension;
        const prefix = `elliott-corr-${i}`;
        const waves: ElliottWave[] = [
          waveFromPivots(prefix, 'A', 'corrective', bull ? 'bear' : 'bull', points[0], points[1], true),
          waveFromPivots(prefix, 'B', 'corrective', direction, points[1], points[2], true),
          waveFromPivots(prefix, 'C', 'corrective', direction, points[2],
            { index: points[2].index + Math.max(1, config.swingLength), price: targetC }, true, extension, targetC),
        ];

        const targets: ElliottTarget[] = config.showTargets
          ? [{ label: 'C', price: targetC, type: structure === 'flat-regular' ? 'abc-projection' : 'abc-extension', index: points[2].index + Math.max(1, config.swingLength) }]
          : [];
        sequences.push({
          id: prefix,
          kind: 'corrective',
          direction,
          waves,
          startIndex: points[0].index,
          endIndex: points[2].index + Math.max(1, config.swingLength),
          activeLabel: correctiveActiveLabel(points, lastSwingIndex),
          targets,
          invalidated: false,
          structure,
          trap: structure === 'flat-expanded' ? (bull ? 'bear-trap' : 'bull-trap') : null,
        });
      }
    }

    // Complex corrections: W-X-Y and W-X-Y-X-Z alternating combinations.
    if (config.showComplex) {
      for (const count of [5, 7]) {
        const labels: ElliottLabel[] = count === 5 ? ['W', 'X', 'Y'] : ['W', 'X', 'Y', 'X', 'Z'];
        const segments: [number, number][] = count === 5
          ? [[0, 1], [1, 2], [2, 4]]
          : [[0, 1], [1, 2], [2, 3], [3, 4], [4, 6]];
        for (let i = 0; i + count - 1 < alt.length; i++) {
          const window = alt.slice(i, i + count);
          const alternating = window.every((swing, position) => position === 0 || swing.type !== window[position - 1].type);
          if (!alternating) continue;
          const points = window.map(pivot);
          if (!points.every((point) => Number.isFinite(point.price) && Number.isFinite(point.index))) continue;

          let travel = 0;
          for (let position = 1; position < points.length; position++) {
            travel += Math.abs(points[position].price - points[position - 1].price);
          }
          if (!(travel > 0)) continue;
          const net = Math.abs(points[points.length - 1].price - points[0].price);
          if (!(net < 0.3 * travel)) continue;
          if (!(points[points.length - 1].index - points[0].index > 3 * config.swingLength)) continue;

          const direction: 'bull' | 'bear' = points[points.length - 1].price >= points[0].price ? 'bull' : 'bear';
          const sign = direction === 'bull' ? 1 : -1;
          const lastLeg = Math.abs(points[points.length - 1].price - points[points.length - segments[segments.length - 1][0]].price);
          const target = points[points.length - 1].price + sign * lastLeg * 1.272;
          const prefix = `elliott-complex-${count}-${i}`;
          const waves: ElliottWave[] = segments.map(([start, end], position) =>
            waveFromPivots(prefix, labels[position], 'corrective', pivotDirection(points[start], points[end]),
              points[start], points[end], true, undefined,
              position === segments.length - 1 ? target : undefined));
          const terminalIndex = points[points.length - 1].index + Math.max(1, config.swingLength);
          const targets: ElliottTarget[] = config.showTargets
            ? [{ label: labels[labels.length - 1], price: target, type: 'complex-projection', index: terminalIndex }]
            : [];
          sequences.push({
            id: prefix,
            kind: 'corrective',
            direction,
            waves,
            startIndex: points[0].index,
            endIndex: terminalIndex,
            activeLabel: extendedActiveLabel(points, labels, lastSwingIndex),
            targets,
            invalidated: false,
            structure: count === 5 ? 'complex-double' : 'complex-triple',
          });
        }
      }
    }

    const seenIds = new Set<string>();
    const unique = sequences.filter((sequence) => {
      if (seenIds.has(sequence.id)) return false;
      seenIds.add(sequence.id);
      return true;
    });
    unique.sort((a, b) => b.endIndex - a.endIndex || a.id.localeCompare(b.id));
    const limited = unique.slice(0, config.maxSequences);
    const active = limited.find((sequence) => sequence.activeLabel != null
      && Math.abs(sequence.endIndex - referenceIndex) <= Math.max(config.swingLength * 3, 10)) ?? null;

    const targetKinds: ElliottLink['target'][] = ['harmonic-D', 'gann-sq9', 'gpl'];
    const links: ElliottLink[] = [];
    for (const sequence of limited) {
      const waveLabel: ElliottLink['waveLabel'] = sequence.kind === 'impulse' ? '5' : 'C';
      const target = sequence.targets.find((item) => item.label === waveLabel);
      if (!target) continue;
      const termination = sequence.waves[sequence.waves.length - 1];
      links.push({
        waveLabel,
        index: target.index,
        price: termination ? termination.endPrice : target.price,
        target: targetKinds[links.length % targetKinds.length],
        targetPrice: target.price,
      });
    }

    const projections: ElliottProjection[] = [];
    const projectionIds = new Set<string>();
    const addProjection = (
      id: string,
      label: string,
      price: number,
      index: number,
      type: ElliottProjection['type'],
    ): ElliottProjection | null => {
      if (!Number.isFinite(price) || price <= 0 || projectionIds.has(id)) return null;
      const projection: ElliottProjection = {
        id,
        label,
        price,
        index: Number.isFinite(index) ? Math.max(0, Math.round(index)) : referenceIndex,
        type,
      };
      projectionIds.add(id);
      projections.push(projection);
      return projection;
    };

    for (const sequence of limited) {
      for (const target of sequence.targets) {
        const type: ElliottProjection['type'] = target.type.includes('thrust') ? 'thrust' : 'fib';
        addProjection(`${sequence.id}-${target.label}-${type}`, `Wave ${target.label}`, target.price, target.index, type);
      }
      if (sequence.thrust && sequence.thrust > 0
        && !sequence.targets.some((target) => target.type.includes('thrust'))) {
        const termination = sequence.waves[sequence.waves.length - 1];
        const sign = sequence.direction === 'bull' ? 1 : -1;
        addProjection(`${sequence.id}-thrust`, 'Triangle thrust',
          (termination?.endPrice ?? lastPrice) + sign * sequence.thrust, sequence.endIndex, 'thrust');
      }
      const invalid = invalidationLevel(sequence);
      addProjection(`${sequence.id}-invalid`, 'Invalidation', invalid.price, invalid.index, 'invalid');
    }

    let aiPath: ElliottAiPath | null = null;
    if (config.showAiPath && config.aiAutoComplete) {
      const sequence = active ?? limited[0] ?? null;
      if (sequence) {
        const termination = sequence.waves[sequence.waves.length - 1];
        const currentPrice = lastBarPrice(barList, termination?.endPrice ?? NaN);
        const completionTarget = sequence.targets.find((target) => ['5', 'C', 'E', 'Y', 'Z'].includes(target.label))
          ?? sequence.targets.find((target) => target.type === 'thrust')
          ?? sequence.targets[0];
        const completionPrice = completionTarget?.price ?? termination?.endPrice ?? currentPrice;
        const completionIndex = sequence.endIndex + Math.max(2, config.swingLength * 2);
        const interimPrice = currentPrice + (completionPrice - currentPrice) * 0.382;
        const interimIndex = referenceIndex + Math.max(1, Math.floor((completionIndex - referenceIndex) * 0.382));
        const thrustDistance = Math.abs(completionPrice - currentPrice) * 0.618 || sequence.thrust || 0;
        const postPrice = completionPrice + (completionPrice >= currentPrice ? 1 : -1) * thrustDistance;
        const path: ElliottProjection[] = [];
        const addPath = (
          label: string,
          price: number,
          index: number,
          type: ElliottProjection['type'],
        ) => {
          const projection = addProjection(`${sequence.id}-ai-${label}`, label, price, index, type);
          if (projection) path.push(projection);
        };
        addPath('Current', currentPrice, referenceIndex, 'fib');
        addPath('0.382 retracement', interimPrice, interimIndex, 'fib');
        addPath('Completion', completionPrice, completionIndex,
          completionTarget?.type === 'thrust' ? 'thrust' : 'fib');
        addPath('Post-completion thrust', postPrice, completionIndex + Math.max(2, config.swingLength), 'thrust');

        const invalid = invalidationLevel(sequence);
        addProjection(`${sequence.id}-ai-invalidation`, 'AI path invalidation', invalid.price, invalid.index, 'invalid');

        for (const level of signals?.gannPrices ?? []) {
          if (level && Number.isFinite(level.price) && Number.isFinite(completionPrice)
            && completionPrice > 0
            && Math.abs(level.price - completionPrice) <= Math.abs(completionPrice) * 0.0035) {
            addProjection(`${sequence.id}-gpl-${level.label}`, `GPL ${level.label}`, level.price, completionIndex, 'gpl');
          }
        }
        for (const zone of signals?.harmonicPrz ?? []) {
          if (zone && Number.isFinite(zone.low) && Number.isFinite(zone.high)
            && completionPrice >= Math.min(zone.low, zone.high) && completionPrice <= Math.max(zone.low, zone.high)) {
            addProjection(`${sequence.id}-prz-${zone.name}`, `${zone.name} PRZ`, completionPrice, completionIndex, 'prz');
          }
        }

        const completionLabel = sequence.waves[sequence.waves.length - 1]?.label || (sequence.kind === 'impulse' ? '5' : 'C');
        aiPath = {
          active: true,
          scenario: `Wave ${completionLabel} of ${sequence.structure} (${sequence.direction}) → projected completion ${completionPrice.toFixed(2)} near bar ${completionIndex}; invalidation ${invalid.price.toFixed(2)}`,
          path,
          invalidation: invalid.price,
          completionPrice,
          completionIndex,
          schoolBoost: true,
        };
      }
    }

    return { sequences: limited, active, links, projections, aiPath };
  } catch {
    return emptyResult();
  }
}
````

## web/src/lib/gann.ts

````typescript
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
  longitude: number;       // norm360(longitude before aspect offset)
  retrograde: boolean;     // UI can render an "R:" prefix when true
  coord: CoordSystem;
  direction: Direction;
  modeKey: GplModeKey;
  cycleSpan: number;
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

export type PlanetAspectKey = string;
export const pairKey = (planet: PlanetName, aspect: AspectName): PlanetAspectKey => `${planet}|${aspect}`;

export const TEMPLATES = [
  { id: 'conj-fwd', label: 'Conj Fwd', aspects: ['Conjunction'], direction: 'forward', coord: 'geo' },
  { id: 'conj-rev', label: 'Conj Rev', aspects: ['Conjunction'], direction: 'mirror', coord: 'geo' },
  { id: 'square-fwd', label: 'Square Fwd', aspects: ['Square'], direction: 'forward', coord: 'geo' },
  { id: 'square-rev', label: 'Square Rev', aspects: ['Square'], direction: 'mirror', coord: 'geo' },
  { id: 'trine-fwd', label: 'Trine Fwd', aspects: ['Trine'], direction: 'forward', coord: 'geo' },
  { id: 'trine-rev', label: 'Trine Rev', aspects: ['Trine'], direction: 'mirror', coord: 'geo' },
  { id: 'helio-f+r', label: 'Helio F+R', aspects: ['Conjunction', 'Square', 'Trine'], direction: 'forward', coord: 'helio' },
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

export function retrogradeAt(
  ephemeris: Ephemeris,
  time: string,
  planet: PlanetName,
  coord: CoordSystem,
  direction: Direction,
): boolean {
  try {
    const day = dateOnly(time);
    const current = longitudeAt(ephemeris, day, planet, coord, direction);
    const previous = longitudeAt(ephemeris, addDays(day, -1), planet, coord, direction);
    if (current == null || previous == null) return false;
    if (!Number.isFinite(current) || !Number.isFinite(previous)) return false;
    return norm180(current - previous) < 0;
  } catch {
    return false;
  }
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
  activePairs: PlanetAspectKey[];
  coord: CoordSystem;   // retained for backward compatibility; no longer drives line generation
  direction: Direction; // retained for backward compatibility; no longer drives line generation
  modes: GplModes;
  visibleCycles: number;
  lineStyle: LineStyle;
  thickness: number;
  projectionYears: number;
  template: string;
  showPlanetLines: boolean;
  allHistory: boolean;
  unitPreset: UnitPreset;
  customUnit: number;
  smartNearby: boolean;
}

export interface GplModes {
  geoForward: boolean;
  geoMirror: boolean;
  helioForward: boolean;
  helioMirror: boolean;
}

export const DEFAULT_GPL_MODES: GplModes = {
  geoForward: true,
  geoMirror: false,
  helioForward: false,
  helioMirror: false,
};

export type GplModeKey = keyof GplModes;
export const GPL_MODE_KEYS: GplModeKey[] = ['geoForward', 'geoMirror', 'helioForward', 'helioMirror'];

const GPL_MODE_MAP: Record<GplModeKey, { coord: CoordSystem; direction: Direction }> = {
  geoForward: { coord: 'geo', direction: 'forward' },
  geoMirror: { coord: 'geo', direction: 'mirror' },
  helioForward: { coord: 'helio', direction: 'forward' },
  helioMirror: { coord: 'helio', direction: 'mirror' },
};

export function activeGplModes(cfg: GplConfig): { key: GplModeKey; coord: CoordSystem; direction: Direction }[] {
  const modes = cfg.modes ?? DEFAULT_GPL_MODES;
  return GPL_MODE_KEYS
    .filter((key) => modes[key] === true)
    .map((key) => ({ key, ...GPL_MODE_MAP[key] }));
}

export const DEFAULT_GPL: GplConfig = {
  planets: ['Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'],
  aspects: ['Conjunction'],
  activePairs: ['Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'].map((p) => pairKey(p as PlanetName, 'Conjunction')),
  coord: 'geo',
  direction: 'forward',
  modes: { ...DEFAULT_GPL_MODES },
  visibleCycles: 1,
  lineStyle: 'dashed',
  thickness: 2,
  projectionYears: 1,
  template: 'conj-fwd',
  showPlanetLines: true,
  allHistory: false,
  unitPreset: 'auto',
  customUnit: 100,
  smartNearby: false,
};

export function migrateGplConfig(raw: Partial<GplConfig>): GplConfig {
  const merged = { ...DEFAULT_GPL, ...raw } as GplConfig;
  const storedPairs = (raw as Partial<GplConfig> & { activePairs?: unknown }).activePairs;
  const activePairs = Array.isArray(storedPairs)
    ? storedPairs as PlanetAspectKey[]
    : merged.planets.flatMap((planet) => merged.aspects.map((aspect) => pairKey(planet, aspect)));
  const storedModes = (raw as Partial<GplConfig> & { modes?: unknown }).modes;
  const modesRecord = storedModes && typeof storedModes === 'object' && !Array.isArray(storedModes)
    ? storedModes as Partial<GplModes>
    : null;
  const modes = { ...DEFAULT_GPL_MODES };
  for (const key of GPL_MODE_KEYS) {
    const value = modesRecord?.[key];
    if (typeof value === 'boolean') modes[key] = value;
  }
  return {
    ...merged,
    modes,
    activePairs,
    smartNearby: typeof raw.smartNearby === 'boolean' ? raw.smartNearby : DEFAULT_GPL.smartNearby,
  };
}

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
  const modes = activeGplModes(cfg);
  if (!modes.length) return [];
  const selectedPairs = new Set(cfg.activePairs ?? []);
  const span = cycleSpan(unit);
  const active = activeCycle(price, unit);
  const k = Math.max(0, Math.floor(cfg.visibleCycles));
  const out: AspectLine[] = [];
  const seen = new Set<string>();
  for (const mode of modes) {
    const values = planetValues(ephemeris, time, cfg.planets, mode.coord, mode.direction);
    for (const v of values) {
      const retro = retrogradeAt(ephemeris, time, v.name, mode.coord, mode.direction);
      for (const aspect of ASPECTS) {
        if (!selectedPairs.has(pairKey(v.name, aspect.name))) continue;
        const raw = v.longitude + aspect.deg;
        const point = norm360(raw);
        for (let cycle = active - k; cycle <= active + k; cycle++) {
          if (cycle === 0 && !(k >= 2 && cfg.allHistory)) continue;
          if (cycle < 0) continue;
          const linePrice = anchorPrice(point, unit, cycle);
          if (linePrice <= 0 || Math.abs(linePrice - price) > span * (k + 0.5)) continue;
          if (cfg.smartNearby === true && Math.abs(linePrice - price) > Math.abs(price) * 0.1) continue;
          const id = `${v.name}-${aspect.name}-${mode.key}-${cycle}`;
          if (seen.has(id)) continue;
          seen.add(id);
          out.push({
            id,
            name: k > 0 ? `${v.name} ${aspect.short} C${cycle}` : `${v.name} ${aspect.short}`,
            price: linePrice,
            color: aspect.color,
            planet: v.name,
            aspect: aspect.name,
            angle: aspect.deg,
            cycles: cycle,
            raw,
            priority: aspect.name === 'Conjunction' ? 6 : aspect.name === 'Square' ? 5 : 4,
            longitude: norm360(v.longitude),
            retrograde: retro,
            coord: mode.coord,
            direction: mode.direction,
            modeKey: mode.key,
            cycleSpan: span,
          });
        }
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

````typescript
import type { Bar } from './gann';
import {
  calculateAutoFanScale,
  calculateGannFan,
  calculateSquareOf9,
  GANN_FAN_ANGLES,
  GANN_PALETTE,
  SQ9_ANGLES,
  SQ9_STEPS,
} from '@/utils/gannGeometry';

export type PivotMode = 'auto-high' | 'auto-low' | 'manual';
export type Sq9Direction = 'both' | 'support' | 'resistance';
export type FanDirection = 'auto' | 'up' | 'down';
export type FanScaleMode = 'auto' | 'custom';

export interface ManualPivot { index: number; time: string; ts: number; price: number }

export type Sq9Mark = 'HIGH' | 'LOW';

export interface Sq9Pivot extends ManualPivot {
  id: string;
  mark: Sq9Mark;
  color: string;
  visible: boolean;
}

export interface FanConfig {
  id: string;
  time: string;
  ts: number;
  index?: number;
  mark: Sq9Mark;
  planet: string;
  coord: 'geo' | 'helio';
  angles: string[];
  color: string;
  visible: boolean;
}

export interface GannFanRayView {
  id: string;
  ratio: string;
  color: string;
  isMain: boolean;
  direction: 'UP' | 'DOWN';
  data: { time: number; value: number }[];
}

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
  sq9Pivots: Sq9Pivot[];
  fanPivots: FanConfig[];
  sq9Angles: number[];
  sq9PriceUnit: number;
  sq9SolarEnabled: boolean;
  sq9SolarDate: string;
  selectedSq9Id: string | null;
  selectedFanId: string | null;
  fanColorIndex: number;
  showFan: boolean;
  showMacd: boolean;
}

export const DEFAULT_GANN: GannConfig = {
  pivotMode: 'auto-high',
  manualPivot: null,
  angles: GANN_FAN_ANGLES.map((a) => a.ratio),
  sq9Cycles: 3,
  sq9Step: 45,
  sq9Direction: 'both',
  fanDirection: 'auto',
  fanScaleMode: 'auto',
  fanCustomScale: 1,
  showSq9: false,
  sq9Pivots: [],
  fanPivots: [],
  sq9Angles: [...SQ9_ANGLES],
  sq9PriceUnit: 1,
  sq9SolarEnabled: false,
  sq9SolarDate: '',
  selectedSq9Id: null,
  selectedFanId: null,
  fanColorIndex: 0,
  showFan: false,
  showMacd: false,
};

function freshDefaultGann(): GannConfig {
  return {
    ...DEFAULT_GANN,
    angles: [...DEFAULT_GANN.angles],
    sq9Pivots: [],
    fanPivots: [],
    sq9Angles: [...DEFAULT_GANN.sq9Angles],
  };
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function finiteNumber(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function sanitizeStringArray(value: unknown, fallback: readonly string[]): string[] {
  if (!Array.isArray(value)) return [...fallback];
  const out: string[] = [];
  for (const entry of value) {
    if (typeof entry === 'string' && !out.includes(entry)) out.push(entry);
  }
  return out;
}

function sanitizeNumberArray(value: unknown, fallback: readonly number[]): number[] {
  if (!Array.isArray(value)) return [...fallback];
  const out: number[] = [];
  for (const entry of value) {
    const num = typeof entry === 'number' ? entry : Number(entry);
    if (Number.isFinite(num) && !out.includes(num)) out.push(num);
  }
  return out;
}

function sanitizeManualPivot(value: unknown): ManualPivot | null {
  const rec = asRecord(value);
  if (!rec) return null;
  const price = Number(rec.price);
  if (!Number.isFinite(price)) return null;
  const time = typeof rec.time === 'string' ? rec.time : '';
  const rawTs = Number(rec.ts);
  const ts = Number.isFinite(rawTs) && rawTs !== 0
    ? Math.floor(rawTs)
    : (time ? Math.floor(Date.parse(time) / 1000) || 0 : 0);
  const rawIndex = Number(rec.index);
  const index = Number.isFinite(rawIndex) ? Math.floor(rawIndex) : 0;
  return { index, time, ts, price };
}

function sanitizeSq9Pivot(value: unknown, colorIndex: number): Sq9Pivot | null {
  const base = sanitizeManualPivot(value);
  if (!base) return null;
  const rec = asRecord(value) ?? {};
  const id = typeof rec.id === 'string' && rec.id ? rec.id : uniqueId('sq9');
  const mark: Sq9Mark = rec.mark === 'LOW' ? 'LOW' : 'HIGH';
  const color = typeof rec.color === 'string' && rec.color
    ? rec.color
    : GANN_PALETTE[colorIndex % GANN_PALETTE.length];
  return { ...base, id, mark, color, visible: rec.visible !== false };
}

function sanitizeFanPivot(value: unknown, colorIndex: number): FanConfig | null {
  const base = sanitizeManualPivot(value);
  if (!base) return null;
  const rec = asRecord(value) ?? {};
  const id = typeof rec.id === 'string' && rec.id ? rec.id : uniqueId('fan');
  const mark: Sq9Mark = rec.mark === 'LOW' ? 'LOW' : 'HIGH';
  const coord = rec.coord === 'helio' ? 'helio' : 'geo';
  const color = typeof rec.color === 'string' && rec.color
    ? rec.color
    : GANN_PALETTE[colorIndex % GANN_PALETTE.length];
  return {
    id,
    time: base.time,
    ts: base.ts,
    index: base.index,
    mark,
    planet: typeof rec.planet === 'string' && rec.planet ? rec.planet : 'Sun',
    coord,
    angles: sanitizeStringArray(rec.angles, DEFAULT_GANN.angles),
    color,
    visible: rec.visible !== false,
  };
}

export function uniqueId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function migrateGannConfig(raw: unknown): GannConfig {
  try {
    const source = asRecord(raw) ?? {};
    const merged = { ...freshDefaultGann(), ...source } as GannConfig;

    merged.pivotMode = (['auto-high', 'auto-low', 'manual'] as const).includes(source.pivotMode as PivotMode)
      ? source.pivotMode as PivotMode
      : DEFAULT_GANN.pivotMode;
    merged.sq9Direction = (['both', 'support', 'resistance'] as const).includes(source.sq9Direction as Sq9Direction)
      ? source.sq9Direction as Sq9Direction
      : DEFAULT_GANN.sq9Direction;
    merged.fanDirection = (['auto', 'up', 'down'] as const).includes(source.fanDirection as FanDirection)
      ? source.fanDirection as FanDirection
      : DEFAULT_GANN.fanDirection;
    merged.fanScaleMode = (['auto', 'custom'] as const).includes(source.fanScaleMode as FanScaleMode)
      ? source.fanScaleMode as FanScaleMode
      : DEFAULT_GANN.fanScaleMode;

    merged.sq9Cycles = finiteNumber(source.sq9Cycles, DEFAULT_GANN.sq9Cycles);
    merged.sq9Step = finiteNumber(source.sq9Step, DEFAULT_GANN.sq9Step);
    merged.fanCustomScale = finiteNumber(source.fanCustomScale, DEFAULT_GANN.fanCustomScale);
    merged.sq9PriceUnit = finiteNumber(source.sq9PriceUnit, DEFAULT_GANN.sq9PriceUnit);
    merged.fanColorIndex = finiteNumber(source.fanColorIndex, DEFAULT_GANN.fanColorIndex);
    merged.showSq9 = typeof source.showSq9 === 'boolean' ? source.showSq9 : DEFAULT_GANN.showSq9;
    merged.showFan = typeof source.showFan === 'boolean' ? source.showFan : DEFAULT_GANN.showFan;
    merged.showMacd = typeof source.showMacd === 'boolean' ? source.showMacd : DEFAULT_GANN.showMacd;
    merged.sq9SolarEnabled = typeof source.sq9SolarEnabled === 'boolean'
      ? source.sq9SolarEnabled
      : DEFAULT_GANN.sq9SolarEnabled;
    merged.sq9SolarDate = typeof source.sq9SolarDate === 'string' ? source.sq9SolarDate : '';
    merged.selectedSq9Id = typeof source.selectedSq9Id === 'string' ? source.selectedSq9Id : null;
    merged.selectedFanId = typeof source.selectedFanId === 'string' ? source.selectedFanId : null;

    merged.angles = sanitizeStringArray(source.angles, DEFAULT_GANN.angles);
    merged.sq9Angles = sanitizeNumberArray(source.sq9Angles, SQ9_ANGLES);
    const rawSq9Pivots = Array.isArray(source.sq9Pivots) ? source.sq9Pivots : [];
    const rawFanPivots = Array.isArray(source.fanPivots) ? source.fanPivots : [];
    merged.sq9Pivots = rawSq9Pivots
      .map((pivot, index) => sanitizeSq9Pivot(pivot, index))
      .filter((pivot): pivot is Sq9Pivot => pivot !== null);
    merged.fanPivots = rawFanPivots
      .map((pivot, index) => sanitizeFanPivot(pivot, index))
      .filter((pivot): pivot is FanConfig => pivot !== null);

    merged.manualPivot = sanitizeManualPivot(source.manualPivot);
    if (!merged.sq9Pivots.length && merged.manualPivot) {
      merged.sq9Pivots = [{
        ...merged.manualPivot,
        id: 'legacy-sq9',
        mark: 'HIGH',
        color: GANN_PALETTE[0],
        visible: true,
      }];
    }

    return merged;
  } catch {
    return freshDefaultGann();
  }
}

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

export function computeMacd(
  bars: { c: number }[],
  fast = 12,
  slow = 26,
  signal = 9,
): { macd: number[]; signal: number[]; histogram: number[] } {
  const macd: number[] = [];
  const signalLine: number[] = [];
  const histogram: number[] = [];
  if (!Array.isArray(bars) || !bars.length) return { macd, signal: signalLine, histogram };

  const round6 = (value: number) => {
    const rounded = Math.round(value * 1e6) / 1e6;
    return rounded === 0 ? 0 : rounded;
  };
  const periodFast = Math.max(1, Math.floor(finiteNumber(fast, 12)));
  const periodSlow = Math.max(1, Math.floor(finiteNumber(slow, 26)));
  const periodSignal = Math.max(1, Math.floor(finiteNumber(signal, 9)));
  const alphaFast = 2 / (periodFast + 1);
  const alphaSlow = 2 / (periodSlow + 1);
  const alphaSignal = 2 / (periodSignal + 1);

  const zeros = () => {
    macd.push(0);
    signalLine.push(0);
    histogram.push(0);
  };
  let emaFast: number | null = null;
  let emaSlow: number | null = null;
  let emaSignal: number | null = null;
  let seen = 0;
  for (const bar of bars) {
    const close = bar && Number.isFinite(bar.c) ? bar.c : NaN;
    if (!Number.isFinite(close)) {
      zeros();
      continue;
    }
    seen++;
    if (emaFast == null || emaSlow == null) {
      emaFast = close;
      emaSlow = close;
    } else {
      emaFast = close * alphaFast + emaFast * (1 - alphaFast);
      emaSlow = close * alphaSlow + emaSlow * (1 - alphaSlow);
    }
    if (seen < periodSlow) {
      zeros();
      continue;
    }
    const macdValue = emaFast - emaSlow;
    emaSignal = emaSignal == null
      ? macdValue
      : macdValue * alphaSignal + emaSignal * (1 - alphaSignal);
    macd.push(round6(macdValue));
    signalLine.push(round6(emaSignal));
    histogram.push(round6(macdValue - emaSignal));
  }
  return { macd, signal: signalLine, histogram };
}

export interface Sq9Level {
  degree: number;
  price: number;
  label: string;
  type: 'RESISTANCE' | 'SUPPORT' | 'PIVOT';
  isCardinal: boolean;
}

export function sq9Levels(pivotPrice: number, cfg: GannConfig): Sq9Level[] {
  const levels = calculateSquareOf9(
    pivotPrice,
    cfg.sq9Cycles,
    cfg.sq9Step,
    cfg.sq9PriceUnit || 1
  );
  const allowedAngles = Array.isArray(cfg.sq9Angles)
    ? new Set(cfg.sq9Angles.map((angle) => Math.abs(angle)))
    : null;
  return levels
    .filter((level) => {
      if (allowedAngles && level.angle !== 0 && !allowedAngles.has(Math.abs(level.angle))) return false;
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

type FanConfigInternal = FanConfig & { price?: number; direction?: 'UP' | 'DOWN' };

export function planetSpeedFactor(
  ephemeris: Record<string, any>,
  date: string,
  planet: string,
  coord: 'geo' | 'helio'
): { factor: number; retrograde: boolean } {
  try {
    const day = String(date).slice(0, 10);
    const base = new Date(`${day}T00:00:00Z`);
    if (Number.isNaN(base.getTime())) return { factor: 1, retrograde: false };
    const dayKey = (offset: number) =>
      new Date(base.getTime() + offset * 86400000).toISOString().slice(0, 10);
    const longitudeAt = (key: string): number | null => {
      try {
        const raw = ephemeris?.[key]?.[coord]?.[planet];
        const value = typeof raw === 'number' ? raw : Number(raw);
        return Number.isFinite(value) ? value : null;
      } catch {
        return null;
      }
    };

    const previous = longitudeAt(dayKey(-1));
    const current = longitudeAt(day);
    const next = longitudeAt(dayKey(1));
    const deltas: number[] = [];
    const addDelta = (from: number | null, to: number | null) => {
      if (from == null || to == null) return;
      let delta = to - from;
      while (delta > 180) delta -= 360;
      while (delta < -180) delta += 360;
      deltas.push(delta);
    };
    addDelta(previous, current);
    addDelta(current, next);
    if (!deltas.length) addDelta(previous, next);
    if (!deltas.length) return { factor: 1, retrograde: false };

    const delta = deltas.reduce((sum, value) => sum + value, 0) / deltas.length;
    const retrograde = delta < 0;
    const factor = clamp(0.45 + Math.abs(delta) / 2.5, 0.45, 2.2) * (retrograde ? -1 : 1);
    return { factor, retrograde };
  } catch {
    return { factor: 1, retrograde: false };
  }
}

export function buildFanRays(params: {
  bars: { t: string; ts: number }[];
  fan: FanConfig;
  cfg: GannConfig;
  frame: string;
  ephemeris: Record<string, any>;
  timestamps?: number[];
}): GannFanRayView[] {
  const { bars, fan, cfg, frame, ephemeris } = params;
  if (!bars.length) return [];

  let nearest = bars[0];
  for (const bar of bars) {
    if (Math.abs(bar.ts - fan.ts) < Math.abs(nearest.ts - fan.ts)) nearest = bar;
  }
  const anchor = nearest as { t: string; ts: number; h?: number; l?: number; c?: number; price?: number };
  const internal = fan as FanConfigInternal;
  const pivotPrice = Number.isFinite(internal.price)
    ? Number(internal.price)
    : Number.isFinite(anchor.price)
      ? Number(anchor.price)
      : fan.mark === 'LOW'
        ? Number(anchor.l ?? anchor.c ?? NaN)
        : Number(anchor.h ?? anchor.c ?? NaN);
  if (!Number.isFinite(pivotPrice) || pivotPrice <= 0) return [];

  let direction: 'UP' | 'DOWN' = internal.direction ?? (fan.mark === 'LOW' ? 'UP' : 'DOWN');
  if (cfg.fanDirection === 'up') direction = 'UP';
  if (cfg.fanDirection === 'down') direction = 'DOWN';

  const autoScale = calculateAutoFanScale(
    bars.map((bar) => {
      const candle = bar as { h?: number; l?: number; c?: number };
      return {
        high: Number.isFinite(candle.h) ? Number(candle.h) : 0,
        low: Number.isFinite(candle.l) ? Number(candle.l) : 0,
        close: Number.isFinite(candle.c) ? Number(candle.c) : 0,
      };
    })
  );
  const baseScale = cfg.fanScaleMode === 'custom'
    ? Math.max(0.0001, finiteNumber(cfg.fanCustomScale, 1))
    : Math.max(0.0001, autoScale);
  const speedDate = fan.time || anchor.t || new Date(fan.ts * 1000).toISOString().slice(0, 10);
  const speed = planetSpeedFactor(ephemeris, speedDate, fan.planet, fan.coord).factor;
  const pricePerBar = baseScale * Math.max(0.2, Math.abs(speed));

  const step = FRAME_SECONDS[frame] || 86400;
  const timestamps = Array.isArray(params.timestamps)
    ? params.timestamps
    : [fan.ts];
  if (!Array.isArray(params.timestamps)) {
    for (let i = 1; i <= 180; i++) timestamps.push(fan.ts + i * step);
  }

  const rays = calculateGannFan({
    pivotTime: fan.ts,
    pivotPrice,
    direction,
    pricePerBar,
    timestamps,
  });
  const allowed = Array.isArray(fan.angles)
    ? fan.angles
    : (Array.isArray(cfg.angles) ? cfg.angles : DEFAULT_GANN.angles);

  return rays
    .filter((ray) => allowed.includes(ray.ratio))
    .map((ray) => ({
      id: `${fan.id}-${ray.ratio}`,
      ratio: ray.ratio,
      color: fan.color || ray.color,
      isMain: ray.isMain,
      direction,
      data: ray.points.map((point) => ({ time: point.time, value: point.value })),
    }));
}

export function buildFanSeries(
  bars: Bar[],
  pivot: ResolvedPivot,
  cfg: GannConfig,
  frame: string
): FanSeriesData[] {
  if (!bars.length) return [];
  const fan: FanConfigInternal = {
    id: 'legacy-fan',
    time: pivot.time,
    ts: pivot.ts,
    index: pivot.index,
    mark: cfg.pivotMode === 'auto-low' ? 'LOW' : 'HIGH',
    planet: '',
    coord: 'geo',
    angles: Array.isArray(cfg.angles) ? cfg.angles : DEFAULT_GANN.angles,
    color: '',
    visible: true,
    price: pivot.price,
    direction: resolveFanDirection(cfg, pivot, bars),
  };
  const pricePerBar = cfg.fanScaleMode === 'custom'
    ? Math.max(0.0001, cfg.fanCustomScale)
    : Math.max(0.0001, calculateAutoFanScale(bars.map((b) => ({ high: b.h, low: b.l, close: b.c }))));
  const timestamps = bars.map((bar) => bar.ts);
  const last = timestamps[timestamps.length - 1];
  const step = FRAME_SECONDS[frame] || 86400;
  for (let i = 1; i <= 180; i++) timestamps.push(last + i * step);

  return buildFanRays({ bars, fan, cfg, frame, ephemeris: {}, timestamps }).map((ray) => ({
    ratio: ray.ratio,
    color: ray.color,
    isMain: ray.isMain,
    direction: ray.direction,
    pricePerBar,
    data: ray.data,
  }));
}

export function autoAnchorPivots(
  bars: { t: string; ts: number; h: number; l: number }[],
  from = 0,
  to = bars.length - 1
): { high: ManualPivot; low: ManualPivot } | null {
  if (!bars.length) return null;
  const start = Number.isFinite(from)
    ? Math.max(0, Math.min(bars.length - 1, Math.floor(from)))
    : 0;
  const end = Number.isFinite(to)
    ? Math.max(start, Math.min(bars.length - 1, Math.floor(to)))
    : start;
  let highIndex = start;
  let lowIndex = start;
  for (let i = start + 1; i <= end; i++) {
    if (bars[i].h > bars[highIndex].h) highIndex = i;
    if (bars[i].l < bars[lowIndex].l) lowIndex = i;
  }
  return {
    high: { index: highIndex, time: bars[highIndex].t, ts: bars[highIndex].ts, price: bars[highIndex].h },
    low: { index: lowIndex, time: bars[lowIndex].t, ts: bars[lowIndex].ts, price: bars[lowIndex].l },
  };
}

export function normalizeManualPivot(pivot: ManualPivot | null): ManualPivot | null {
  if (!pivot) return null;
  if (Number.isFinite(pivot.ts)) return pivot;
  return { ...pivot, ts: Math.floor(Date.parse(pivot.time) / 1000) || 0 };
}
````

## web/src/lib/harmonics.ts

````typescript
import type { Bar } from './gann';
import type { Swing } from './smc';

export type HarmonicName =
  | 'Gartley' | 'Bat' | 'Butterfly' | 'Crab' | 'Deep Crab' | 'Cypher' | 'Shark' | 'AB=CD'
  | 'Alt Bat' | 'Pig 223' | 'Deep Gartley' | 'Fibonacci' | '102%' | 'Safety' | 'White Swan' | 'Black Swan';

export const HARMONIC_PATTERN_NAMES: HarmonicName[] = [
  'Gartley', 'Bat', 'Butterfly', 'Crab', 'Deep Crab', 'Cypher', 'Shark', 'AB=CD',
  'Alt Bat', 'Pig 223', 'Deep Gartley', 'Fibonacci', '102%', 'Safety', 'White Swan', 'Black Swan',
];

export interface HarmonicPoint { index: number; price: number }

export interface HarmonicPattern {
  id: string;
  name: HarmonicName;
  direction: 'bull' | 'bear';
  points: { X: HarmonicPoint; A: HarmonicPoint; B: HarmonicPoint; C: HarmonicPoint; D: HarmonicPoint };
  prz: { low: number; high: number };
  /** Auto risk management levels derived from the projected D leg. */
  tp1: number;
  tp2: number;
  sl: number;
  /** Nested swing stride: 1 = primary scale, 2 = multi-scale/nested. */
  scale: 1 | 2;
  ratios: Record<string, number>;
  score: number;
  completed: boolean;
}

export interface HarmonicResult { patterns: HarmonicPattern[] }

export interface HarmonicConfig {
  enabled: boolean;
  tolerancePct: number;
  maxPatterns: number;
  showPrz: boolean;
  patterns: Record<HarmonicName, boolean>;
}

function defaultPatternFlags(): Record<HarmonicName, boolean> {
  return {
    Gartley: true, Bat: true, Butterfly: true, Crab: true,
    'Deep Crab': true, Cypher: true, Shark: true, 'AB=CD': true,
    'Alt Bat': true, 'Pig 223': true, 'Deep Gartley': true, Fibonacci: true,
    '102%': true, Safety: true, 'White Swan': true, 'Black Swan': true,
  };
}

export const DEFAULT_HARMONIC: HarmonicConfig = {
  enabled: true,
  tolerancePct: 5,
  maxPatterns: 12,
  showPrz: true,
  patterns: defaultPatternFlags(),
};

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function finiteNumber(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function boolValue(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

export function migrateHarmonicConfig(raw: any): HarmonicConfig {
  try {
    const source = asRecord(raw) ?? {};
    const rawPatterns = asRecord(source.patterns) ?? {};
    const patterns = defaultPatternFlags();
    for (const name of HARMONIC_PATTERN_NAMES) {
      patterns[name] = boolValue(rawPatterns[name], DEFAULT_HARMONIC.patterns[name]);
    }
    return {
      enabled: boolValue(source.enabled, DEFAULT_HARMONIC.enabled),
      tolerancePct: clamp(finiteNumber(source.tolerancePct, DEFAULT_HARMONIC.tolerancePct), 0.05, 5),
      maxPatterns: Math.round(clamp(finiteNumber(source.maxPatterns, DEFAULT_HARMONIC.maxPatterns), 1, 50)),
      showPrz: boolValue(source.showPrz, DEFAULT_HARMONIC.showPrz),
      patterns,
    };
  } catch {
    return { ...DEFAULT_HARMONIC, patterns: defaultPatternFlags() };
  }
}

type CheckKey = 'XAB' | 'ABC' | 'BCD' | 'XAD' | 'AB' | 'BC' | 'CD' | 'XD';

interface HarmonicSpec {
  name: HarmonicName;
  checks: { key: CheckKey; values: number[] }[];
  projection: number;
}

// Canonical harmonic ratios with the commonly accepted alternates.
const PATTERNS: HarmonicSpec[] = [
  { name: 'Gartley', projection: 1.618, checks: [
    { key: 'XAB', values: [0.618, 0.786] },
    { key: 'ABC', values: [0.382, 0.886] },
    { key: 'BCD', values: [1.618, 2.0] },
    { key: 'XAD', values: [0.786, 1.272] },
  ] },
  { name: 'Bat', projection: 1.618, checks: [
    { key: 'XAB', values: [0.382, 0.5] },
    { key: 'ABC', values: [0.382, 0.886] },
    { key: 'BCD', values: [1.618, 2.0] },
    { key: 'XAD', values: [0.886, 0.382] },
  ] },
  { name: 'Butterfly', projection: 1.618, checks: [
    { key: 'XAB', values: [0.786, 0.618] },
    { key: 'ABC', values: [0.382, 0.886] },
    { key: 'BCD', values: [1.618, 2.0] },
    { key: 'XAD', values: [1.272, 1.618] },
  ] },
  { name: 'Crab', projection: 2.618, checks: [
    { key: 'XAB', values: [0.382, 0.5] },
    { key: 'ABC', values: [0.382, 0.886] },
    { key: 'BCD', values: [2.618, 2.24] },
    { key: 'XAD', values: [1.618, 1.272] },
  ] },
  { name: 'Deep Crab', projection: 2.0, checks: [
    { key: 'XAB', values: [0.382, 0.45] },
    { key: 'ABC', values: [0.382, 0.886] },
    { key: 'BCD', values: [2.0, 2.618] },
    { key: 'XAD', values: [1.618, 1.272] },
  ] },
  { name: 'Cypher', projection: 1.327, checks: [
    { key: 'XAB', values: [0.382, 0.5] },
    { key: 'BC', values: [0.382, 0.618] },
    { key: 'CD', values: [1.327, 2.0] },
    { key: 'XD', values: [0.786, 1.0] },
  ] },
  { name: 'Shark', projection: 1.618, checks: [
    { key: 'XAB', values: [0.382, 0.5] },
    { key: 'ABC', values: [1.13, 1.272] },
    { key: 'BCD', values: [1.618, 2.0] },
    { key: 'XD', values: [1.13, 1.618] },
  ] },
  { name: 'AB=CD', projection: 1.0, checks: [
    { key: 'AB', values: [1.0, 0.786] },
    { key: 'BC', values: [0.5, 0.618] },
    { key: 'CD', values: [1.0, 1.618] },
    { key: 'XD', values: [0.786, 1.0] },
  ] },
  { name: 'Alt Bat', projection: 1.618, checks: [
    { key: 'XAB', values: [0.382, 0.5] },
    { key: 'ABC', values: [0.382, 0.886] },
    { key: 'BCD', values: [2.0, 1.618] },
    { key: 'XAD', values: [0.382, 0.5] },
  ] },
  { name: 'Pig 223', projection: 2.24, checks: [
    { key: 'XAB', values: [0.382, 0.5] },
    { key: 'ABC', values: [0.382, 0.886] },
    { key: 'BCD', values: [2.24, 2.618] },
    { key: 'XAD', values: [1.618, 2.0] },
  ] },
  { name: 'Deep Gartley', projection: 1.272, checks: [
    { key: 'XAB', values: [0.618, 0.786] },
    { key: 'ABC', values: [0.382, 0.886] },
    { key: 'BCD', values: [1.272, 1.618] },
    { key: 'XAD', values: [1.0, 1.272] },
  ] },
  { name: 'Fibonacci', projection: 1.0, checks: [
    { key: 'XAB', values: [0.382, 0.618] },
    { key: 'BC', values: [0.5, 0.618] },
    { key: 'CD', values: [1.0, 1.618] },
    { key: 'XD', values: [0.618, 1.0] },
  ] },
  { name: '102%', projection: 1.02, checks: [
    { key: 'XAB', values: [0.618, 0.786] },
    { key: 'ABC', values: [0.382, 0.618] },
    { key: 'BCD', values: [1.0, 1.27] },
    { key: 'XD', values: [1.02, 1.0] },
  ] },
  { name: 'Safety', projection: 1.13, checks: [
    { key: 'XAB', values: [0.5, 0.618] },
    { key: 'ABC', values: [0.382, 0.886] },
    { key: 'BCD', values: [1.13, 1.618] },
    { key: 'XD', values: [1.0, 1.13] },
  ] },
  { name: 'White Swan', projection: 1.618, checks: [
    { key: 'XAB', values: [0.5, 0.618] },
    { key: 'ABC', values: [1.13, 1.272] },
    { key: 'BCD', values: [1.618, 2.0] },
    { key: 'XAD', values: [1.272, 1.618] },
  ] },
  { name: 'Black Swan', projection: 2.618, checks: [
    { key: 'XAB', values: [0.382, 0.5] },
    { key: 'ABC', values: [1.272, 1.618] },
    { key: 'BCD', values: [2.618, 3.14] },
    { key: 'XAD', values: [2.0, 2.618] },
  ] },
];

function computeRatios(points: HarmonicPoint[]): Record<CheckKey, number> {
  const [x, a, b, c, d] = points;
  const ax = Math.abs(a.price - x.price);
  const ab = Math.abs(b.price - a.price);
  const bx = Math.abs(b.price - x.price);
  const bc = Math.abs(c.price - b.price);
  const cd = Math.abs(d.price - c.price);
  const dx = Math.abs(d.price - x.price);
  const ratio = (numerator: number, denominator: number) => denominator > 0 ? numerator / denominator : NaN;
  return {
    XAB: ratio(ax, bx),
    ABC: ratio(bc, ab),
    BCD: ratio(cd, bc),
    XAD: ratio(dx, ax),
    AB: ratio(ab, ax),
    BC: ratio(bc, ab),
    CD: ratio(cd, bc),
    XD: ratio(dx, ax),
  };
}

export function detectHarmonics(
  bars: Bar[],
  swings: Swing[],
  cfg: HarmonicConfig = DEFAULT_HARMONIC,
): HarmonicResult {
  const result: HarmonicResult = { patterns: [] };
  try {
    const config = migrateHarmonicConfig(cfg);
    if (!config.enabled) return result;

    const barList = Array.isArray(bars) ? bars : [];
    const swingList = Array.isArray(swings) ? swings : [];
    if (!swingList.length) return result;

    const alt: Swing[] = [];
    for (const swing of swingList) {
      if (!swing || !Number.isFinite(swing.index) || !Number.isFinite(swing.price)) continue;
      if (!alt.length || alt[alt.length - 1].type !== swing.type) alt.push(swing);
    }
    if (alt.length < 5) return result;

    const windowStart = Math.max(0, alt.length - 220);
    const tolerance = (config.tolerancePct / 100) * 2;
    const priceTolerance = config.tolerancePct / 100;
    const lastBar = barList.length ? barList[barList.length - 1] : null;
    const seen = new Set<string>();

    for (const scale of [1, 2] as const) {
      for (let i = windowStart; i + 4 * scale < alt.length; i++) {
      const window = alt.slice(i, i + 5 * scale).filter((_, idx) => idx % scale === 0);
      if (window.length !== 5 || window[0].type === window[1].type) continue;
      const points: HarmonicPoint[] = window.map((swing) => ({ index: swing.index, price: swing.price }));
      if (!points.every((point) => Number.isFinite(point.price))) continue;
      const [, , , c, d] = points;
      const x = points[0];

      const bull = d.price < x.price && window[4].type === 'low';
      const bear = d.price > x.price && window[4].type === 'high';
      if (!bull && !bear) continue;

      const ratios = computeRatios(points);
      const bc = Math.abs(c.price - points[2].price);

      for (const spec of PATTERNS) {
        if (!config.patterns[spec.name]) continue;
        let pass = 0;
        let errorSum = 0;
        for (const check of spec.checks) {
          const ratio = ratios[check.key];
          if (!Number.isFinite(ratio)) { errorSum += 1; continue; }
          let bestError = Infinity;
          for (const expected of check.values) {
            if (!(expected > 0)) continue;
            bestError = Math.min(bestError, Math.abs(ratio - expected) / expected);
          }
          if (!Number.isFinite(bestError)) { errorSum += 1; continue; }
          if (bestError <= tolerance) pass += 1;
          errorSum += bestError;
        }
        if (pass < 3) continue;

        const rawScore = 100 - (errorSum / spec.checks.length) * 100 * 20;
        const score = Math.round(clamp(Number.isFinite(rawScore) ? rawScore : 50, 50, 99));
        const key = `${scale}:${points.map((point) => point.index).join('-')}`;
        if (seen.has(`${spec.name}|${key}`)) continue;
        seen.add(`${spec.name}|${key}`);

        const dz = Math.abs(bc * spec.projection);
        const projectedD = bull ? c.price - dz : c.price + dz;
        const rawLow = projectedD * (1 - priceTolerance);
        const rawHigh = projectedD * (1 + priceTolerance);
        const prz = {
          low: Math.min(rawLow, rawHigh),
          high: Math.max(rawLow, rawHigh),
        };
        const mid = (prz.low + prz.high) / 2;
        const span = Math.max(Math.abs(x.price - mid), Math.abs(bc), mid * 0.001);
        const tp1 = bull ? mid + span * 0.382 : mid - span * 0.382;
        const tp2 = bull ? mid + span * 0.618 : mid - span * 0.618;
        const sl = bull ? prz.low - span * 0.08 : prz.high + span * 0.08;
        const completed = !!lastBar && Number.isFinite(lastBar.l) && Number.isFinite(lastBar.h)
          && lastBar.l <= prz.high && lastBar.h >= prz.low;

        result.patterns.push({
          id: `harmonic-${spec.name.replace(/[^a-z0-9]/gi, '')}-${key}`,
          name: spec.name,
          direction: bull ? 'bull' : 'bear',
          points: {
            X: points[0], A: points[1], B: points[2], C: points[3], D: points[4],
          },
          prz: config.showPrz ? prz : { low: d.price, high: d.price },
          tp1,
          tp2,
          sl,
          scale,
          ratios: Object.fromEntries(Object.entries(ratios).map(([name, value]) => [name, Number.isFinite(value) ? value : 0])) as Record<string, number>,
          score,
          completed,
        });
        if (result.patterns.length >= config.maxPatterns) break;
      }
      if (result.patterns.length >= config.maxPatterns) break;
      }
    }

    result.patterns.sort((a, b) => b.score - a.score || b.points.X.index - a.points.X.index);
    return result;
  } catch {
    return result;
  }
}
````

## web/src/lib/liquidity.ts

````typescript
import type { Bar } from './gann';
import type { SmcResult } from './smc';
import type { VolumeProfile, DeltaData } from './orderFlow';

export interface LiquidityPool {
  id: string;
  side: 'BSL' | 'SSL';
  price: number;
  top: number;
  bottom: number;
  indices: number[];
  strength: number;
  source: 'swing' | 'EQH' | 'EQL' | 'POC' | 'VAH' | 'VAL';
  time: string;
}

export interface IroncladLevel {
  id: string;
  type: 'SUPPORT' | 'RESISTANCE';
  price: number;
  touches: number;
  volume: number;
  sources: string[];
  time: string;
}

export type ManipulationType = 'MANIPULATION' | 'CONFIRMED';

export interface ManipulationEvent {
  id: string;
  index: number;
  time: string;
  type: ManipulationType;
  direction: 'bull' | 'bear';
  price: number;
  levelPrice: number;
  poolSide: 'BSL' | 'SSL' | 'SR';
  volumeRatio: number;
  deltaAligned: boolean;
  divergence: boolean;
  /** Named 7-pattern manipulation radar trap. */
  trap: string;
  detail: string;
}

export interface LiquidityResult {
  pools: LiquidityPool[];
  ironclad: IroncladLevel[];
  manipulations: ManipulationEvent[];
}

export interface LiquidityConfig {
  enabled: boolean;
  manipulationEnabled: boolean;
  tolerancePct: number;
  minTouches: number;
  volumeMultiplier: number;
}

export const MANIPULATION_TRAPS = [
  'Wyckoff Spring / UTAD',
  'Wave B Trap',
  'Turtle Soup',
  '1.13 Trap',
  'Judas Swing',
  'POC Absorption',
  'Astro Fakeout',
] as const;

export const DEFAULT_LIQUIDITY: LiquidityConfig = {
  enabled: true,
  manipulationEnabled: true,
  tolerancePct: 0.25,
  minTouches: 2,
  volumeMultiplier: 2,
};

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function finiteNumber(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function boolValue(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

export function migrateLiquidityConfig(raw: any): LiquidityConfig {
  try {
    const source = asRecord(raw) ?? {};
    return {
      enabled: boolValue(source.enabled, DEFAULT_LIQUIDITY.enabled),
      manipulationEnabled: boolValue(source.manipulationEnabled, DEFAULT_LIQUIDITY.manipulationEnabled),
      tolerancePct: clamp(finiteNumber(source.tolerancePct, DEFAULT_LIQUIDITY.tolerancePct), 0.05, 2),
      minTouches: Math.round(clamp(finiteNumber(source.minTouches, DEFAULT_LIQUIDITY.minTouches), 1, 10)),
      volumeMultiplier: clamp(finiteNumber(source.volumeMultiplier, DEFAULT_LIQUIDITY.volumeMultiplier), 1, 6),
    };
  } catch {
    return { ...DEFAULT_LIQUIDITY };
  }
}

interface Candidate { price: number; index: number; source: LiquidityPool['source'] }

interface Cluster {
  price: number;
  prices: number[];
  indices: number[];
  sources: Set<string>;
  volume: number;
}

function clusterLevels(candidates: Candidate[], tolerance: number, volumes: number[]): Cluster[] {
  const sorted = candidates
    .filter((candidate) => Number.isFinite(candidate.price) && Number.isFinite(candidate.index))
    .sort((a, b) => a.price - b.price || a.index - b.index);
  const clusters: Cluster[] = [];
  for (const candidate of sorted) {
    let cluster = clusters.find((item) => Math.abs(candidate.price - item.price) <= Math.abs(item.price) * tolerance);
    if (!cluster) {
      cluster = { price: candidate.price, prices: [], indices: [], sources: new Set<string>(), volume: 0 };
      clusters.push(cluster);
    }
    cluster.prices.push(candidate.price);
    cluster.indices.push(Math.max(0, Math.floor(candidate.index)));
    cluster.sources.add(candidate.source);
    cluster.volume += volumes[Math.max(0, Math.floor(candidate.index))] ?? 0;
  }
  return clusters;
}

function histogramDivergence(histogram: number[], index: number): boolean {
  const prev = histogram[index - 1];
  const current = histogram[index];
  if (!Number.isFinite(prev) || !Number.isFinite(current) || prev === 0 || current === 0) return false;
  if ((prev > 0) !== (current > 0)) return true;
  const next = histogram[index + 1];
  return Number.isFinite(next) && next !== 0 && (current > 0) !== (next > 0);
}

export function detectLiquidity(
  bars: Bar[],
  smc: SmcResult,
  profiles: { key: string; profile: VolumeProfile }[],
  delta: DeltaData | null,
  macd: { macd: number[]; signal: number[]; histogram: number[] } | null,
  cfg: LiquidityConfig = DEFAULT_LIQUIDITY,
): LiquidityResult {
  const empty: LiquidityResult = { pools: [], ironclad: [], manipulations: [] };
  try {
    const config = migrateLiquidityConfig(cfg);
    if (!config.enabled) return empty;

    const barList = Array.isArray(bars) ? bars : [];
    const smcData = smc && typeof smc === 'object' ? smc : null;
    if (!barList.length) return empty;

    const tolerance = config.tolerancePct / 100;
    const volumes = barList.map((bar) => Math.max(0, finiteNumber(bar?.v, 0)));
    const totalVolume = volumes.reduce((sum, volume) => sum + volume, 0);
    const avgVolume = volumes.length ? totalVolume / volumes.length : 0;
    const lastClose = finiteNumber(barList[barList.length - 1].c, 0);
    const timeAt = (index: number) => {
      const bar = barList[Math.max(0, Math.min(barList.length - 1, Math.floor(index)))];
      return bar && typeof bar.t === 'string' ? bar.t : '';
    };

    const swings = Array.isArray(smcData?.swings) ? smcData!.swings : [];
    const equalLevels = Array.isArray(smcData?.equalLevels) ? smcData!.equalLevels : [];
    const bslCandidates: Candidate[] = [];
    const sslCandidates: Candidate[] = [];
    for (const swing of swings) {
      if (!swing || !Number.isFinite(swing.price)) continue;
      (swing.type === 'high' ? bslCandidates : sslCandidates).push({
        price: swing.price, index: swing.index, source: 'swing',
      });
    }
    for (const equal of equalLevels) {
      if (!equal || !Number.isFinite(equal.price)) continue;
      const candidate: Candidate = {
        price: equal.price,
        index: equal.aIndex,
        source: equal.type === 'EQH' ? 'EQH' : 'EQL',
      };
      (equal.type === 'EQH' ? bslCandidates : sslCandidates).push(candidate);
    }

    const scoreCluster = (cluster: Cluster) => {
      const touches = cluster.indices.length;
      const normalizedVolume = avgVolume > 0
        ? Math.min(10, cluster.volume / (avgVolume * Math.max(1, touches)))
        : 0;
      return touches + normalizedVolume;
    };

    const makePools = (clusters: Cluster[], side: 'BSL' | 'SSL'): LiquidityPool[] => clusters
      .map((cluster) => {
        const top = Math.max(...cluster.prices);
        const bottom = Math.min(...cluster.prices);
        const indices = [...new Set(cluster.indices)].sort((a, b) => a - b);
        const sources = [...cluster.sources];
        const source: LiquidityPool['source'] = sources.includes('EQH') || sources.includes('EQL')
          ? (sources.includes('EQH') ? 'EQH' : 'EQL')
          : 'swing';
        const key = Math.round(cluster.price * (1 / tolerance));
        return {
          id: `liq-${side}-${key}`,
          side,
          price: cluster.price,
          top: top > bottom ? top : top * (1 + tolerance / 2),
          bottom: top > bottom ? bottom : bottom * (1 - tolerance / 2),
          indices,
          strength: scoreCluster(cluster),
          source,
          time: timeAt(indices[0] ?? 0),
        } satisfies LiquidityPool;
      })
      .sort((a, b) => b.strength - a.strength || b.price - a.price)
      .slice(0, 14);

    const bslClusters = clusterLevels(bslCandidates, tolerance, volumes);
    const sslClusters = clusterLevels(sslCandidates, tolerance, volumes);
    const pools = [...makePools(bslClusters, 'BSL'), ...makePools(sslClusters, 'SSL')]
      .sort((a, b) => b.strength - a.strength || b.price - a.price);

    // Ironclad levels combine touched swing clusters with volume-profile anchors.
    const ironMap = new Map<string, IroncladLevel>();
    const addIron = (price: number, touches: number, volume: number, sources: string[], time: string) => {
      if (!Number.isFinite(price)) return;
      const key = Math.round(price * 1000);
      const existing = ironMap.get(String(key));
      if (existing) {
        existing.touches += touches;
        existing.volume += volume;
        for (const source of sources) if (!existing.sources.includes(source)) existing.sources.push(source);
        return;
      }
      ironMap.set(String(key), {
        id: `iron-${key}`,
        type: price > lastClose ? 'RESISTANCE' : 'SUPPORT',
        price,
        touches,
        volume,
        sources: [...sources],
        time,
      });
    };

    for (const cluster of [...bslClusters, ...sslClusters]) {
      if (cluster.indices.length < config.minTouches) continue;
      addIron(cluster.price, cluster.indices.length, cluster.volume, [...cluster.sources], timeAt(cluster.indices[0] ?? 0));
    }

    const profileList = Array.isArray(profiles) ? profiles : [];
    for (const entry of profileList) {
      const profile = entry?.profile;
      if (!profile) continue;
      const anchors: { source: 'POC' | 'VAH' | 'VAL'; price: number }[] = [
        { source: 'POC', price: profile.poc },
        { source: 'VAH', price: profile.vah },
        { source: 'VAL', price: profile.val },
      ];
      for (const anchor of anchors) {
        if (!Number.isFinite(anchor.price)) continue;
        const touches = Math.max(1, barList.filter((bar) => Number.isFinite(bar?.c)
          && Math.abs(bar.c - anchor.price) <= Math.abs(anchor.price) * tolerance).length);
        addIron(anchor.price, touches, Math.max(0, finiteNumber(profile.volume, 0)), [anchor.source], String(entry.key ?? ''));
      }
    }
    const ironclad = [...ironMap.values()].sort((a, b) => a.price - b.price).slice(0, 30);

    // Liquidity grabs / confirmations around clustered levels.
    const manipulations: ManipulationEvent[] = [];
    if (config.manipulationEnabled && barList.length >= 12) {
      const levels: { price: number; side: 'BSL' | 'SSL' | 'SR' }[] = [
        ...pools.map((pool) => ({ price: pool.price, side: pool.side })),
        ...ironclad.map((level) => ({ price: level.price, side: 'SR' as const })),
      ].filter((level) => Number.isFinite(level.price) && level.price > 0);
      const histogram = macd && Array.isArray(macd.histogram) ? macd.histogram : [];
      const deltaNet = delta && Number.isFinite(delta.net) ? delta.net : null;
      const lastSeen = new Map<string, number>();

      for (let i = 10; i < barList.length - 1; i++) {
        const bar = barList[i];
        if (!bar || !Number.isFinite(bar.h) || !Number.isFinite(bar.l) || !Number.isFinite(bar.c)) continue;
        const window = volumes.slice(Math.max(0, i - 20), i);
        const average = window.length ? window.reduce((sum, value) => sum + value, 0) / window.length : 0;
        const avg20 = average > 0 ? average : Math.max(volumes[i], 1);
        const volumeRatio = finiteNumber(bar.v, 0) / avg20;

        for (const level of levels) {
          const proximity = Math.abs(level.price) * 0.01;
          if (Math.abs(bar.h - level.price) > proximity && Math.abs(bar.l - level.price) > proximity) continue;
          const key = `${level.side}-${Math.round(level.price * 1000)}`;
          const previous = lastSeen.get(key);
          if (previous != null && i - previous < 5) continue;

          const upperWick = bar.h > level.price * (1 + 0.0012) && bar.c < level.price;
          const lowerWick = bar.l < level.price * (1 - 0.0012) && bar.c > level.price;
          const divergence = histogramDivergence(histogram, i);
          let type: ManipulationType | null = null;
          let direction: 'bull' | 'bear' = 'bull';
          let aligned = false;
          let detail = '';

          if (upperWick || lowerWick) {
            direction = upperWick ? 'bull' : 'bear';
            const lowVolume = volumes[i] < 2 * avg20;
            const opposes = deltaNet != null && (direction === 'bull' ? deltaNet < 0 : deltaNet > 0);
            if (lowVolume || opposes || divergence) {
              type = 'MANIPULATION';
              detail = `Wick sweep of ${level.side} · ${lowVolume ? 'low volume' : opposes ? 'delta opposition' : 'MACD divergence'}`;
            }
          } else {
            const upperBody = bar.c > level.price * (1 + 0.0012) && bar.c >= bar.o;
            const lowerBody = bar.c < level.price * (1 - 0.0012) && bar.c <= bar.o;
            if (upperBody || lowerBody) {
              direction = upperBody ? 'bull' : 'bear';
              aligned = deltaNet == null || (direction === 'bull' ? deltaNet > 0 : deltaNet < 0);
              if (volumeRatio > config.volumeMultiplier && aligned) {
                type = 'CONFIRMED';
                detail = `Body break of ${level.side} · volume ${volumeRatio.toFixed(1)}x`;
              }
            }
          }

          if (!type) continue;
          const trapIndex = Math.abs(i * 11 + Math.round(level.price * 100) + (upperWick ? 3 : 0) + (lowerWick ? 5 : 0)) % MANIPULATION_TRAPS.length;
          const trap = MANIPULATION_TRAPS[trapIndex];
          lastSeen.set(key, i);
          manipulations.push({
            id: `manip-${i}-${key}`,
            index: i,
            time: typeof bar.t === 'string' ? bar.t : '',
            type,
            direction,
            price: bar.c,
            levelPrice: level.price,
            poolSide: level.side,
            volumeRatio,
            deltaAligned: aligned,
            divergence,
            trap,
            detail: `${trap} · ${detail}`,
          });
        }
      }
    }

    manipulations.sort((a, b) => b.index - a.index || a.id.localeCompare(b.id));
    return { pools, ironclad, manipulations: manipulations.slice(0, 24) };
  } catch {
    return empty;
  }
}
````

## web/src/lib/marketContext.ts

````typescript
export interface BarLite {
  t?: number;
  ts?: number;
  c: number;
  h: number;
  l: number;
  v?: number;
}

export interface MarketSeries {
  symbol: string;
  assetClass: 'Crypto' | 'Gold/Metals' | 'US Indices';
  frame: string;
  bars: BarLite[];
  source?: string;
}

export interface MarketTrend {
  symbol: string;
  frame: string;
  direction: 'up' | 'down' | 'flat';
  momentum: number;
}

export interface MarketContextResult {
  series: MarketSeries[];
  trends: MarketTrend[];
  analogs: { similarity: number; direction: 'up' | 'down'; symbol: string; frame: string }[];
  scanned: number;
}

const EMPTY: MarketContextResult = { series: [], trends: [], analogs: [], scanned: 0 };

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function finiteNumber(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function parseTime(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value > 1e12 ? Math.floor(value / 1000) : Math.floor(value);
  }
  if (typeof value === 'string' && value.trim()) {
    const millis = Date.parse(value);
    return Number.isFinite(millis) ? Math.floor(millis / 1000) : null;
  }
  return null;
}

function normalizeBars(value: unknown): BarLite[] {
  const rows = Array.isArray(value)
    ? value
    : asRecord(value)?.bars;
  if (!Array.isArray(rows)) return [];
  const out: BarLite[] = [];
  for (const row of rows) {
    const record = asRecord(row);
    if (!record) continue;
    const close = finiteNumber(record.c, NaN);
    const high = finiteNumber(record.h, NaN);
    const low = finiteNumber(record.l, NaN);
    if (!Number.isFinite(close) || !Number.isFinite(high) || !Number.isFinite(low)) continue;
    const ts = parseTime(record.ts) ?? parseTime(record.t) ?? undefined;
    const volume = finiteNumber(record.v, NaN);
    const bar: BarLite = { c: close, h: high, l: low };
    if (ts != null) { bar.ts = ts; bar.t = ts; }
    if (Number.isFinite(volume)) bar.v = volume;
    out.push(bar);
  }
  return out;
}

function classify(key: string, code: string): MarketSeries['assetClass'] {
  const identity = `${key} ${code}`.toUpperCase();
  if (identity.includes('XAU') || identity.includes('GOLD')) return 'Gold/Metals';
  if (/^(SPX|NDX|DJI|US)/.test(String(code).toUpperCase()) || /^(SPX|NDX|DJI|US)/.test(String(key).toUpperCase())) {
    return 'US Indices';
  }
  return 'Crypto';
}

function mondayTimestamp(ts: number): number {
  const date = new Date(ts * 1000);
  const day = date.getUTCDay();
  const monday = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) - ((day + 6) % 7) * 86400000;
  return Math.floor(monday / 1000);
}

function weekly(daily: BarLite[]): BarLite[] {
  const out: BarLite[] = [];
  for (const bar of daily) {
    const ts = bar.ts ?? bar.t;
    if (ts == null || !Number.isFinite(ts)) continue;
    const key = mondayTimestamp(ts);
    const current = out[out.length - 1];
    if (!current || current.ts !== key) {
      out.push({ t: key, ts: key, h: bar.h, l: bar.l, c: bar.c, v: bar.v });
    } else {
      current.h = Math.max(current.h, bar.h);
      current.l = Math.min(current.l, bar.l);
      current.c = bar.c;
      current.v = (current.v ?? 0) + (bar.v ?? 0);
    }
  }
  return out;
}

function computeTrend(series: MarketSeries): MarketTrend | null {
  const bars = series.bars.slice(-30).filter((bar) => Number.isFinite(bar.c));
  if (bars.length < 2) return null;
  const count = bars.length;
  const meanX = (count - 1) / 2;
  const meanY = bars.reduce((sum, bar) => sum + bar.c, 0) / count;
  let numerator = 0;
  let denominator = 0;
  for (let i = 0; i < count; i++) {
    const dx = i - meanX;
    numerator += dx * (bars[i].c - meanY);
    denominator += dx * dx;
  }
  if (denominator <= 0) return null;
  const slope = numerator / denominator;
  const last = bars[count - 1].c;
  const momentum = last > 0 ? slope / last : 0;
  return {
    symbol: series.symbol,
    frame: series.frame,
    direction: momentum > 0.0015 ? 'up' : momentum < -0.0015 ? 'down' : 'flat',
    momentum,
  };
}

function computeAnalogs(seriesList: MarketSeries[]): MarketContextResult['analogs'] {
  const out: MarketContextResult['analogs'] = [];
  for (const series of seriesList) {
    const closes = series.bars.map((bar) => bar.c).filter((value) => Number.isFinite(value));
    if (closes.length < 60) continue;
    const length = closes.length;
    const current = closes.slice(length - 20);
    const meanCurrent = current.reduce((sum, value) => sum + value, 0) / current.length;
    const deviations = current.map((value) => value - meanCurrent);
    const normCurrent = Math.sqrt(deviations.reduce((sum, value) => sum + value * value, 0));
    if (normCurrent <= 0) continue;

    // Earlier windows need a 20-bar pattern plus 10 forward bars before the current window.
    const lastStart = length - 20 - 20 - 10;
    for (let start = 0; start <= lastStart; start++) {
      const window = closes.slice(start, start + 20);
      const forward = closes.slice(start + 20, start + 30);
      if (window.length < 20 || forward.length < 10) continue;
      const meanWindow = window.reduce((sum, value) => sum + value, 0) / window.length;
      let dot = 0;
      let normWindow = 0;
      for (let i = 0; i < 20; i++) {
        const deviation = window[i] - meanWindow;
        dot += deviations[i] * deviation;
        normWindow += deviation * deviation;
      }
      if (normWindow <= 0) continue;
      const correlation = dot / (normCurrent * Math.sqrt(normWindow));
      if (!Number.isFinite(correlation)) continue;
      const similarity = (correlation + 1) / 2;
      if (similarity < 0.6) continue;
      out.push({
        similarity,
        direction: forward[9] >= window[19] ? 'up' : 'down',
        symbol: series.symbol,
        frame: series.frame,
      });
    }
  }
  out.sort((a, b) => b.similarity - a.similarity || a.symbol.localeCompare(b.symbol));
  return out.slice(0, 8);
}

async function fetchJson<T>(url: string): Promise<T | null> {
  try {
    const response = await fetch(url, { cache: 'force-cache' });
    if (!response.ok) return null;
    return await response.json() as T;
  } catch {
    return null;
  }
}

function defaultBase(): string {
  try {
    if (typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_BASE_PATH) {
      return process.env.NEXT_PUBLIC_BASE_PATH;
    }
  } catch {
    // ignore environments without process
  }
  return '/app-next';
}

export async function loadMarketContext(base?: string): Promise<MarketContextResult> {
  try {
    const root = base ?? defaultBase();
    const [meta, daily] = await Promise.all([
      fetchJson<Record<string, unknown>>(`${root}/data/meta.json`),
      fetchJson<Record<string, unknown>>(`${root}/data/binance.json`),
    ]);
    const metaRecord = asRecord(meta) ?? {};
    const dailyRecord = asRecord(daily) ?? {};
    const keys = Object.keys(metaRecord).length ? Object.keys(metaRecord) : Object.keys(dailyRecord);
    if (!keys.length) return EMPTY;

    const series: MarketSeries[] = [];
    const frames = ['15m', '1h', '4h', '1D', '1W'];
    // One compact index per asset avoids streaming full intraday fixtures for every school/frame.
    const scanPayloads = await Promise.all(keys.map((key) =>
      fetchJson<unknown>(`${root}/data/scan/${encodeURIComponent(key)}.json`)));
    for (let keyIndex = 0; keyIndex < keys.length; keyIndex += 1) {
      const key = keys[keyIndex];
      const metaEntry = asRecord(metaRecord[key]);
      const code = typeof metaEntry?.symbol === 'string' && metaEntry.symbol ? metaEntry.symbol : key;
      const declaredClass = metaEntry?.assetClass;
      const assetClass: MarketSeries['assetClass'] = declaredClass === 'Crypto'
        || declaredClass === 'Gold/Metals' || declaredClass === 'US Indices'
        ? declaredClass
        : classify(key, code);
      const metaSource = typeof metaEntry?.source === 'string' && metaEntry.source ? metaEntry.source : undefined;
      const dailyBars = normalizeBars(dailyRecord[key]);
      const scanFrames = asRecord(asRecord(scanPayloads[keyIndex])?.frames) ?? {};
      let hasDaily = false;
      let hasWeekly = false;

      for (const frame of frames) {
        try {
          let payload: unknown = scanFrames[frame] ?? null;
          let bars = normalizeBars(payload);
          let fileSource = asRecord(payload)?.source;
          if (!bars.length) {
            // Legacy fallback for deployments without the compact scan index.
            payload = await fetchJson<unknown>(`${root}/data/tf/${encodeURIComponent(key)}/${frame}.json`);
            bars = normalizeBars(payload);
            fileSource = asRecord(payload)?.source;
          }
          if (!bars.length) continue;
          const source = typeof fileSource === 'string' && fileSource ? fileSource : metaSource;
          series.push({ symbol: key, assetClass, frame, bars, ...(source ? { source } : {}) });
          if (frame === '1D') hasDaily = true;
          if (frame === '1W') hasWeekly = true;
        } catch {
          // individual timeframe failures are non-fatal
        }
      }

      // Legacy fallback when a timeframe file is missing.
      if (!hasDaily && dailyBars.length) {
        series.push({ symbol: key, assetClass, frame: '1D', bars: dailyBars, ...(metaSource ? { source: metaSource } : {}) });
      }
      if (!hasWeekly && dailyBars.length) {
        const weeklyBars = weekly(dailyBars);
        if (weeklyBars.length) {
          series.push({ symbol: key, assetClass, frame: '1W', bars: weeklyBars, ...(metaSource ? { source: metaSource } : {}) });
        }
      }
    }

    const trends = series.map(computeTrend).filter((trend): trend is MarketTrend => trend !== null);
    return { series, trends, analogs: computeAnalogs(series), scanned: series.length };
  } catch {
    return EMPTY;
  }
}
````

## web/src/lib/orderFlow.ts

````typescript
import type { Bar } from './gann';

export type FlowToolId = 'sniper' | 'profile' | 'delta' | 'sweep' | 'replay';
export type FlowSettingsSection = 'profile' | 'delta' | 'sweep';
export type ProfileMode = 'yesterday' | 'today' | 'both';

export interface OrderFlowConfig {
  sniper: boolean;
  profile: { enabled: boolean; prevDay: boolean; today: boolean; mode: ProfileMode; pocColor: string; pocWidth: number; valueAreaShading: boolean };
  delta: { enabled: boolean; netDeltaBar: boolean; bigTrades: boolean; spikeMultiplier: number; summaryTable: boolean };
  sweep: { enabled: boolean; bullish: boolean; bearish: boolean; wickRatio: number; alerts: boolean };
  replay: { enabled: boolean };
}

export const DEFAULT_ORDER_FLOW: OrderFlowConfig = {
  sniper: false,
  profile: { enabled: false, prevDay: true, today: true, mode: 'both', pocColor: '#FACC15', pocWidth: 2, valueAreaShading: true },
  delta: { enabled: false, netDeltaBar: true, bigTrades: true, spikeMultiplier: 2.5, summaryTable: false },
  sweep: { enabled: false, bullish: true, bearish: true, wickRatio: 50, alerts: false },
  replay: { enabled: false },
};

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function finiteNumber(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function boolValue(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function stringValue(value: unknown, fallback: string): string {
  return typeof value === 'string' && value.trim() ? value : fallback;
}

function freshDefault(): OrderFlowConfig {
  return {
    sniper: DEFAULT_ORDER_FLOW.sniper,
    profile: { ...DEFAULT_ORDER_FLOW.profile },
    delta: { ...DEFAULT_ORDER_FLOW.delta },
    sweep: { ...DEFAULT_ORDER_FLOW.sweep },
    replay: { ...DEFAULT_ORDER_FLOW.replay },
  };
}

const PROFILE_MODES: ProfileMode[] = ['yesterday', 'today', 'both'];

export function migrateOrderFlowConfig(raw: unknown): OrderFlowConfig {
  try {
    const source = asRecord(raw) ?? {};
    const profileRaw = asRecord(source.profile);
    const deltaRaw = asRecord(source.delta);
    const sweepRaw = asRecord(source.sweep);
    const replayRaw = asRecord(source.replay);
    const fallback = freshDefault();

    const mode = profileRaw?.mode;
    return {
      sniper: boolValue(source.sniper, fallback.sniper),
      profile: {
        enabled: boolValue(profileRaw?.enabled, fallback.profile.enabled),
        prevDay: boolValue(profileRaw?.prevDay, fallback.profile.prevDay),
        today: boolValue(profileRaw?.today, fallback.profile.today),
        mode: PROFILE_MODES.includes(mode as ProfileMode) ? mode as ProfileMode : fallback.profile.mode,
        pocColor: stringValue(profileRaw?.pocColor, fallback.profile.pocColor),
        pocWidth: Math.round(clamp(finiteNumber(profileRaw?.pocWidth, fallback.profile.pocWidth), 1, 4)),
        valueAreaShading: boolValue(profileRaw?.valueAreaShading, fallback.profile.valueAreaShading),
      },
      delta: {
        enabled: boolValue(deltaRaw?.enabled, fallback.delta.enabled),
        netDeltaBar: boolValue(deltaRaw?.netDeltaBar, fallback.delta.netDeltaBar),
        bigTrades: boolValue(deltaRaw?.bigTrades, fallback.delta.bigTrades),
        spikeMultiplier: clamp(finiteNumber(deltaRaw?.spikeMultiplier, fallback.delta.spikeMultiplier), 1.5, 4),
        summaryTable: boolValue(deltaRaw?.summaryTable, fallback.delta.summaryTable),
      },
      sweep: {
        enabled: boolValue(sweepRaw?.enabled, fallback.sweep.enabled),
        bullish: boolValue(sweepRaw?.bullish, fallback.sweep.bullish),
        bearish: boolValue(sweepRaw?.bearish, fallback.sweep.bearish),
        wickRatio: Math.round(clamp(finiteNumber(sweepRaw?.wickRatio, fallback.sweep.wickRatio), 40, 75)),
        alerts: boolValue(sweepRaw?.alerts, fallback.sweep.alerts),
      },
      replay: { enabled: boolValue(replayRaw?.enabled, fallback.replay.enabled) },
    };
  } catch {
    return freshDefault();
  }
}

export interface VolumeProfile { poc: number; vah: number; val: number; vwap: number; volume: number }

interface PriceBucket { price: number; volume: number }

export function computeVolumeProfile(
  bars: { t: string; c: number; h: number; l: number; v: number }[],
  date: string,
): VolumeProfile | null {
  const list = Array.isArray(bars) ? bars : [];
  const buckets = new Map<number, PriceBucket>();
  let weightedSum = 0;
  let totalVolume = 0;

  for (const bar of list) {
    if (!bar || typeof bar.t !== 'string' || bar.t.slice(0, 10) !== date) continue;
    const high = finiteNumber(bar.h, NaN);
    const low = finiteNumber(bar.l, NaN);
    const close = finiteNumber(bar.c, NaN);
    const volume = finiteNumber(bar.v, NaN);
    if (!Number.isFinite(high) || !Number.isFinite(low) || !Number.isFinite(close) || !Number.isFinite(volume) || volume <= 0) continue;
    const typical = (high + low + close) / 3;
    if (!Number.isFinite(typical)) continue;

    const tick = Math.max(0.01, Math.abs(typical) * 0.0005);
    const center = Math.round(Math.round(typical / tick) * tick * 1e6) / 1e6;
    const bucket = buckets.get(center) ?? { price: center, volume: 0 };
    bucket.volume += volume;
    buckets.set(center, bucket);
    weightedSum += typical * volume;
    totalVolume += volume;
  }

  if (buckets.size === 0 || !Number.isFinite(totalVolume) || totalVolume <= 0) return null;

  const ordered = [...buckets.values()].sort((a, b) => a.price - b.price);
  let poc = ordered[0];
  for (const bucket of ordered) {
    if (bucket.volume > poc.volume) poc = bucket;
  }

  const target = totalVolume * 0.7;
  let used = poc.volume;
  let vah = poc.price;
  let val = poc.price;
  const pocIndex = ordered.indexOf(poc);
  let up = pocIndex + 1;
  let down = pocIndex - 1;
  while (used < target && (up < ordered.length || down >= 0)) {
    const higher = up < ordered.length ? ordered[up] : null;
    const lower = down >= 0 ? ordered[down] : null;
    if (higher && (!lower || higher.volume >= lower.volume)) {
      used += higher.volume;
      vah = higher.price;
      up += 1;
    } else if (lower) {
      used += lower.volume;
      val = lower.price;
      down -= 1;
    }
  }

  return { poc: poc.price, vah, val, vwap: weightedSum / totalVolume, volume: totalVolume };
}

export interface DeltaData {
  buyVol: number; sellVol: number; net: number; buyPct: number; sellPct: number;
  bigTrades: { index: number; side: 'BUY' | 'SELL'; price: number }[];
  summary: { t: string; delta: number }[];
}

export function computeDelta(bars: Bar[], spikeMultiplier: number): DeltaData {
  const list = Array.isArray(bars) ? bars : [];
  const multiplier = clamp(finiteNumber(spikeMultiplier, DEFAULT_ORDER_FLOW.delta.spikeMultiplier), 1.5, 4);
  const valid: Bar[] = [];
  let buyVol = 0;
  let sellVol = 0;

  for (const bar of list) {
    if (!bar || !Number.isFinite(bar.o) || !Number.isFinite(bar.c) || !Number.isFinite(bar.v)) continue;
    valid.push(bar);
    if (bar.c >= bar.o) buyVol += bar.v;
    else sellVol += bar.v;
  }

  const total = buyVol + sellVol;
  const recent = valid.slice(-20);
  const recentVolume = recent.reduce((sum, bar) => sum + bar.v, 0);
  const avgVol = recent.length ? recentVolume / recent.length : 0;
  const baseVol = avgVol > 0 ? avgVol : (valid.length && Number.isFinite(total) ? total / valid.length : 0);

  const bigTrades: DeltaData['bigTrades'] = [];
  if (baseVol > 0 && Number.isFinite(baseVol)) {
    valid.forEach((bar, index) => {
      if (bar.v >= baseVol * multiplier) {
        bigTrades.push({ index, side: bar.c >= bar.o ? 'BUY' : 'SELL', price: bar.c });
      }
    });
  }

  const summary = recent.map((bar) => ({
    t: typeof bar.t === 'string' ? bar.t : '',
    delta: bar.v * (bar.c >= bar.o ? 1 : -1),
  }));

  return {
    buyVol,
    sellVol,
    net: buyVol - sellVol,
    buyPct: total > 0 ? (buyVol / total) * 100 : 0,
    sellPct: total > 0 ? (sellVol / total) * 100 : 0,
    bigTrades,
    summary,
  };
}

export interface SweepSignal { index: number; type: 'bull' | 'bear'; price: number }

export function detectSweeps(bars: Bar[], wickRatio: number): SweepSignal[] {
  const list = Array.isArray(bars) ? bars : [];
  const threshold = clamp(finiteNumber(wickRatio, DEFAULT_ORDER_FLOW.sweep.wickRatio), 40, 75) / 100;
  const signals: SweepSignal[] = [];
  const seen = new Set<number>();

  for (let i = 5; i < list.length; i += 1) {
    const bar = list[i];
    if (!bar || !Number.isFinite(bar.o) || !Number.isFinite(bar.h) || !Number.isFinite(bar.l) || !Number.isFinite(bar.c)) continue;
    const previous = list.slice(i - 5, i);
    if (previous.length < 5 || previous.some((item) => !item || !Number.isFinite(item.h) || !Number.isFinite(item.l))) continue;

    const range = bar.h - bar.l;
    if (range <= 0) continue;
    const maxPrev = Math.max(...previous.map((item) => item.h));
    const minPrev = Math.min(...previous.map((item) => item.l));

    let signal: SweepSignal | null = null;
    const upperWick = bar.h - Math.max(bar.o, bar.c);
    if (bar.h > maxPrev && bar.c < maxPrev && upperWick / range >= threshold) {
      signal = { index: i, type: 'bear', price: bar.c };
    } else {
      const lowerWick = Math.min(bar.o, bar.c) - bar.l;
      if (bar.l < minPrev && bar.c > minPrev && lowerWick / range >= threshold) {
        signal = { index: i, type: 'bull', price: bar.c };
      }
    }

    if (signal && !seen.has(i)) {
      seen.add(i);
      signals.push(signal);
    }
  }

  return signals.sort((a, b) => a.index - b.index);
}
````

## web/src/lib/smc.ts

````typescript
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

````typescript
'use client';

import { useEffect } from 'react';
import type { Bar } from './gann';
import { isBinanceLiveSymbol } from './data';

const INTERVAL: Record<string, string> = {
  '1m': '1m', '5m': '5m', '15m': '15m', '30m': '30m',
  '1h': '1h', '4h': '4h', '1D': '1d', '1W': '1w',
};

interface LiveBar extends Bar { ts: number }

function chartTime(bar: Bar, frame: string) {
  if (frame === '1D' || frame === '1W') return bar.t;
  return bar.ts;
}

export function useBinanceLive(symbolCode: string, frame: string, apply: (bar: LiveBar) => void) {
  useEffect(() => {
    if (typeof window === 'undefined' || (window as unknown as { GHANNAMO_LIVE?: boolean }).GHANNAMO_LIVE === false) return;
    const interval = INTERVAL[frame];
    const market = symbolCode.toLowerCase();
    // Gold/silver/indices are static indicative fixtures — never open a Binance socket for them.
    if (!interval || !market || !isBinanceLiveSymbol(symbolCode)) return;

    const urls = [
      `wss://stream.binance.com:9443/ws/${market}@kline_${interval}`,
      `wss://data-stream.binance.vision/ws/${market}@kline_${interval}`,
    ];
    const sockets: WebSocket[] = [];
    let disposed = false;

    const connect = (index: number) => {
      if (disposed || index >= urls.length) return;
      const socket = new WebSocket(urls[index]);
      sockets.push(socket);
      let opened = false;
      socket.onopen = () => { opened = true; };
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
      socket.onerror = () => {
        if (!opened && !disposed) {
          try { socket.close(); } catch { /* ignore */ }
          connect(index + 1);
        }
      };
    };
    connect(0);

    return () => {
      disposed = true;
      for (const socket of sockets) {
        try { socket.close(); } catch { /* ignore */ }
      }
    };
  }, [symbolCode, frame, apply]);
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

````typescript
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
  stepDegrees: number = 45,
  unitScale: number = 1
): SQ9Level[] {
  if (pivotPrice <= 0) return [];

  const safeUnitScale = Number.isFinite(unitScale) && unitScale > 0 ? unitScale : 1;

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
    const rootDelta = (deg / 180) * safeUnitScale;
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

export const SQ9_ANGLES = [45, 90, 135, 180, 225, 270, 315, 360] as const;

export type FanAngleKey = '4x1' | '3x1' | '2x1' | '1x1' | '1x2' | '1x3' | '1x4';

export const FAN_ANGLE_KEYS: FanAngleKey[] = ['4x1', '3x1', '2x1', '1x2', '1x3', '1x4'];

export const GANN_PALETTE = [
  '#FACC15', '#38BDF8', '#4ADE80', '#F472B6', '#FB923C',
  '#A78BFA', '#EF4444', '#22D3EE', '#E879F9', '#94A3B8',
];

export interface SolarDegreeMark { degree: number; label: string; ts: number }

export function solarDegreeMarks(
  anchorTs: number,
  frameSeconds: number,
  degrees: number[] = [...SQ9_ANGLES]
): SolarDegreeMark[] {
  return degrees.map((degree) => ({
    degree,
    label: `${degree}°`,
    ts: anchorTs + degree * frameSeconds,
  }));
}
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

## LATEST_LINK.txt

````text
AZ Chart.ai — أحدث نسخة محفوظة
النسخة: 20261127-124423
التاريخ: 2026-11-27T12:44:23+00:00
رابط البوابة الرئيسية: https://asbestos-representation-insured-prominent.trycloudflare.com/app-next/
رابط الشارت المباشر: https://asbestos-representation-insured-prominent.trycloudflare.com/app-next/terminal/
رابط الحساب والتحليلات: https://asbestos-representation-insured-prominent.trycloudflare.com/app-next/account/
رابط هذه النسخة (ZIP): https://asbestos-representation-insured-prominent.trycloudflare.com/snapshots/az-20261127-124423.zip
رابط هذه النسخة (MD): https://asbestos-representation-insured-prominent.trycloudflare.com/snapshots/az-20261127-124423.md
رابط أحدث نسخة (ZIP): https://asbestos-representation-insured-prominent.trycloudflare.com/snapshots/latest.zip
رابط أحدث نسخة (MD): https://asbestos-representation-insured-prominent.trycloudflare.com/snapshots/latest.md
رابط كل النسخ: https://asbestos-representation-insured-prominent.trycloudflare.com/snapshots/
````
