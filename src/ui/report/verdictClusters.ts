import type { JudgedVerdict, PlaceReport, UnjudgedVerdict, Verdict } from '../../indicators';

export interface VerdictCluster {
  verdict: Verdict;
  isJudged: boolean;
  reports: readonly PlaceReport[];
}

const JUDGED: readonly JudgedVerdict[] = ['improving', 'slowing', 'steady', 'worsening'];
const UNJUDGED: readonly UnjudgedVerdict[] = ['rising', 'steady', 'falling'];

export function listVerdictClusters(reports: readonly PlaceReport[]): VerdictCluster[] {
  const pick = (verdict: Verdict, isJudged: boolean): VerdictCluster => ({
    verdict,
    isJudged,
    reports: reports.filter(
      (report) =>
        report.verdict === verdict && (report.indicator.change.goodDirection !== null) === isJudged,
    ),
  });
  return [
    ...JUDGED.map((verdict) => pick(verdict, true)),
    ...UNJUDGED.map((verdict) => pick(verdict, false)),
  ].filter(({ reports: { length } }) => length > 0);
}
