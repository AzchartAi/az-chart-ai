'use client';

import { useEffect, useState } from 'react';
import { DEFAULT_SMT_PAIRS, type InstitutionalSignal } from '@/lib/institutional';
import SettingsDrawer, { Pill } from './SettingsDrawer';

type Translator = (key: string) => string;

export type InstitutionalModuleId = 'smt' | 'powerOfThree' | 'unicorn';

export interface InstitutionalConfig {
  enabled: boolean;
  modules: Record<InstitutionalModuleId, boolean>;
  smt: { pairs: string[]; lookback: number; minDivergence: number };
  amd: { sessions: string[]; lookback: number; requireDisplacement: boolean };
  unicorn: { requireBreaker: boolean; requireFvg: boolean; maxZoneDistance: number };
}

export const DEFAULT_INSTITUTIONAL: InstitutionalConfig = {
  // Owner decision: institutional chips start OFF; user enables manually.
  enabled: false,
  modules: { smt: false, powerOfThree: false, unicorn: false },
  smt: { pairs: [...DEFAULT_SMT_PAIRS], lookback: 24, minDivergence: 0.3 },
  amd: { sessions: ['Asia', 'London', 'New York'], lookback: 24, requireDisplacement: true },
  unicorn: { requireBreaker: true, requireFvg: true, maxZoneDistance: 1.2 },
};

export function migrateInstitutionalConfig(raw: unknown): InstitutionalConfig {
  const source = (raw && typeof raw === 'object' && !Array.isArray(raw)) ? raw as Record<string, any> : {};
  const num = (value: unknown, fallback: number, min: number, max: number) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? Math.min(max, Math.max(min, parsed)) : fallback;
  };
  const strArray = (value: unknown, fallback: string[]) =>
    Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string' && Boolean(item)) : [...fallback];
  const bool = (value: unknown, fallback: boolean) => typeof value === 'boolean' ? value : fallback;
  return {
    enabled: bool(source.enabled, DEFAULT_INSTITUTIONAL.enabled),
    modules: {
      smt: bool(source.modules?.smt, false),
      powerOfThree: bool(source.modules?.powerOfThree, false),
      unicorn: bool(source.modules?.unicorn, false),
    },
    smt: {
      pairs: strArray(source.smt?.pairs, DEFAULT_SMT_PAIRS),
      lookback: num(source.smt?.lookback, 24, 6, 120),
      minDivergence: num(source.smt?.minDivergence, 0.3, 0.05, 5),
    },
    amd: {
      sessions: strArray(source.amd?.sessions, ['Asia', 'London', 'New York']),
      lookback: num(source.amd?.lookback, 24, 6, 120),
      requireDisplacement: bool(source.amd?.requireDisplacement, true),
    },
    unicorn: {
      requireBreaker: bool(source.unicorn?.requireBreaker, true),
      requireFvg: bool(source.unicorn?.requireFvg, true),
      maxZoneDistance: num(source.unicorn?.maxZoneDistance, 1.2, 0.1, 10),
    },
  };
}

interface Props {
  open: boolean;
  onClose: () => void;
  onBack?: () => void;
  t: Translator;
  cfg: InstitutionalConfig;
  onChange: (cfg: InstitutionalConfig) => void;
  onRescan?: () => void;
  signals?: InstitutionalSignal[];
  focus?: string | { section: string; seq?: number };
}

const CARD_IDS = ['smt-core', 'amd-sessions', 'unicorn-zones', 'institution-signals'] as const;
type CardId = typeof CARD_IDS[number];

const NUMBER_CLASS = 'mt-1 w-full rounded-lg border border-line bg-card px-3 py-2 text-[11px] text-slate-100 outline-none focus:border-gold';

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (value: boolean) => void }) {
  return (
    <button
      type="button"
      data-institutional-option={label}
      aria-pressed={value}
      onClick={() => onChange(!value)}
      className={`flex min-h-9 w-full items-center justify-between rounded-lg border px-3 text-[10px] transition ${value ? 'border-gold/60 bg-gold/10 text-gold' : 'border-line bg-card text-slate-400 hover:border-gold/50'}`}
    >
      <span>{label}</span>
      <span translate="no" className="text-[9px]">{value ? '● ON' : '○ OFF'}</span>
    </button>
  );
}

function NumberField({ label, value, min, max, step, onChange }: {
  label: string; value: number; min: number; max: number; step: number; onChange: (value: number) => void;
}) {
  return (
    <label className="mt-2 block text-[10px] text-slate-400" dir="ltr">
      {label}
      <input
        type="number"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className={NUMBER_CLASS}
      />
    </label>
  );
}

