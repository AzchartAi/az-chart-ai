'use client';

import type { FlowSettingsSection, OrderFlowConfig, ProfileMode } from '@/lib/orderFlow';
import SettingsDrawer, { Group, Pill } from './SettingsDrawer';

type Translator = (key: string) => string;

interface Props {
  open: boolean;
  onClose: () => void;
  onBack?: () => void;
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

export default function OrderFlowSettingsDrawer({ open, onClose, onBack, section, onSection, cfg, onChange, t, focus }: Props) {
  const patchProfile = (next: Partial<OrderFlowConfig['profile']>) =>
    onChange({ ...cfg, profile: { ...cfg.profile, ...next } });
  const patchDelta = (next: Partial<OrderFlowConfig['delta']>) =>
    onChange({ ...cfg, delta: { ...cfg.delta, ...next } });
  const patchSweep = (next: Partial<OrderFlowConfig['sweep']>) =>
    onChange({ ...cfg, sweep: { ...cfg.sweep, ...next } });

  return (
    <SettingsDrawer open={open} onClose={onClose} onBack={onBack} title={t('flow.settings')} subtitle={t('flow.hint')} t={t} focusSection={focus?.section} focusSeq={focus?.seq}>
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
