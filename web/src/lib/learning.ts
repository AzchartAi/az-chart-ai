/**
 * Outcome learning + performance analytics (owner 2026-12-31).
 *
 * v1 is deliberately transparent: every school/regime bucket gets a Bayesian
 * Beta-Binomial win probability shrunk toward the global mean when the sample
 * is small. No black-box weights mutate silently — the UI shows the sample
 * size, the posterior and the suggested score adjustment, and the user stays in
 * control. A logistic meta-labeler can replace/augment this later on the same
 * ledger. Pure functions over JournalEntry[], so they run under node tests.
 */
import type { JournalEntry } from './decisionJournal.ts';

export type SchoolKey =
  | 'gann' | 'smc' | 'elliott' | 'harmonics' | 'priceAction'
  | 'quant' | 'volume' | 'fusion' | 'funding' | 'other';

/** Normalize the drifting school ids across schoolEngine / autoScan / funding. */
export const LEARNING_APPLY_KEY = 'az-learning-apply-v1';

/** User-controlled opt-in: apply bounded learned adjustments to scores. */
export function loadLearningApply(): boolean {
  try {
    return typeof window !== 'undefined' && window.localStorage.getItem(LEARNING_APPLY_KEY) === '1';
  } catch { return false; }
}

export function saveLearningApply(on: boolean): void {
  try {
    if (typeof window !== 'undefined') window.localStorage.setItem(LEARNING_APPLY_KEY, on ? '1' : '0');
  } catch { /* optional */ }
}

export function schoolOf(strategyId: string | undefined): SchoolKey {
  const id = String(strategyId || '').toLowerCase();
  if (!id) return 'other';
  const token = id.startsWith('school:') ? id.split(':')[1]
    : id.startsWith('autoscan:') ? id.split(':')[1]
    : id.startsWith('funding:') ? 'funding'
    : id.split(':')[0];
  switch (token) {
    case 'gann': return 'gann';
    case 'smc':
    case 'smt':
    case 'powerofthree':
    case 'power_of_three':
    case 'unicorn':
    case 'ict': return 'smc';
    case 'elliott': return 'elliott';
    case 'harmonic':
    case 'harmonics': return 'harmonics';
    case 'priceaction':
    case 'price_action':
    case 'pa':
    case 'classical': return 'priceAction';
    case 'quant':
    case 'algo': return 'quant';
    case 'volume':
    case 'liquidity':
    case 'manipulation':
    case 'orderflow': return 'volume';
    case 'fusion':
    case 'omni': return 'fusion';
    case 'funding': return 'funding';
    default: return 'other';
  }
}

export const SCHOOL_LABEL_AR: Record<SchoolKey, string> = {
  gann: 'جان', smc: 'SMC', elliott: 'إليوت', harmonics: 'هارمونيك',
  priceAction: 'برايس أكشن', quant: 'كمي', volume: 'فوليوم/أوامر',
  fusion: 'دمج AI', funding: 'فاندينج', other: 'أخرى',
};

/** Beta posterior mean with a weak prior (2 wins / 2 losses). */
export function betaWinProbability(wins: number, losses: number, priorW = 2, priorL = 2): number {
  const w = Math.max(0, wins) + priorW;
  const l = Math.max(0, losses) + priorL;
  return w / (w + l);
}

export interface BucketStat {
  key: string;
  n: number;
  wins: number;
  losses: number;
  breakeven: number;
  winRate: number;
  /** Bayesian posterior win probability (shrunk, 0..1). */
  prob: number;
  avgR: number;
  pnl: number;
}

function bucket(key: string, rows: JournalEntry[]): BucketStat {
  let wins = 0, losses = 0, breakeven = 0, rSum = 0, rN = 0, pnl = 0;
  for (const e of rows) {
    const o = e.outcome;
    if (!o) continue;
    if (o.status === 'win') wins += 1;
    else if (o.status === 'loss') losses += 1;
    else breakeven += 1;
    if (Number.isFinite(o.rMultiple)) { rSum += o.rMultiple as number; rN += 1; }
    pnl += Number(o.pnl) || 0;
  }
  const n = wins + losses + breakeven;
  return {
    key, n, wins, losses, breakeven,
    winRate: n ? wins / n : 0,
    prob: betaWinProbability(wins, losses),
    avgR: rN ? Math.round((rSum / rN) * 100) / 100 : 0,
    pnl: Math.round(pnl * 100) / 100,
  };
}

export interface LearningSummary {
  settled: number;
  wins: number;
  losses: number;
  breakeven: number;
  winRate: number;
  /** Posterior global win probability. */
  globalProb: number;
  netPnl: number;
  profitFactor: number;
  avgR: number;
  bestR: number;
  worstR: number;
  grade: string;
  gradeNoteAr: string;
  bySchool: BucketStat[];
  byRegime: BucketStat[];
  byFrame: BucketStat[];
  byDirection: BucketStat[];
  equity: { at: number; equity: number }[];
}

