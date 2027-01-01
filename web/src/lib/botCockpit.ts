/**
 * Bot cockpit state machine (pure derivation + explicit transition table).
 *
 * The UI keeps its existing React state; this module gives that state ONE
 * honest cockpit label and a tested priority order. It never places orders or
 * weakens gates — it only describes what the bot is allowed to do right now.
 */

export type CockpitMode = 'off' | 'manual' | 'auto';
export type CockpitLiveState = 'loading' | 'ok' | 'partial' | 'error';
export type CockpitQualification = 'PASS' | 'PAPER' | 'REJECT' | null;

export type CockpitState =
  | 'data_error'
  | 'scanning'
  | 'cooldown'
  | 'batch_open'
  | 'auto_running'
  | 'auto_warming'
  | 'manual_review'
  | 'manual_running'
  | 'idle_manual'
  | 'off';

export interface CockpitInput {
  mode: CockpitMode;
  liveState: CockpitLiveState;
  scanning: boolean;
  cooldown: boolean;
  activeBatchOrders: number;
  activeFactoryOrders: number;
  proposalCount: number;
  qualification: CockpitQualification;
}

export interface CockpitStatus {
  state: CockpitState;
  tone: 'neutral' | 'info' | 'success' | 'warning' | 'error';
  labelAr: string;
  labelEn: string;
  detailAr: string;
  detailEn: string;
  /** True only when automatic paper placement is currently permitted. */
  autoArmed: boolean;
  /** True when the user has proposals waiting for an explicit tap. */
  needsApproval: boolean;
}

const LABELS: Record<CockpitState, { ar: string; en: string }> = {
  data_error: { ar: 'بيانات السوق غير متاحة', en: 'Market data unavailable' },
  scanning: { ar: 'جارٍ المسح', en: 'Scanning' },
  cooldown: { ar: 'استرداد مخاطرة', en: 'Risk cooldown' },
  batch_open: { ar: 'دفعة نشطة — انتظار التسوية', en: 'Batch open — waiting settlement' },
  auto_running: { ar: 'تلقائي ورقي يعمل', en: 'Auto paper running' },
  auto_warming: { ar: 'التلقائي قيد التأهيل', en: 'Auto warming up' },
  manual_review: { ar: 'مراجعة إشارات معلّقة', en: 'Signals awaiting review' },
  manual_running: { ar: 'صفقات ورقية نشطة', en: 'Paper trades active' },
  idle_manual: { ar: 'يدوي — جاهز للمسح', en: 'Manual — ready to scan' },
  off: { ar: 'البوت متوقف', en: 'Bot off' },
};

