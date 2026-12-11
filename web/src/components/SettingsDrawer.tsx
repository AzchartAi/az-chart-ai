'use client';

import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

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
  onBack?: () => void;
}

export default function SettingsDrawer({ open, onClose, title, subtitle, t, children, focusSection, focusSeq, onBack }: Props) {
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

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open, onClose]);

  if (!open) return null;
  // Portal to body: the terminal root is a stacking context (perspective), so
  // in-tree z-indexes lose to the portaled bottom deck (z-50 !important).
  // At body level this root's z-80 !important rule wins and drawers cover it.
  return createPortal(
    <div className="fixed inset-0 z-[80] flex justify-end" role="dialog" data-drawer-root="true" aria-modal="true" aria-label={title}>
      <button className="absolute inset-0 bg-black/70 backdrop-blur-sm" aria-label={t('common.close')} onClick={onClose} />
      <aside ref={asideRef} className="relative z-10 h-full w-full max-w-[460px] overflow-y-auto border-l border-line bg-[rgba(71,85,105,.38)] backdrop-blur-[22px] text-slate-100 shadow-2xl">
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-[rgba(71,85,105,.38)] px-4 py-3 backdrop-blur-[22px]">
          <div>
            <h2 className="text-sm font-bold text-gold">{title}</h2>
            {subtitle && <p className="text-[10px] text-slate-500">{subtitle}</p>}
          </div>
          <div className="flex items-center gap-2">
            {onBack && (
              <button
                onClick={onBack}
                data-settings-back="true"
                className="rounded-lg border border-gold/40 px-3 py-1 text-xs text-gold hover:border-gold"
              >
                ← {t('hub.strategies') || 'الاستراتيجيات'}
              </button>
            )}
            <button onClick={onClose} className="rounded-lg border border-line px-3 py-1 text-xs text-slate-300 hover:border-gold">{t('common.close')} ✕</button>
          </div>
        </header>
        <section className="space-y-4 p-4">{children}</section>
      </aside>
    </div>,
    document.body,
  );
}

export function Group({ title, children, dataKey, section }: { title: string; children: React.ReactNode; dataKey?: string; section?: string }) {
  return (
    <div className="rounded-xl border border-[rgba(255,255,255,.14)] bg-[rgba(255,255,255,.05)] p-3" data-group={dataKey} data-section={section}>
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
