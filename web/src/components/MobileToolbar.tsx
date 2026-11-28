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