export function deriveCockpitState(input: CockpitInput): CockpitStatus {
  const base = LABELS;
  const common = {
    labelAr: base.off.ar,
    labelEn: base.off.en,
  };
  const make = (
    state: CockpitState,
    tone: CockpitStatus['tone'],
    detailAr: string,
    detailEn: string,
    flags: Partial<Pick<CockpitStatus, 'autoArmed' | 'needsApproval'>> = {},
  ): CockpitStatus => ({
    state,
    tone,
    labelAr: LABELS[state].ar,
    labelEn: LABELS[state].en,
    detailAr,
    detailEn,
    autoArmed: flags.autoArmed ?? false,
    needsApproval: flags.needsApproval ?? false,
  });

  // A dead live feed outranks everything: no scoring or placement is honest.
  if (input.liveState === 'error') {
    return make('data_error', 'error',
      'مصدر Binance الحي فشل — المسح والتقييم التلقائي متوقفان حتى تعود البيانات.',
      'Live Binance feed failed — scanning and auto scoring stay disabled until data returns.');
  }
  if (input.scanning) {
    return make('scanning', 'info',
      'جارٍ جلب الشموع الحية وتقييم المرشحين عبر البوابات الصلبة.',
      'Fetching live candles and scoring candidates through hard gates.');
  }
  if (input.cooldown) {
    return make('cooldown', 'warning',
      'آخر جولة خسرت أكثر من 8% — الدفعة التالية ستُتخطى مرة واحدة.',
      'Last round lost over 8% — the next batch is skipped once.');
  }
  if (input.activeBatchOrders > 0) {
    return make('batch_open', 'warning',
      'دفعة مجمعة معلقة/مفتوحة — الدفعات لا تتكدس فوق بعضها.',
      'A batch is pending/open — batches never stack.');
  }

  if (input.mode === 'auto') {
    if (input.qualification === 'PASS' && input.liveState !== 'loading') {
      return make('auto_running', 'success',
        'التأهيل إحصائيًا PASS والبوابات الصلبة تعمل — أوامر PASS الورقية فقط تُنفذ تلقائيًا.',
        'Statistical qualification is PASS and hard gates remain active — only paper PASS orders auto-place.',
        { autoArmed: true });
    }
    return make('auto_warming', 'warning',
      'الوضع تلقائي لكن سجل الجولات لم يصل PASS بعد — لا تنفيذ تلقائي حتى يثبت النظام.',
      'Auto mode is on, but round history has not earned PASS yet — no automatic placement until proven.');
  }

  // Off still permits one-off manual scans/approvals; only the recurring and
  // automatic bot loops are off. Show the actionable review/running states.
  if (input.mode === 'manual' || input.mode === 'off') {
    if (input.proposalCount > 0) {
      return make('manual_review', 'info',
        `${input.proposalCount} مرشح مؤهل ينتظر موافقتك — لا شيء يُنفذ بدون ضغطة منك.`,
        `${input.proposalCount} qualified candidate(s) await approval — nothing executes without your tap.`,
        { needsApproval: true });
    }
    if (input.activeFactoryOrders > 0) {
      return make('manual_running', 'success',
        `${input.activeFactoryOrders} أمر مصنع ورقي نشط — يمكنك التعديل أو الإغلاق أو الإلغاء.`,
        `${input.activeFactoryOrders} active paper factory order(s) — edit, close or cancel as needed.`);
    }
    if (input.mode === 'manual') {
      return make('idle_manual', 'neutral',
        'وضع الموافقة اليدوية — شغّل المسح الآن لإنشاء إشارات ورقية.',
        'Manual approval mode — run a scan to generate paper signals.');
    }
  }

  return {
    ...common,
    state: 'off',
    tone: 'neutral',
    detailAr: 'البوت متوقف. يمكنك استخدام الشارت والحساب الورقي اليدوي؛ الأوامر المعلقة لا تُلغى تلقائيًا.',
    detailEn: 'Bot is off. Chart and manual paper trading remain available; pending orders are not cancelled automatically.',
    autoArmed: false,
    needsApproval: false,
  };
}

/**
 * Explicit transition table for tests/future cockpit buttons. The UI currently
 * derives state, but this documents which events are legal from each state.
 */
export type CockpitEvent =
  | { type: 'DATA_ERROR' }
  | { type: 'DATA_OK' }
  | { type: 'START_SCAN' }
  | { type: 'FINISH_SCAN' }
  | { type: 'TURN_OFF' }
  | { type: 'SWITCH_MANUAL' }
  | { type: 'SWITCH_AUTO' }
  | { type: 'BATCH_PLACED' }
  | { type: 'BATCH_SETTLED' }
  | { type: 'COOLDOWN_ON' }
  | { type: 'COOLDOWN_OFF' };

export function canTransition(state: CockpitState, event: CockpitEvent['type']): boolean {
  switch (event) {
    case 'DATA_ERROR': return state !== 'data_error';
    case 'DATA_OK': return state === 'data_error';
    case 'START_SCAN': return state !== 'scanning';
    case 'FINISH_SCAN': return state === 'scanning';
    case 'TURN_OFF': return state !== 'off';
    case 'SWITCH_MANUAL': return state !== 'manual_review' && state !== 'manual_running' && state !== 'idle_manual';
    case 'SWITCH_AUTO': return state !== 'auto_running' && state !== 'auto_warming';
    case 'BATCH_PLACED': return state === 'auto_running' || state === 'manual_review' || state === 'manual_running' || state === 'idle_manual';
    case 'BATCH_SETTLED': return state === 'batch_open';
    case 'COOLDOWN_ON': return state !== 'cooldown';
    case 'COOLDOWN_OFF': return state === 'cooldown';
    default: return false;
  }
}
