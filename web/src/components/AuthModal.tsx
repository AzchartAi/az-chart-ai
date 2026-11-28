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
