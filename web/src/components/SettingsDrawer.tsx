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
