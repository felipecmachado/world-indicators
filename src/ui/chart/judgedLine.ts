import type { JudgedSpan, Period, Verdict } from '../../indicators';
import { placeSpan, type ChartArea } from './chartScale';
import type { PlotSpan } from './linePath';

export interface JudgedPlot {
  verdict: Verdict;
  span: PlotSpan;
}

const VERDICTS: readonly Verdict[] = [
  'improving',
  'slowing',
  'rising',
  'steady',
  'falling',
  'worsening',
];

export function placeJudged(
  judged: JudgedSpan | null,
  periods: readonly Period[],
  area: ChartArea,
): JudgedPlot | null {
  if (!judged || judged.verdict === null) return null;
  const span = placeSpan(judged.span, periods, area);
  return span && { verdict: judged.verdict, span };
}

export function listVerdicts(plots: readonly (JudgedPlot | null)[]): Verdict[] {
  return VERDICTS.filter((verdict) => plots.some((plot) => plot?.verdict === verdict));
}
