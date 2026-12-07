'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent as ReactPointerEvent, ReactNode, TouchEvent as ReactTouchEvent } from 'react';
import AuthModal from '@/components/AuthModal';
import MotionBackdrop from '@/components/MotionBackdrop';
import QuantumEmblem from '@/components/QuantumEmblem';
import HeroMotionLayer from '@/components/HeroMotionLayer';
import FingerprintLogo from '@/components/FingerprintLogo';
import RevenueSections from '@/components/RevenueSections';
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
    'hero.title': 'أول منصة عربية تجمع قوانين جميع مدارس التحليل والكمّ والهارمونيك والفلك',
    'hero.titleGold': 'بالذكاء الاصطناعي',
    'hero.subtitle': 'حيث يلتقي الزمن بالسعر في بُعد جديد من الدقة — منظومة متكاملة تدمج التحليل التاريخي واستشراف المستقبل في شاشة واحدة ذكية.',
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
    'schools.title': 'سبع مدارس مستقلة + تقارب شامل',
    'schools.subtitle': 'كل مدرسة تعمل بمعزل تام أو مدمجة مع بقية المدارس على كل أصل وإطار زمني.',
    'school.gann.tag': '01 / الزمن والسعر',
    'school.gann.title': 'غان والفلك',
    'school.gann.items': 'GPL · SQ9 · Gann Fan · دورات الزمن والسعر',
    'school.gann.desc': 'زوايا كوكبية ومربعات سعرية تحدد مفاصل الزمن قبل تحرك السعر.',
    'school.smc.tag': '02 / المال الذكي',
    'school.smc.title': 'المال الذكي ICT / SMC',
    'school.smc.items': 'BOS · CHoCH · Order Blocks · FVG · EQH/EQL · SMT · AMD · Unicorn',
    'school.smc.desc': 'يقرأ بنية السوق من الكسر والتحول إلى مناطق الطلب والعرض والتلاعب.',
    'school.elliott.tag': '03 / بنية الموجات',
    'school.elliott.title': 'موجات إليوت',
    'school.elliott.items': '1-2-3-4-5 · A-B-C · أهداف فيبوناتشي',
    'school.elliott.desc': 'يوسم موجات الدافع والتصحيح تلقائياً ويرسم المسار الاحتمالي القادم.',
    'school.harmonic.tag': '04 / الهندسة التوافقية',
    'school.harmonic.title': 'الأنماط التوافقية',
    'school.harmonic.items': 'Gartley · Butterfly · Bat · Crab · Cypher + PRZ',
    'school.harmonic.desc': 'يكتشف النسب الذهبية الخمسة ويحدد مناطق الانعكاس المحتملة بدقة.',
    'school.priceAction.tag': '05 / السعر والتحليل الكلاسيكي',
    'school.priceAction.title': 'السعر والأنماط الكلاسيكية',
    'school.priceAction.items': 'دعم/مقاومة · خطوط الاتجاه · قمتان وقاعان · شموع الانعكاس',
    'school.priceAction.desc': 'أدوات تحليل السعر الكلاسيكية لقراءة المناطق والانعكاسات دون تعقيد.',
    'school.quant.tag': '06 / الكمّ والخوارزميات',
    'school.quant.title': 'الكمّ والخوارزميات',
    'school.quant.items': 'Trend Clouds · Momentum · Volatility Bands · Trailing Stop',
    'school.quant.desc': 'قواعد كمّية صارمة للاتجاه والزخم والتذبذب مع إيقاف متحرك آلي.',
    'school.volume.tag': '07 / الحجم وتدفق الأوامر',
    'school.volume.title': 'الحجم وتدفق الأوامر',
    'school.volume.items': 'VPVR · POC · High-Volume Nodes · Net Delta',
    'school.volume.desc': 'يقرأ ملف الحجم ونقطة التحكم والعقد عالية الحجم لتأكيد السعر.',
    'school.omni.tag': '08 / التقارب الشامل',
    'school.omni.title': 'AI Fusion · كل المدارس السبع',
    'school.omni.items': '15m · 1H · 4H · 1D · 1W · تقارب 70–99%',
    'school.omni.desc': 'يدمج المدارس السبع عبر كل الأطر لإنتاج 12–15+ إعداداً عالي التقارب.',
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
    'install.title': 'امتلك المنصة أينما كنت',
    'install.desc': 'ثبّت AZ Chart.ai على هاتفك أو حاسوبك وافتح الشارت بضغطة واحدة.',
    'install.hint': 'للتثبيت يدوياً: افتح قائمة المتصفح ثم اختر «إضافة إلى الشاشة الرئيسية» أو «تثبيت التطبيق».',
    'install.ready': 'التطبيق جاهز للتثبيت على هذا الجهاز',
    'install.action': '📲 تثبيت التطبيق',
    'how.title': 'ثلاث خطوات من الفكرة إلى القرار',
    'how.subtitle': 'من اختيار المدرسة إلى خطة مكتملة.. مسار واحد واضح يوصلك للقرار بثقة.',
    'how.1.title': 'اختر مدرستك.. أو فعّل الدمج الذكي',
    'how.1.desc': 'سبع مدارس مستقلة أو تقارب شامل؛ كل اختيار يعزل بقية الطبقات فوراً.',
    'how.2.title': 'امسح التاريخ.. واحصل على أرقام حقيقية',
    'how.2.desc': 'فحص كل الشمعات يظهر عدد الإعدادات ونسبة الفوز وعامل الربح قبل أي توقع.',
    'how.3.title': 'استلم الخطة.. وانطلق بثقة',
    'how.3.desc': 'Entry وSL وTP1–TP3 مرسومة على الشارت، بضغطة واحدة للقفز للإعداد كامل.',
    'faq.title': 'أسئلة شائعة',
    'faq.subtitle': 'إجابات مختصرة عن أكثر ما يسأل عنه المستخدمون.',
    'faq.1.q': 'هل المدارس تعمل معاً أم بشكل منفصل؟',
    'faq.1.a': 'لك أن تختار مدرسة واحدة لرؤية نظيفة تماماً، أو تفعيل AI Fusion لدمج المدارس السبع عبر خمس أطر زمنية.',
    'faq.2.q': 'هل النتائج حقيقية أم تجريبية؟',
    'faq.2.a': 'الأرقام مبنية على البيانات التاريخية المحمّلة محلياً؛ هي أداة بحث وتعليم وليست نصيحة استثمارية.',
    'faq.3.q': 'هل تعمل على الجوال؟',
    'faq.3.a': 'نعم؛ واجهة اللمس مع قرص دوّار للرمز والإطار، وعدّاد إغلاق الشمعة، وقائمة مراقبة قابلة للسحب.',
    'faq.4.q': 'كيف أبدأ؟',
    'faq.4.a': 'اضغط «افتح الشارت الحي الآن» أو جرّب الحساب التجريبي؛ لا تحتاج إلى أي تحميل.',
    'faq.5.q': 'هل المنصة متوافقة مع الضوابط الشرعية؟',
    'faq.5.a': 'نعم؛ المنصة أداة تحليل لأسواق Spot والأسهم والسلع، ولا تتعامل مع الرافعة الربوية أو العقود المحرمة. لا تفتح المنصة صفقة، والقرار والمسؤولية على المستخدم.',
    'faq.6.q': 'هل بياناتي محفوظة على جهازي؟',
    'faq.6.a': 'نعم؛ إعداداتك وتفضيلاتك تُحفظ محلياً في متصفحك. لا نطلب بيانات حساسة أو مفاتيح خاصة، ويمكنك مسحها من إعدادات المتصفح في أي وقت.',
    'faq.7.q': 'كيف أبدأ بالنسخة المجانية؟',
    'faq.7.a': 'اضغط «حساب تجريبي» لتفعيل VIP DEMO فوراً، أو افتح الشارت الحي مباشرة. لا تحتاج بطاقة ائتمان للبدء.',
    'faq.8.q': 'هل أستطيع تصدير الشارت؟',
    'faq.8.a': 'نعم؛ من أدوات Copilot اختر «استوديو المظهر» ثم «تصدير لقطة HD» لتنزيل صورة عالية الجودة تحمل علامة AZ Chart.ai.',
    'faq.9.q': 'هل توجد تنبيهات؟',
    'faq.9.a': 'نعم؛ تنبيهات GPL والاقتران الذكي متاحة من قائمة التنبيهات أعلى الشارت، ويمكن تشغيلها أو إيقافها من إعدادات الحساب.',
    'footer.disclaimer': 'إخلاء مسؤولية مالية: AZ Chart.ai أداة تحليل تقني وتعليمية؛ لا تقدّم نصيحة مالية أو توصية تداول. الأداء السابق لا يضمن نتائج مستقبلية، والقرار ومسؤوليته تقع على المستخدم وحده.',
    'cta.sticky': 'افتح الشارت الحي الآن',
    'rev.affiliate.title': 'تداول مع شركائنا',
    'rev.affiliate.subtitle': 'روابط إحالة رسمية للبورصات؛ تسجّل من خلالها دون أي تكلفة إضافية عليك.',
    'rev.vip.title': 'مجتمع AZ VIP المقفول',
    'rev.vip.subtitle': 'جروب خاص بتنبيهات GPL وتقارب المدارس السبع وتحليلات يومية.',
    'rev.vip.cta': 'افتح بوابة VIP',
    'rev.crypto.title': 'ادفع بالكريبتو أيضاً',
    'rev.crypto.subtitle': 'ادفع بالبطاقة أو USDT / BTC / ETH عبر بوابات دفع آمنة.',
    'rev.crypto.cta': 'صفحة الدفع',
    'rev.disclosure': 'إفصاح: قد نحصل على عمولة من الروابط التالية دون تكلفة إضافية عليك.',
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
    'hero.title': 'The first Arabic platform uniting every school of analysis, quant, harmonics and astrology',
    'hero.titleGold': 'powered by AI',
    'hero.subtitle': 'Where time meets price in a new dimension of precision — one intelligent screen that blends verified history with forward projection.',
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
    'schools.title': 'Seven independent schools + one omni fusion',
    'schools.subtitle': 'Inspect any school in full isolation, or fuse all seven across every asset and timeframe.',
    'school.gann.tag': '01 / Time & price',
    'school.gann.title': 'Gann & Astro',
    'school.gann.items': 'GPL · SQ9 · Gann Fan · time/price cycles',
    'school.gann.desc': 'Planetary angles and squared price circles reveal time pivots before price moves.',
    'school.smc.tag': '02 / Smart money',
    'school.smc.title': 'Smart Money Concepts',
    'school.smc.items': 'BOS · CHoCH · Order Blocks · FVG · EQH/EQL · SMT · AMD · Unicorn',
    'school.smc.desc': 'Reads market structure from breaks and shifts into supply, demand and manipulation zones.',
    'school.elliott.tag': '03 / Wave structure',
    'school.elliott.title': 'Elliott Waves',
    'school.elliott.items': '1-2-3-4-5 · A-B-C · Fibonacci targets',
    'school.elliott.desc': 'Auto-labels impulse and corrective waves and projects the probable next path.',
    'school.harmonic.tag': '04 / Harmonic geometry',
    'school.harmonic.title': 'Harmonic Patterns',
    'school.harmonic.items': 'Gartley · Butterfly · Bat · Crab · Cypher + PRZ',
    'school.harmonic.desc': 'Detects the five golden-ratio structures with precise potential reversal zones.',
    'school.priceAction.tag': '05 / Classical price action',
    'school.priceAction.title': 'Classical & Price Action',
    'school.priceAction.items': 'Support/resistance · trendlines · double tops/bottoms · reversal candles',
    'school.priceAction.desc': 'Classical price-action tools for clean zones and reversal triggers.',
    'school.quant.tag': '06 / Quantitative & algo',
    'school.quant.title': 'Quantitative & Algorithmic',
    'school.quant.items': 'Trend Clouds · Momentum · Volatility Bands · Trailing Stop',
    'school.quant.desc': 'Strict rule-based trend, momentum and volatility filters with automated trailing stops.',
    'school.volume.tag': '07 / Volume & order flow',
    'school.volume.title': 'Volume & Order Flow',
    'school.volume.items': 'VPVR · POC · High-Volume Nodes · Net Delta',
    'school.volume.desc': 'Volume profile, point of control and high-volume nodes confirm price acceptance.',
    'school.omni.tag': '08 / Total confluence',
    'school.omni.title': 'AI Fusion · All 7 Schools',
    'school.omni.items': '15m · 1H · 4H · 1D · 1W · 70–99% confluence',
    'school.omni.desc': 'Fuses all seven schools across five timeframes into 12–15+ high-confluence setups.',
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
    'install.title': 'Own the platform wherever you are',
    'install.desc': 'Install AZ Chart.ai on your phone or desktop and open the chart in one tap.',
    'install.hint': 'To install manually: open your browser menu and choose “Add to Home Screen” or “Install App”.',
    'install.ready': 'This device can install the app',
    'install.action': '📲 Install App',
    'how.title': 'Three steps from idea to decision',
    'how.subtitle': 'From choosing a school to a complete plan — one clear path to confident decisions.',
    'how.1.title': 'Pick your school.. or enable smart fusion',
    'how.1.desc': 'Seven isolated schools or total confluence; every choice hides foreign overlays instantly.',
    'how.2.title': 'Scan history.. get real numbers',
    'how.2.desc': 'The engine walks every candle and surfaces setup count, win rate and profit factor before projecting.',
    'how.3.title': 'Receive the plan.. move with confidence',
    'how.3.desc': 'Entry, SL and TP1–TP3 sit on the chart, with one tap to jump into the full setup.',
    'faq.title': 'Frequently asked questions',
    'faq.subtitle': 'Short answers to what people ask most.',
    'faq.1.q': 'Do the schools run together or separately?',
    'faq.1.a': 'Choose one school for a perfectly clean chart, or enable AI Fusion to blend all seven across five timeframes.',
    'faq.2.q': 'Are the results live or simulated?',
    'faq.2.a': 'Statistics come from locally loaded historical fixtures. This is a research and education tool, not investment advice.',
    'faq.3.q': 'Does it work on mobile?',
    'faq.3.a': 'Yes — touch controls, a rotary symbol/timeframe dial, a live close countdown and a draggable watchlist.',
    'faq.4.q': 'How do I start?',
    'faq.4.a': 'Tap “Open Live Chart” or try the demo; nothing needs to be downloaded.',
    'faq.5.q': 'Is the platform Sharia-compliant?',
    'faq.5.a': 'It is an analysis tool for Spot, stocks and commodities — no leverage or prohibited contracts. The platform never opens a trade; the decision remains with you.',
    'faq.6.q': 'Is my data stored on my device?',
    'faq.6.a': 'Yes. Preferences and settings are stored locally in your browser. We never ask for sensitive data or private keys, and you can clear them from browser settings anytime.',
    'faq.7.q': 'How do I start for free?',
    'faq.7.a': 'Tap “Demo Account” to activate VIP DEMO instantly, or open the live chart directly. No credit card is needed to start.',
    'faq.8.q': 'Can I export the chart?',
    'faq.8.a': 'Yes. Open Copilot → Visual Studio → Export HD Snapshot to download a high-res image watermarked with AZ Chart.ai.',
    'faq.9.q': 'Are there alerts?',
    'faq.9.a': 'Yes. GPL and AI confluence alerts are available from the top bar and can be toggled in account settings.',
    'footer.disclaimer': 'Financial disclaimer: AZ Chart.ai is a technical-analysis and education tool. It does not provide financial advice or trading recommendations. Past performance does not guarantee future results; the user bears full responsibility for every decision.',
    'cta.sticky': 'Open Live Chart Now',
    'rev.affiliate.title': 'Trade with our partners',
    'rev.affiliate.subtitle': 'Official referral links to exchanges — register at no extra cost to you.',
    'rev.vip.title': 'Private AZ VIP community',
    'rev.vip.subtitle': 'A locked group for GPL alerts, seven-school confluence and daily briefings.',
    'rev.vip.cta': 'Open VIP gateway',
    'rev.crypto.title': 'Pay with crypto too',
    'rev.crypto.subtitle': 'Card or USDT / BTC / ETH through secure payment gateways.',
    'rev.crypto.cta': 'Checkout',
    'rev.disclosure': 'Disclosure: we may earn a commission from the links below at no extra cost to you.',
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
  { id: 'smc', icon: '⌁' },
  { id: 'elliott', icon: '≈' },
  { id: 'harmonic', icon: '◇' },
  { id: 'priceAction', icon: '⌇' },
  { id: 'quant', icon: '∑' },
  { id: 'volume', icon: '▥' },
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
  const candles = values.map((c, i) => {
    const o = i === 0 ? c : values[i - 1];
    return { o, c, h: Math.max(o, c) * 1.0015, l: Math.min(o, c) * 0.9985 };
  });
  const min = Math.min(...candles.map((k) => k.l));
  const max = Math.max(...candles.map((k) => k.h));
  const span = max - min || 1;
  const y = (v: number) => 29 - ((v - min) / span) * 26;
  const slot = 100 / candles.length;
  return (
    <svg
      className="pulse-spark"
      viewBox="0 0 100 32"
      preserveAspectRatio="none"
      aria-hidden="true"
      style={{ filter: `drop-shadow(0 0 5px ${positive ? 'rgba(52,211,153,.45)' : 'rgba(251,146,60,.45)'})` }}
    >
      {candles.map((k, i) => {
        const up = k.c >= k.o;
        const color = up ? '#34D399' : '#FB923C';
        const cx = i * slot + slot / 2;
        const bodyY = Math.min(y(k.o), y(k.c));
        const bodyH = Math.max(1, Math.abs(y(k.o) - y(k.c)));
        return (
          <g key={i} stroke={color}>
            <line x1={cx} x2={cx} y1={y(k.h)} y2={y(k.l)} strokeWidth="0.7" vectorEffect="non-scaling-stroke" />
            <rect x={i * slot + slot * 0.22} y={bodyY} width={slot * 0.56} height={bodyH} fill={color} stroke="none" />
          </g>
        );
      })}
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
      <span className="pulse-liquid" aria-hidden="true" />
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

const SCHOOL_BG: Record<string, ReactNode> = {
  gann: (<><circle cx="120" cy="120" r="38" /><circle cx="120" cy="120" r="66" /><circle cx="120" cy="120" r="94" /><path d="M20 220 L220 20 M20 120 H220 M120 20 V220" /></>),
  smc: (<><rect x="30" y="150" width="180" height="18" /><rect x="30" y="110" width="130" height="14" /><rect x="80" y="66" width="130" height="14" /><path d="M30 159 H210 M80 117 H160" /></>),
  elliott: (<><path d="M10 180 L60 90 L95 140 L140 50 L175 105 L230 30" /></>),
  harmonics: (<><path d="M20 190 L90 60 L130 150 L210 40 M90 60 L160 190 M40 90 L200 160" /></>),
  priceAction: (<><path d="M40 170 V90 M70 150 V70 M100 180 V100 M130 140 V60 M160 170 V85 M190 150 V75" /><path d="M20 120 H220" /></>),
  quant: (<><path d="M30 30 V210 M80 30 V210 M130 30 V210 M180 30 V210 M30 80 H210 M30 130 H210 M30 180 H210" /><circle cx="80" cy="80" r="4" fill="currentColor" stroke="none" /><circle cx="180" cy="180" r="4" fill="currentColor" stroke="none" /></>),
  volume: (<><path d="M40 210 V120 M80 210 V60 M120 210 V140 M160 210 V40 M200 210 V100" /></>),
  omni: (<><circle cx="120" cy="120" r="30" /><circle cx="120" cy="120" r="58" /><circle cx="120" cy="120" r="86" /><path d="M120 20 L140 120 L120 220 L100 120 Z" /></>),
};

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
      <svg className="school-card-bg" viewBox="0 0 240 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4">
        {SCHOOL_BG[school.id]}
      </svg>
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

function FeatureCard({ id, index, t }: { id: string; index: number; t: Translate }) {
  const tilt = useTilt(8);
  return (
    <div
      className="tool-float"
      style={{ '--float-i': index, '--reveal-i': index } as CSSProperties}
      data-tool-float={id}
      data-reveal="true"
    >
      <article
        className="obsidian-feature glass-3d tilt-card"
        data-tool-card={id}
        style={tilt.style}
        onPointerMove={tilt.onPointerMove}
        onPointerLeave={tilt.onPointerLeave}
        onTouchMove={tilt.onTouchMove}
        onTouchEnd={tilt.onTouchEnd}
      >
        <span className="obsidian-feature-icon gold-3d" aria-hidden="true">✦</span>
        <h3>{t(`feature.${id}.title`)}</h3>
        <p>{t(`feature.${id}.desc`)}</p>
        <span className="tool-card-rim" aria-hidden="true" />
      </article>
    </div>
  );
}

export default function Page() {
  const [lang, setLang] = useState<Lang>('ar');
  const [meta, setMeta] = useState<MetaMap>({});
  const [daily, setDaily] = useState<DailyMap>({});
  const [market, setMarket] = useState<MarketContextResult | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>('signin');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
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

  /** Smooth scroll reveal for headings, cards and CTAs; reduced-motion users see everything immediately. */
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      nodes.forEach((node) => node.classList.add('is-revealed'));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-revealed');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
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
      : trend?.direction === 'down' ? 'pulse.trendDown'
      : change > 0.05 ? 'pulse.trendUp' : change < -0.05 ? 'pulse.trendDown' : 'pulse.trendFlat';
    const momentumBoost = trend ? Math.min(28, Math.abs(Number(trend.momentum) || 0) * 4000) : 0;
    const score = Math.max(52, Math.min(97, Math.round(52 + Math.abs(change) * 6 + momentumBoost)));
    return {
      key,
      code,
      frame: PULSE_FRAMES[key] ?? '1h',
      source: hasData ? 'DATA' : 'DEMO',
      priceText: price.toFixed(2),
      change,
      closes,
      score,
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
      <MotionBackdrop />
      <header className="obsidian-nav">
        <div className="obsidian-nav-inner">
          <a className="obsidian-brand" href="#top" aria-label={t('brand.name')}>
            <FingerprintLogo size={44} />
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
          <div className="obsidian-actions-pill glass-3d" data-header-pill="true">
            <button type="button" className="obsidian-install" onClick={handleInstall}>{t('nav.install')}</button>
            <span className="obsidian-pill-divider" aria-hidden="true" />
            <button type="button" className="obsidian-lang" aria-label={t('nav.language')} onClick={() => setLang((value) => value === 'ar' ? 'en' : 'ar')}>
              {lang === 'ar' ? 'EN' : 'AR'}
            </button>
            <span className="obsidian-pill-divider" aria-hidden="true" />
            {user ? (
              <>
                <a href="/app-next/account/" data-account-link="true" className="obsidian-pill-account" aria-label={lang === 'ar' ? 'فتح مركز الحساب' : 'Open Account Hub'}>
                  <span className="obsidian-badge gold-3d" translate="no">{badge}</span>
                  <span className="obsidian-user">{displayName}</span>
                </a>
                <button type="button" className="obsidian-pill-signout" onClick={handleSignOut}>{t('nav.signOut')}</button>
              </>
            ) : (
              <>
                <button type="button" className="obsidian-pill-account" onClick={() => openAuth('signin')}>
                  <span className="obsidian-badge gold-3d" translate="no">VIP DEMO</span>
                  <span>{t('nav.signIn')}</span>
                </button>
                <button type="button" className="obsidian-pill-demo" onClick={handleDemo}>
                  {lang === 'ar' ? 'حساب تجريبي' : 'Demo'}
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        <section className="obsidian-hero" id="top">
          <HeroMotionLayer />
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
              <span><b>7</b> {t('hero.stat1')}</span>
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
            <QuantumEmblem />
            <FingerprintLogo hero />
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
          <div className="obsidian-section-head" data-reveal="true">
            <span className="obsidian-kicker"><i className="pulse-dot" />{t('pulse.live')}</span>
            <h2>{t('pulse.title')}</h2>
            <p>{t('pulse.subtitle')}</p>
          </div>
          <div className="pulse-shell glass-3d" data-pulse-panel="true">
            <div className="pulse-shell-head">
              <span>{lang === 'ar' ? 'نبض السيولة اللحظي • LIVE' : 'Liquidity Pulse • LIVE'}</span>
              <span className="pulse-shell-live" translate="no"><i /> LIVE</span>
            </div>
            {([
              { g: '₿', s: 44, x: '3%', y: '12%', d: '0s' },
              { g: 'Ξ', s: 34, x: '88%', y: '18%', d: '-2s' },
              { g: '◎', s: 28, x: '52%', y: '8%', d: '-4s' },
              { g: '◆', s: 24, x: '70%', y: '62%', d: '-1s' },
              { g: 'Au', s: 30, x: '10%', y: '68%', d: '-3s' },
            ] as const).map((coin) => (
              <span
                key={coin.g}
                className="pulse-coin"
                aria-hidden="true"
                translate="no"
                style={{
                  width: coin.s, height: coin.s, left: coin.x, top: coin.y,
                  fontSize: Math.max(10, coin.s / 2.4), animationDelay: coin.d,
                }}
              >
                {coin.g}
              </span>
            ))}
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
          </div>
        </section>

        <section className="eye-band-section" aria-label={lang === 'ar' ? 'عين التحليل' : 'Analysis Eye'}>
          <img className="eye-band-img" src={`${BASE}/brand/inspiration/insp-02.jpg`} alt="" aria-hidden="true" loading="lazy" />
          <div className="eye-band-copy">
            <span className="obsidian-kicker"><i className="pulse-dot" />{lang === 'ar' ? 'عين التحليل' : 'Analysis Eye'}</span>
            <p className="mt-1 text-[11px] text-slate-400">{lang === 'ar' ? 'رؤية واحدة شاملة للسوق — سعر وزمن ومخاطر في لقطة واحدة.' : 'One complete market view — price, time and risk in a single frame.'}</p>
          </div>
        </section>

        <section className="obsidian-section obsidian-schools">
          <div className="obsidian-section-head" data-reveal="true">
            <span className="obsidian-kicker">07</span>
            <h2>{t('schools.title')}</h2>
            <p>{t('schools.subtitle')}</p>
          </div>
          <div className="school-grid">
            {SCHOOLS.map((school) => <SchoolCard school={school} t={t} key={school.id} />)}
          </div>
        </section>

        <section className="obsidian-section" id="how-it-works">
          <div className="obsidian-section-head" data-reveal="true">
            <span className="obsidian-kicker">✧</span>
            <h2>{t('how.title')}</h2>
            <p>{t('how.subtitle')}</p>
          </div>
          <div className="how-grid">
            {[1, 2, 3].map((step) => (
              <article className="how-step glass-3d tilt-card" data-how-step={step} key={step} data-reveal="true" style={{ '--reveal-i': step - 1 } as CSSProperties}>
                <span className="how-step-number gold-3d" translate="no">0{step}</span>
                <h3>{t(`how.${step}.title`)}</h3>
                <p>{t(`how.${step}.desc`)}</p>
                <span className="how-step-line" aria-hidden="true" />
              </article>
            ))}
          </div>
        </section>

        <section className="obsidian-section" id="faq">
          <div className="obsidian-section-head" data-reveal="true">
            <span className="obsidian-kicker">?</span>
            <h2>{t('faq.title')}</h2>
            <p>{t('faq.subtitle')}</p>
          </div>
          <div className="faq-list" data-faq-list="true">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((item) => {
              const open = openFaq === item;
              return (
                <div className={`faq-item glass-3d ${open ? 'faq-open' : ''}`} key={item} data-faq-item={item}>
                  <button
                    type="button"
                    className="faq-question"
                    aria-expanded={open}
                    onClick={() => setOpenFaq(open ? null : item)}
                  >
                    <span>{t(`faq.${item}.q`)}</span>
                    <i aria-hidden="true">{open ? '−' : '+'}</i>
                  </button>
                  <div className="faq-answer" hidden={!open}>
                    <p>{t(`faq.${item}.a`)}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="obsidian-section" id="features">
          <div className="obsidian-section-head" data-reveal="true">
            <span className="obsidian-kicker">✦</span>
            <h2>{t('features.title')}</h2>
            <p>{t('features.subtitle')}</p>
          </div>
          <div className="obsidian-feature-grid">
            {FEATURES.map((id, index) => (
              <FeatureCard id={id} index={index} t={t} key={id} />
            ))}
          </div>

          <div className="obsidian-install glass-3d" id="install-hint" data-reveal="true">
            <div>
              <span className="obsidian-kicker"><i className="pulse-dot" />{installable ? t('install.ready') : t('pulse.live')}</span>
              <h2>{t('install.title')}</h2>
              <p>{t('install.desc')}</p>
              <p className="obsidian-install-hint">{t('install.hint')}</p>
            </div>
            <button type="button" className="obsidian-cta gold-3d" onClick={handleInstall}>{t('install.action')}</button>
          </div>
        </section>

        <RevenueSections t={t} />
      </main>

      <footer className="obsidian-footer">
        <div className="obsidian-footer-brand">
          <FingerprintLogo size={44} />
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
          <a href="/app-next/privacy/">Privacy</a>
          <a href="/app-next/terms/">Terms</a>
          <a href="/app-next/ads/">Ads</a>
        </nav>
        <span className="obsidian-copyright">© {new Date().getFullYear()} {t('brand.name')} · {t('footer.rights')}</span>
        <p className="obsidian-disclaimer" data-financial-disclaimer="true">{t('footer.disclaimer')}</p>
      </footer>

      <a className="mobile-sticky-cta gold-3d" href={TERMINAL} data-sticky-cta="true" translate="no">
        {t('cta.sticky')} <span aria-hidden="true">↗</span>
      </a>

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} mode={authMode} onAuth={() => setAuthOpen(false)} t={t} />
    </div>
  );
}
