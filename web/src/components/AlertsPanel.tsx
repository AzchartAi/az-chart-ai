'use client';

import type { AlertLogEntry } from '@/lib/alertLog';

interface Props {
  open: boolean;
  onClose: () => void;
  lang: 'ar' | 'en';
  enabled: boolean;
  onToggleEnabled: () => void;
  entries: AlertLogEntry[];
  onClear: () => void;
  onOpenEntry: (entry: AlertLogEntry) => void;
}

export default function AlertsPanel({
  open, onClose, lang, enabled, onToggleEnabled, entries, onClear, onOpenEntry,
}: Props) {
  const ar = lang === 'ar';
  if (!open) return null;

  const fmtTime = (ms: number) => new Date(ms).toLocaleString(ar ? 'ar-EG' : 'en-US', {
    dateStyle: 'short', timeStyle: 'short',
  });

  return (
    <div className="fixed inset-0 z-[85] grid place-items-center bg-black/70 p-4 backdrop-blur-sm" role="dialog" aria-label={ar ? 'التنبيهات' : 'Alerts'}>
      <div className="four-d-card w-full max-w-md rounded-2xl border border-gold/40 bg-panel p-4" data-alerts-panel="true">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-black text-gold">🔔 {ar ? 'التنبيهات' : 'Alerts'}</h3>
          <button
            type="button"
            data-alerts-close="true"
            aria-label={ar ? 'إغلاق' : 'Close'}
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-lg border border-line text-slate-200"
          >
            ✕
          </button>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-line bg-ink/60 px-3 py-2">
          <span className="text-[11px] text-slate-300">
            {ar ? 'تنبيهات AI/GPL (85% فأكثر أو نافذة أسبكت)' : 'AI/GPL alerts (≥85% or aspect window)'}
          </span>
          <button
            type="button"
            data-alerts-toggle="true"
            aria-pressed={enabled}
            onClick={onToggleEnabled}
            className={`min-h-8 shrink-0 rounded-lg border px-3 text-[11px] font-bold ${enabled ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-200' : 'border-line text-slate-400'}`}
          >
            {enabled ? 'ON' : 'OFF'}
          </button>
        </div>
        <p className="mt-1 text-[9px] text-slate-500">
          {ar ? 'التنبيه إشعار فقط — لا ينفّذ أي صفقة.' : 'Alerts are notifications only — nothing is executed.'}
        </p>

        <div className="mt-3 max-h-[46dvh] space-y-1.5 overflow-y-auto" data-alerts-list="true">
          {entries.length === 0 ? (
            <p className="py-4 text-center text-[11px] text-slate-500">
              {ar ? 'مفيش تنبيهات مسجلة لسه.' : 'No recorded alerts yet.'}
            </p>
          ) : entries.map((entry) => (
            <button
              key={entry.id}
              type="button"
              data-alert-entry={entry.id}
              onClick={() => onOpenEntry(entry)}
              className="flex w-full items-center justify-between gap-2 rounded-lg border border-line bg-ink/50 px-2.5 py-2 text-right hover:border-gold/60"
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[11px] font-bold text-slate-100" translate="no">
                  {entry.code} · {entry.frame}
                  {entry.kind === 'ai' ? ` · ${entry.percent}%` : ` · ${ar ? 'نافذة أسبكت' : 'aspect window'}`}
                </span>
                {entry.text && (
                  <span className="mt-0.5 block text-[9px] leading-4 text-slate-300" data-alert-text="true">
                    {entry.text}
                  </span>
                )}
                <span className="block text-[9px] text-slate-500">{fmtTime(entry.time)}</span>
              </span>
              {!entry.read && <span className="h-2 w-2 shrink-0 rounded-full bg-gold" aria-hidden="true" />}
            </button>
          ))}
        </div>

        {entries.length > 0 && (
          <button
            type="button"
            data-alerts-clear="true"
            onClick={onClear}
            className="mt-3 min-h-9 w-full rounded-lg border border-rose-400/40 bg-rose-500/10 px-2 text-[11px] font-bold text-rose-300"
          >
            {ar ? 'مسح سجل التنبيهات' : 'Clear alert log'}
          </button>
        )}
      </div>
    </div>
  );
}
