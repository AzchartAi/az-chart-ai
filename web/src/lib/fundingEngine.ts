/**
 * Funding-harvest audit: runs the pure funding-extreme candidates through
 * the same deterministic trade-plan builder + bar-by-bar evaluator as every
 * school, nets out round-trip costs, and grades the series with the factory
 * verdict. Nothing here places orders — the FactoryPanel decides, on paper.
 */
import type { BarLite } from './marketContext';
import {
  currentFundingSignal,
  detectFundingCandidates,
  type FundingCandidate,
  type FundingOptions,
  type FundingPoint,
} from './funding';
import { buildTradePlan, evaluatePlan, summarise, type BacktestSummary, type TradePlan } from './tradePlan';
import { factoryVerdict, type FactoryVerdict } from './costs';

export interface FundingAudit {
  candidates: FundingCandidate[];
  summary: BacktestSummary;
  verdict: FactoryVerdict;
  /** Live candidate anchored on the last bar, with its full plan, or null. */
  futureCandidate: FundingCandidate | null;
  futurePlan: TradePlan | null;
}

export function auditFunding(
  bars: BarLite[],
  funding: FundingPoint[],
  frame = '1h',
  symbolKey = '',
  opts: FundingOptions = {},
): FundingAudit {
  const clean = (bars || []).filter((b) => b && Number.isFinite(b.c) && b.c > 0);
  const candidates = detectFundingCandidates(clean, funding, opts);
  // Even sampling if a very long history produces many candidates, so the
  // audit stays bounded in the browser (same convention as schoolEngine).
  const sampled = candidates.length > 200
    ? candidates.filter((_, i) => i % Math.ceil(candidates.length / 200) === 0)
    : candidates;

  const evaluated = sampled.map((candidate) => {
    const plan = buildTradePlan({
      school: 'quant',
      frame,
      direction: candidate.direction,
      bars: clean,
      index: candidate.index,
      pattern: candidate.pattern,
      id: `funding-${symbolKey || 'sym'}-${frame}-${candidate.index}`,
    });
    return { plan, evaluation: evaluatePlan(plan, clean, 160) };
  });

  const summary = summarise(evaluated);
  const netSeries = evaluated
    .filter((item) => item.evaluation.completed)
    .map((item) => item.evaluation.netRMultiple ?? (item.evaluation.rMultiple - (item.evaluation.costR ?? 0)));
  const verdict = factoryVerdict(netSeries, { avgCostR: summary.avgCostR });

  const futureCandidate = currentFundingSignal(clean, funding, opts);
  let futurePlan: TradePlan | null = null;
  if (futureCandidate && clean.length) {
    futurePlan = buildTradePlan({
      school: 'quant',
      frame,
      direction: futureCandidate.direction,
      bars: clean,
      index: clean.length - 1,
      pattern: futureCandidate.pattern,
      id: `funding-${symbolKey || 'sym'}-${frame}-future`,
    });
  }

  return { candidates, summary, verdict, futureCandidate, futurePlan };
}
