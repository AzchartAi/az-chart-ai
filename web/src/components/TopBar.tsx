'use client';

import { createPortal } from 'react-dom';

import { useState, type ReactNode } from 'react';
import type { AuthUser, AuthMode } from '@/lib/auth';
import type { MetaMap } from '@/lib/data';
import type { FlowSettingsSection, FlowToolId, OrderFlowConfig } from '@/lib/orderFlow';
import type { StrategyLayers } from './StrategyPills';
import type { ToolbarVisibility } from './ToolbarCustomizer';
import TemplatesPanel from './TemplatesPanel';
import { TOPBAR_FRAMES as FRAMES } from '@/lib/timeframes';
import { Skeleton, SkeletonPrice } from './Skeleton';

type Translator = (key: string) => string;

export type ToolId = 'gplLines' | 'smc' | 'gann' | 'solarTiming' | FlowToolId;
export type AdvancedToolId = 'elliott' | 'harmonic' | 'liquidity' | 'manipulation' | 'aiComplete' | 'ai';
export type AdvancedToggleId = Exclude<AdvancedToolId, 'ai'>;
const SYMBOL_KEYS = [
  'btc', 'eth', 'sol', 'bnb', 'xrp', 'ada', 'avax', 'link', 'dot', 'gold', 'silver', 'us500', 'nas100',
  'eurusd', 'gbpusd', 'usdjpy', 'aapl', 'nvda', 'tsla',
] as const;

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
  onTemplatesAnchor?: (pt: { x: number; y: number }) => void;
  /** Replay play/pause state owned by the chart; button sits beside the timeframe. */
  replayPlaying?: boolean;
  onToggleReplayPlay?: () => void;
  onOpenFlowSettings: (section: FlowSettingsSection) => void;
  onToggleAdvanced: (id: AdvancedToggleId) => void;
  onOpenAdvancedSettings: (id: AdvancedToggleId) => void;
  onOpenAi: () => void;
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
  modeToggle?: ReactNode;
  /** Desktop path to the demo account sheet (the pill itself is mobile-only). */
  onOpenDemo?: () => void;
  onOpenKhulio?: () => void;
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
  onSymbol, onFrame, onTemplate, onToggleCore, onOpenCoreSettings, onToggleFlow, onOpenFlowSettings, replayPlaying, onToggleReplayPlay,
  onToggleAdvanced, onOpenAdvancedSettings, onOpenAi, onToggleLang, onFullScreen, onTemplatesAnchor,
  user, onOpenAuth, onSignOut, onAutoScan, autoScanActive,
  onTrackPivot, onMorningBrief, onAlerts, onIslamic, onExport, onBackup,
  alertsEnabled = false, islamicMode = false, modeToggle, onOpenDemo, onOpenKhulio, t,
}: Props) {
  const [moreOpen, setMoreOpen] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const gearClass = 'flex h-7 min-h-7 w-7 min-w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-slate-800/60 text-[10px] text-slate-400 hover:border-gold hover:text-gold';
  const menuItemClass = 'flex min-h-9 w-full items-center justify-between rounded-lg px-3 text-[11px] text-slate-200 hover:bg-white/5';
  const selectClass = 'h-8 min-w-[64px] rounded-lg border border-line bg-card px-1.5 text-[9px] text-slate-200 outline-none focus:border-gold';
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
    <header className="top-frame-bar sticky top-0 z-50 border-b border-line bg-[rgba(8,10,16,.92)] backdrop-blur-md" dir="ltr" data-top-frame="true">
      <div className="no-scrollbar flex h-11 items-center gap-2 overflow-x-auto px-2 md:px-4">
        <div className="relative shrink-0">
          <button
            onClick={() => setMoreOpen((v) => !v)}
            aria-label={t('tool.more')}
            aria-expanded={moreOpen}
            data-control="more"
            data-logo="true"
            data-more-menu="true"
            data-avatar-menu="true"
            title={t('tool.more')}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/50 bg-gradient-to-br from-gold to-amber-600 text-[11px] font-black text-ink shadow-[0_0_12px_rgba(255,179,0,.35)]"
          >
            <span translate="no">AZ</span>
          </button>
          {moreOpen && createPortal(
            <>
            <div aria-hidden="true" onPointerDown={() => setMoreOpen(false)} className="fixed inset-0 z-[89]" />
            <div className="four-d-menu-panel fixed left-2 top-[52px] z-[90] w-60 max-w-[calc(100vw-16px)] rounded-xl p-1.5 shadow-2xl" dir="rtl" data-more-panel="true">
              <div className="four-d-menu-header" data-membership-header="true">
                <span className="font-black tracking-wide" translate="no">AZ Chart.ai</span>
                <span className="four-d-menu-rank" translate="no">{user?.role || (lang === 'ar' ? 'زائر' : 'Guest')}</span>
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
              {(onOpenDemo || onOpenKhulio) && (
                <>
                  <div className="four-d-menu-section" translate="no">{lang === 'en' ? 'ACCOUNT' : 'الحساب'}</div>
                  {onOpenDemo && (
                    <button onClick={() => closeAndRun(onOpenDemo)} className={menuItemClass} data-menu-action="demo">
                      <span translate="no">{lang === 'en' ? '💵 Demo account' : '💵 الحساب التجريبي'}</span><span translate="no">📋</span>
                    </button>
                  )}
                  {onOpenKhulio && (
                    <button onClick={() => closeAndRun(onOpenKhulio)} className={menuItemClass} data-menu-action="khulio">
                      <span translate="no">{lang === 'en' ? '✦ Khulio mode' : '✦ وضع خوليو'}</span><span translate="no">✦</span>
                    </button>
                  )}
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
              <button onClick={() => closeAndRun(onToggleLang)} className={menuItemClass}>
                <span>{t('lang.switch')}</span><span translate="no">{lang === 'ar' ? 'EN' : 'AR'}</span>
              </button>
            </div>
            </>,
            document.body,
          )}
        </div>

        <a href="/app-next/" aria-label={lang === 'ar' ? 'العودة إلى البوابة الرئيسية' : 'Back to main portal'}
          className="hidden shrink-0 items-center gap-2 md:flex" data-portal-link="true">
          <span className="h-8 w-9 place-items-center rounded-lg bg-gradient-to-br from-gold to-amber-500 text-[10px] font-black tracking-tight text-ink" translate="no">AZ</span>
          <span>
            <h1 className="text-[11px] font-bold text-gold" translate="no">{t('app.title')}</h1>
            {price > 0
              ? <p className="text-[8px] text-slate-500">{priceText}</p>
              : <Skeleton className="mt-0.5 h-2 w-12" label="loading price" />}
          </span>
        </a>

        <select aria-label="symbol" value={symbol} onChange={(e) => onSymbol(e.target.value)} className={selectClass} translate="no">
          {symbolKeys.map((key) => <option key={key} value={key}>{meta[key]?.code || key.toUpperCase()}</option>)}
        </select>
        {price > 0 ? (
          <div className="flex shrink-0 flex-col leading-none" translate="no" data-top-price={price} data-top-change={change24h}>
            <span className="text-[10px] font-semibold text-slate-100">{priceText}</span>
            {change24h !== 0 && <span title="24h" className={`header-change text-[9px] ${change24h >= 0 ? 'text-green-400' : 'text-red-400'}`}>{changeText}</span>}
          </div>
        ) : (
          <SkeletonPrice />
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

        <select aria-label="timeframe" value={frame} onChange={(e) => onFrame(e.target.value)} className={`${selectClass} w-[52px] min-w-[52px] appearance-none pr-4`} style={{ width: 52 }} translate="no">
          {FRAMES.map((f) => <option key={f} value={f}>{f}</option>)}
        </select>
        <button
          type="button"
          data-top-replay="true"
          aria-pressed={Boolean(orderFlow.replay.enabled)}
          aria-label={orderFlow.replay.enabled ? (replayPlaying ? '⏸' : '▶') : (lang === 'ar' ? 'تشغيل الريبلاي' : 'Start replay')}
          title={lang === 'ar' ? 'ريبلاي الشارت' : 'Chart replay'}
          onClick={() => {
            if (!orderFlow.replay.enabled) onToggleFlow('replay');
            else onToggleReplayPlay?.();
          }}
          className={`flex h-9 min-h-9 shrink-0 items-center gap-1 rounded-lg border px-2 text-[10px] font-bold transition ${orderFlow.replay.enabled ? 'border-gold bg-gold/15 text-gold' : 'border-line bg-slate-800/60 text-slate-400 hover:border-gold hover:text-gold'}`}
        >
          <span translate="no">{orderFlow.replay.enabled ? (replayPlaying ? '⏸' : '▶') : '⏪'}</span>
          <span className="hidden sm:inline">{lang === 'ar' ? 'ريبلاي' : 'Replay'}</span>
          {orderFlow.replay.enabled && <span className="text-[8px]" translate="no">●</span>}
        </button>
        <div className="hidden shrink-0 items-center gap-0.5 lg:flex" data-tf-segmented translate="no">
          {['15m', '1h', '4h', '1D', '1W'].map((seed) => (
            <button
              key={seed}
              type="button"
              data-tf-button="true"
              data-tf-frame={seed}
              aria-pressed={frame.toLowerCase() === seed.toLowerCase()}
              onClick={() => onFrame(seed)}
              className={`h-7 min-h-7 rounded-md border px-1.5 text-[9px] transition ${frame.toLowerCase() === seed.toLowerCase() ? 'border-gold/60 bg-gold/10 text-gold' : 'border-line bg-slate-800/60 text-slate-500 hover:border-gold/50'}`}
            >
              {seed}
            </button>
          ))}
        </div>

        {visibility.presets && (
          <button
            type="button"
            data-preset-button="true"
            aria-haspopup="dialog"
            aria-expanded={templatesOpen}
            aria-label={lang === 'en' ? 'GPL templates' : 'قوالب خطوط الكواكب'}
            title={lang === 'en' ? 'GPL templates' : 'قوالب خطوط الكواكب'}
            onClick={(event) => {
              const rect = event.currentTarget.getBoundingClientRect();
              onTemplatesAnchor?.({ x: rect.left, y: rect.bottom + 8 });
              setTemplatesOpen((v) => !v);
            }}
            className="flex h-8 min-h-8 shrink-0 items-center gap-1 rounded-lg border border-line bg-card px-2 text-[9px] font-bold text-slate-200 hover:border-gold"
          >
            <span translate="no">▤</span>
            <span>{lang === 'en' ? 'Templates' : 'القوالب'}</span>
            <span translate="no" className="text-[8px] text-slate-500">{template}</span>
          </button>
        )}

        <span className="h-6 w-px shrink-0 bg-line" />

        {visibility.gplLines && (
          <div className="hidden shrink-0 items-center gap-0.5 md:flex" data-control="gplLines">
            <ToolButton glyph="🪐" label={t('tool.gpl')} active={layers.gpl} open={activeTool === 'gplLines'} onClick={() => onToggleCore('gplLines')} />
            <button onClick={(e) => { e.stopPropagation(); onOpenCoreSettings('gplLines'); }} aria-label={`${t('tool.gpl')} ⚙️`} title={t('flow.settings')} data-settings="gplLines" translate="no" className={gearClass}>⚙️</button>
          </div>
        )}
        {visibility.smc && (
          <div className="hidden shrink-0 items-center gap-0.5 md:flex" data-control="smc">
            <ToolButton glyph="📊" label={t('tool.smc')} active={layers.structure || layers.orderBlocks || layers.fvg || layers.equal || layers.strength} open={activeTool === 'smc'} onClick={() => onToggleCore('smc')} />
            <button onClick={(e) => { e.stopPropagation(); onOpenCoreSettings('smc'); }} aria-label={`${t('tool.smc')} ⚙️`} title={t('flow.settings')} data-settings="smc" translate="no" className={gearClass}>⚙️</button>
          </div>
        )}
        {visibility.gann && (
          <div className="hidden shrink-0 items-center gap-0.5 md:flex" data-control="gann">
            <ToolButton glyph="📐" label={t('tool.gann')} active={toolsActive.gann} open={activeTool === 'gann'} onClick={() => onToggleCore('gann')} />
            <button onClick={(e) => { e.stopPropagation(); onOpenCoreSettings('gann'); }} aria-label={`${t('tool.gann')} ⚙️`} title={t('flow.settings')} data-settings="gann" translate="no" className={gearClass}>⚙️</button>
          </div>
        )}
        {visibility.solarTiming && (
          <div className="hidden shrink-0 items-center gap-0.5 md:flex" data-control="solarTiming">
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
          className={`hidden min-h-9 min-w-9 shrink-0 items-center justify-center gap-1 rounded-lg border px-2 text-[10px] transition md:flex ${autoScanActive ? 'border-purple-400 bg-purple-500/25 text-purple-100 shadow-[0_0_14px_rgba(168,85,247,.45)]' : 'border-line bg-slate-800/60 text-slate-500'}`}
        >
          <span translate="no">🔍</span>
          <span className="hidden xl:inline">{lang === 'en' ? 'Auto-Scan Pro' : 'الماسح الذكي'}</span>
          {autoScanActive && <span className="text-[8px] text-gold" translate="no">●</span>}
        </button>
        <div className="hidden shrink-0 items-center gap-0.5 md:flex" data-advanced="aiComplete">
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
        {visibility.profile && (
          <div className="hidden shrink-0 items-center gap-0.5 md:flex" data-flow="profile" data-control="profile">
            <ToolButton glyph="📊" label={t('tool.profile')} active={orderFlow.profile.enabled} open={activeTool === 'profile'} onClick={() => onToggleFlow('profile')} />
            <button onClick={(e) => { e.stopPropagation(); onOpenFlowSettings('profile'); }} aria-label={`${t('tool.profile')} ⚙️`} title={t('flow.settings')} data-settings="profile" translate="no" className={gearClass}>⚙️</button>
          </div>
        )}
        {visibility.delta && (
          <div className="hidden shrink-0 items-center gap-0.5 md:flex" data-flow="delta" data-control="delta">
            <ToolButton glyph="⚖️" label={t('tool.delta')} active={orderFlow.delta.enabled} open={activeTool === 'delta'} onClick={() => onToggleFlow('delta')} />
            <button onClick={(e) => { e.stopPropagation(); onOpenFlowSettings('delta'); }} aria-label={`${t('tool.delta')} ⚙️`} title={t('flow.settings')} data-settings="delta" translate="no" className={gearClass}>⚙️</button>
          </div>
        )}
        {visibility.sweep && (
          <div className="hidden shrink-0 items-center gap-0.5 md:flex" data-flow="sweep" data-control="sweep">
            <ToolButton glyph="⚡" label={t('tool.sweep')} active={orderFlow.sweep.enabled} open={activeTool === 'sweep'} onClick={() => onToggleFlow('sweep')} />
            <button onClick={(e) => { e.stopPropagation(); onOpenFlowSettings('sweep'); }} aria-label={`${t('tool.sweep')} ⚙️`} title={t('flow.settings')} data-settings="sweep" translate="no" className={gearClass}>⚙️</button>
          </div>
        )}
        {/* Replay entry lives beside the timeframe (data-top-replay) only. */}
        <div className="hidden shrink-0 items-center gap-0.5 md:flex" data-advanced="ai">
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
          <button onClick={onFullScreen} aria-label={t('tool.fullscreen')} title={t('tool.fullscreen')} translate="no" className="hidden min-h-9 min-w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-slate-800/60 px-2 text-xs text-slate-400 hover:border-gold md:flex">⛶</button>
        )}

        
        {modeToggle && <div className="ml-auto flex shrink-0 md:hidden">{modeToggle}</div>}
      
      </div>
          <TemplatesPanel
        open={templatesOpen}
        onClose={() => setTemplatesOpen(false)}
        value={template}
        onChange={(id) => onTemplate(id)}
        lang={lang}
        t={t}
      />
    </header>
  );
}