export default function InstitutionalSettingsDrawer({
  open, onClose, onBack, t, cfg, onChange, onRescan, signals = [], focus,
}: Props) {
  const [openCards, setOpenCards] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(CARD_IDS.map((id) => [id, true])));
  const focusSection = typeof focus === 'string' ? focus : focus?.section;
  const focusSeq = typeof focus === 'string' ? undefined : focus?.seq;

  useEffect(() => {
    if (!focusSection) return;
    setOpenCards((prev) => (prev[focusSection] ? prev : { ...prev, [focusSection]: true }));
  }, [focusSection, focusSeq]);

  const patch = (next: Partial<InstitutionalConfig>) => onChange({ ...cfg, ...next });
  const toggleModule = (id: InstitutionalModuleId, value: boolean) =>
    patch({ modules: { ...cfg.modules, [id]: value } });
  const togglePair = (pair: string) => {
    const pairs = cfg.smt.pairs.includes(pair)
      ? cfg.smt.pairs.filter((item) => item !== pair)
      : [...cfg.smt.pairs, pair];
    patch({ smt: { ...cfg.smt, pairs } });
  };
  const toggleSession = (session: string) => {
    const sessions = cfg.amd.sessions.includes(session)
      ? cfg.amd.sessions.filter((item) => item !== session)
      : [...cfg.amd.sessions, session];
    patch({ amd: { ...cfg.amd, sessions } });
  };

  const card = (id: CardId, title: string, children: React.ReactNode) => (
    <details
      className={`four-d-setting-card four-d-card${focusSection === id ? ' ring-2 ring-gold/60' : ''}`}
      data-setting-card="true"
      data-setting-card-id={id}
      data-group={id}
      data-section={id}
      data-institution-card={id}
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
    <SettingsDrawer open={open} onClose={onClose} onBack={onBack} title={t('institution.settings')} t={t}
      focusSection={focusSection} focusSeq={focusSeq}>
      <div className="space-y-3" data-institution-drawer>
        <Toggle label={t('institution.enabled')} value={cfg.enabled} onChange={(value) => patch({ enabled: value })} />

        {card('smt-core', t('institution.card.smtCore'), (
          <>
            <Toggle label={t('institution.smt')} value={cfg.modules.smt} onChange={(value) => toggleModule('smt', value)} />
            <p className="mt-2 text-[10px] text-slate-400">{t('institution.pairs')}</p>
            <div className="mt-2 flex flex-wrap gap-1.5" data-institution-pairs dir="ltr">
              {DEFAULT_SMT_PAIRS.map((pair) => (
                <Pill key={pair} active={cfg.smt.pairs.includes(pair)} onClick={() => togglePair(pair)}>{pair}</Pill>
              ))}
            </div>
            <NumberField label={t('institution.lookback')} value={cfg.smt.lookback} min={6} max={120} step={1}
              onChange={(value) => patch({ smt: { ...cfg.smt, lookback: Math.max(6, Math.min(120, Math.round(value) || 24)) } })} />
            <NumberField label={t('institution.minDivergence')} value={cfg.smt.minDivergence} min={0.05} max={5} step={0.05}
              onChange={(value) => patch({ smt: { ...cfg.smt, minDivergence: Math.max(0.05, Math.min(5, value || 0.3)) } })} />
          </>
        ))}

        {card('amd-sessions', t('institution.card.amdSessions'), (
          <>
            <Toggle label={t('institution.powerOfThree')} value={cfg.modules.powerOfThree} onChange={(value) => toggleModule('powerOfThree', value)} />
            <p className="mt-2 text-[10px] text-slate-400">{t('institution.sessions')}</p>
            <div className="mt-2 flex flex-wrap gap-1.5" data-institution-sessions dir="ltr">
              {['Asia', 'London', 'New York'].map((session) => (
                <Pill key={session} active={cfg.amd.sessions.includes(session)} onClick={() => toggleSession(session)}>
                  {t(`institution.session.${session === 'New York' ? 'newYork' : session}`)}
                </Pill>
              ))}
            </div>
            <NumberField label={t('institution.lookback')} value={cfg.amd.lookback} min={6} max={120} step={1}
              onChange={(value) => patch({ amd: { ...cfg.amd, lookback: Math.max(6, Math.min(120, Math.round(value) || 24)) } })} />
            <div className="mt-2">
              <Toggle label={t('institution.requireDisplacement')} value={cfg.amd.requireDisplacement}
                onChange={(value) => patch({ amd: { ...cfg.amd, requireDisplacement: value } })} />
            </div>
          </>
        ))}

        {card('unicorn-zones', t('institution.card.unicornZones'), (
          <>
            <Toggle label={t('institution.unicorn')} value={cfg.modules.unicorn} onChange={(value) => toggleModule('unicorn', value)} />
            <div className="mt-2 space-y-2">
              <Toggle label={t('institution.requireBreaker')} value={cfg.unicorn.requireBreaker}
                onChange={(value) => patch({ unicorn: { ...cfg.unicorn, requireBreaker: value } })} />
              <Toggle label={t('institution.requireFvg')} value={cfg.unicorn.requireFvg}
                onChange={(value) => patch({ unicorn: { ...cfg.unicorn, requireFvg: value } })} />
            </div>
            <NumberField label={t('institution.maxZoneDistance')} value={cfg.unicorn.maxZoneDistance} min={0.1} max={10} step={0.1}
              onChange={(value) => patch({ unicorn: { ...cfg.unicorn, maxZoneDistance: Math.max(0.1, Math.min(10, value || 1.2)) } })} />
          </>
        ))}

        {card('institution-signals', t('institution.hits'), (
          <div data-institution-signals className="space-y-2">
            {signals.length === 0 && <p className="text-[10px] text-slate-500">{t('institution.noHits')}</p>}
            {signals.map((signal) => (
              <div key={signal.id} data-institution-signal={signal.id} data-institution-module={signal.module}
                className="rounded-lg border border-gold/30 bg-gold/5 p-2 text-[10px]">
                <div className="flex items-center justify-between text-gold">
                  <b translate="no">{signal.title}</b>
                  <span translate="no">{signal.probability}%</span>
                </div>
                <p className="mt-1 leading-4 text-slate-400" translate="no">{signal.detail}</p>
                <p className="mt-1 text-slate-500" translate="no">
                  {signal.symbol} · {signal.timeframe} · {signal.range}
                  {signal.pair ? ` · ${signal.pair}` : ''}
                </p>
              </div>
            ))}
            {onRescan && (
              <button type="button" onClick={onRescan}
                className="flex min-h-9 w-full items-center justify-center rounded-lg border border-gold/60 bg-gold/10 text-[11px] text-gold hover:border-gold">
                ✦ {t('institution.rescan')}
              </button>
            )}
          </div>
        ))}
      </div>
    </SettingsDrawer>
  );
}