export function summarizeLearning(entries: JournalEntry[]): LearningSummary {
  const settledRows = entries.filter((e) => e.outcome);
  const all = bucket('all', settledRows);
  const lossesPnl = settledRows.reduce((a, e) => a + (e.outcome && e.outcome.pnl < 0 ? -e.outcome.pnl : 0), 0);
  const winsPnl = settledRows.reduce((a, e) => a + (e.outcome && e.outcome.pnl > 0 ? e.outcome.pnl : 0), 0);
  const rs = settledRows.map((e) => e.outcome?.rMultiple).filter((r): r is number => Number.isFinite(r));
  const group = (fn: (e: JournalEntry) => string): BucketStat[] => {
    const map = new Map<string, JournalEntry[]>();
    for (const e of settledRows) {
      const k = fn(e);
      if (!map.has(k)) map.set(k, []);
      map.get(k)!.push(e);
    }
    return [...map.entries()].map(([k, rows]) => bucket(k, rows)).sort((a, b) => b.n - a.n);
  };
  const equity = [...settledRows]
    .sort((a, b) => (a.outcome?.closedAt || 0) - (b.outcome?.closedAt || 0))
    .reduce<{ at: number; equity: number }[]>((acc, e) => {
      const prev = acc.length ? acc[acc.length - 1].equity : 0;
      acc.push({ at: e.outcome?.closedAt || e.at, equity: Math.round((prev + (e.outcome?.pnl || 0)) * 100) / 100 });
      return acc;
    }, []);

  // Educational letter grade from win rate + profit factor (not financial advice).
  let grade = '—';
  let gradeNoteAr = 'لسه بنجمع نتائج — نفّذ صفقات ورقية أكتر عشان يظهر تقييم.';
  if (all.n >= 8) {
    const pf = lossesPnl > 0 ? winsPnl / lossesPnl : winsPnl > 0 ? 2 : 0;
    const score = all.winRate * 60 + Math.min(2, pf) * 20 + Math.min(1, Math.max(0, all.avgR) / 1.5) * 20;
    grade = score >= 80 ? 'A' : score >= 65 ? 'B' : score >= 50 ? 'C' : score >= 35 ? 'D' : 'F';
    gradeNoteAr = grade === 'A' ? 'أداء قوي ومتسق — حافظ على نفس المخاطرة.'
      : grade === 'B' ? 'أداء جيد — ركّز على الخسائر الكبيرة وقلّلها.'
      : grade === 'C' ? 'أداء متوسط — راجع المدارس ذات النتائج السلبية.'
      : 'أداء ضعيف — استمر ورقيًا وراجع البوابات قبل أي تفكير في مخاطرة أكبر.';
  }

  return {
    settled: all.n, wins: all.wins, losses: all.losses, breakeven: all.breakeven,
    winRate: all.winRate, globalProb: all.prob,
    netPnl: all.pnl,
    profitFactor: lossesPnl > 0 ? Math.round((winsPnl / lossesPnl) * 100) / 100 : winsPnl > 0 ? 99 : 0,
    avgR: all.avgR,
    bestR: rs.length ? Math.max(...rs) : 0,
    worstR: rs.length ? Math.min(...rs) : 0,
    grade, gradeNoteAr,
    bySchool: group((e) => schoolOf(e.strategyId)),
    byRegime: group((e) => e.regime || 'unknown'),
    byFrame: group((e) => e.frame || '?'),
    byDirection: group((e) => e.direction),
    equity,
  };
}

export interface LearnedAdjustment {
  /** Points to add to the rule score (negative = de-prioritize). */
  adjust: number;
  prob: number;
  n: number;
  wins: number;
  losses: number;
  active: boolean;
  reasonAr: string;
}

/**
 * Suggest a bounded score adjustment for one school/regime bucket.
 * Requires >=5 settled outcomes; confidence scales with sample up to 20.
 * The adjustment is a SUGGESTION the UI explains — hard risk gates never move.
 */
export function learnedAdjustment(
  entries: JournalEntry[],
  school: SchoolKey,
  regime: string,
): LearnedAdjustment {
  const rows = entries.filter((e) => e.outcome && schoolOf(e.strategyId) === school && (!regime || e.regime === regime));
  const wins = rows.filter((e) => e.outcome?.status === 'win').length;
  const losses = rows.filter((e) => e.outcome?.status === 'loss').length;
  const n = wins + losses;
  const global = betaWinProbability(
    entries.filter((e) => e.outcome?.status === 'win').length,
    entries.filter((e) => e.outcome?.status === 'loss').length,
  );
  const prob = betaWinProbability(wins, losses);
  if (n < 5) {
    return { adjust: 0, prob, n, wins, losses, active: false, reasonAr: `عينة التعلم ${n}/5 — لا تعديل بعد.` };
  }
  const confidence = Math.min(1, n / 20);
  const raw = (prob - global) * 22; // up to ~±11 before confidence
  const adjust = Math.round(Math.max(-10, Math.min(10, raw * confidence)) * 10) / 10;
  const reasonAr = adjust > 0.5
    ? `نتائج هذه الخلية أفضل من المتوسط (${wins}ف/${losses}خ) — دعم +${adjust}.`
    : adjust < -0.5
      ? `نتائج هذه الخلية أضعف من المتوسط (${wins}ف/${losses}خ) — خفض ${adjust}.`
      : `نتائج قريبة من المتوسط (${wins}ف/${losses}خ) — لا تعديل.`;
  return { adjust, prob, n, wins, losses, active: Math.abs(adjust) >= 0.5, reasonAr };
}
