'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import {
  disciplineScore,
  exportWorkspace,
  getTrades,
  journalStats,
  saveTrades,
  type TradeRecord,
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
    'stats.journal': 'سجل الصفقات',
    'stats.journalHint': 'صفقة مسجلة يدويًا',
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
    'stats.journal': 'Trade Journal',
    'stats.journalHint': 'manually logged trades',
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
  const [session, setSession] = useState<'asia' | 'london' | 'newyork'>('asia');
  const score = disciplineScore(analytics);
  const favorite = topSchool(analytics);
  const favoriteCount = favorite ? (analytics.schools[favorite] || 0) : 0;
  useEffect(() => {
    setSession(marketSession(analytics.timezone));
  }, [analytics.timezone]);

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
    return date.toISOString().slice(0, 10);
  }, [user, lang]);
  const winRate = analytics.replay.sessions > 0
    ? Math.round((analytics.replay.wins / analytics.replay.sessions) * 100)
    : 0;
  const journal = journalStats(analytics.journal);
  const [demoMessage, setDemoMessage] = useState('');

  const runDemoExecution = useCallback(async () => {
    if (user?.role !== 'VIP DEMO') return;
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_PATH || '/app-next'}/data/meta.json`, { cache: 'no-store' });
      const meta = response.ok ? await response.json() : null;
      const last = Number(meta?.btc?.last) || 61093.81;
      const trade: TradeRecord = {
        id: `${Date.now()}`,
        symbol: 'BTC',
        direction: 'short',
        entry: last,
        sl: last * 1.028,
        tp: last * 0.973,
        result: 'open',
        notes: 'تنفيذ تجريبي من الحساب · محاكاة فقط · لا أوامر بروكر',
        date: new Date().toISOString(),
      };
      saveTrades([trade, ...getTrades()]);
      setDemoMessage('تم تسجيل صفقة محاكاة في سجل الصفقات. مفيش أمر اتبعت لأي بروكر.');
    } catch {
      setDemoMessage('تعذّر تحميل السعر التجريبي. جرّب تاني.');
    }
  }, [user?.role]);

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
            <article className="account-stat four-d-card" data-account-journal={journal.total}>
              <span className="block text-[10px] text-slate-400">{t('stats.journal')}</span>
              <strong className="mt-2 block text-2xl font-black" translate="no">{journal.total}</strong>
              <small className="mt-1 block text-[10px] text-slate-500">
                <span translate="no">{journal.winRate}%</span> · {t('stats.journalHint')}
              </small>
            </article>
            {user?.role === 'VIP DEMO' && (
              <article className="account-stat four-d-card" data-account-demo-execute="true">
                <span className="block text-[10px] text-slate-400" translate="no">تنفيذ تجريبي</span>
                <button type="button" onClick={() => void runDemoExecution()} className="four-d-button mt-2 px-3 py-2 text-[11px] font-bold text-amber-200" translate="no">
                  ⚡ سجّل صفقة محاكاة
                </button>
                <small className="mt-1 block text-[10px] text-slate-500" translate="no">حساب تجريبي فقط · لا أوامر بروكر</small>
                {demoMessage && <p className="mt-1 text-[9px] text-emerald-300" role="status" translate="no">{demoMessage}</p>}
              </article>
            )}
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
