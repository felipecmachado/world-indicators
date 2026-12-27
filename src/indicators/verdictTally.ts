import type { PlaceVerdict, VerdictGap } from './placeReport';
import type { JudgedVerdict, UnjudgedVerdict } from './verdict';

export type JudgedTally = Record<JudgedVerdict, number>;

export type UnjudgedTally = Record<UnjudgedVerdict, number>;

export type GapTally = Record<VerdictGap, number>;

export interface VerdictTally {
  judged: JudgedTally;
  unjudged: UnjudgedTally;
  withoutVerdict: number;
  gaps: GapTally;
}

export function tallyVerdicts(reports: readonly PlaceVerdict[]): VerdictTally {
  const judged: JudgedTally = { improving: 0, slowing: 0, steady: 0, worsening: 0 };
  const unjudged: UnjudgedTally = { rising: 0, steady: 0, falling: 0 };
  const gaps: GapTally = {
    'not-averaged': 0,
    'no-recent-figure': 0,
    'not-enough-data': 0,
    'window-not-offered': 0,
    'no-output': 0,
    'below-floor': 0,
  };
  let withoutVerdict = 0;
  for (const { indicator, method, verdict, gap } of reports) {
    if (gap !== null) gaps[gap] += 1;
    if (method === 'not-averaged') continue;
    if (verdict === null) withoutVerdict += 1;
    else if (verdict === 'rising' || verdict === 'falling') unjudged[verdict] += 1;
    else if (indicator.change.goodDirection !== null) judged[verdict] += 1;
    else unjudged.steady += 1;
  }
  return { judged, unjudged, withoutVerdict, gaps };
}
