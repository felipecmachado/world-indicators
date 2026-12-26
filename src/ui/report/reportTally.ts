import type { Messages } from '../../i18n';
import type { EmphasisedText } from '../../i18n/phrases';
import {
  tallyVerdicts,
  type ChangeWindow,
  type JudgedTally,
  type PlaceId,
  type PlaceReport,
} from '../../indicators';

export interface TallyTexts {
  judged: EmphasisedText | null;
  others: string;
  counts: JudgedTally;
}

function sum(counts: JudgedTally): number {
  return Object.values(counts).reduce((total, count) => total + count, 0);
}

export function describeTally(
  { report }: Messages,
  reports: readonly PlaceReport[],
  place: PlaceId,
  years: ChangeWindow,
): TallyTexts {
  const { judged, unjudged, gaps } = tallyVerdicts(reports);
  const others = [
    report.describeUnjudged({ tally: unjudged, hasJudged: sum(judged) > 0 }),
    report.describeGaps({
      missing: gaps['not-enough-data'] + gaps['no-recent-figure'],
      atZero: gaps['no-output'],
      belowFloor: gaps['below-floor'],
      notOffered: gaps['window-not-offered'],
      notAveraged: gaps['not-averaged'],
      years,
    }),
  ];
  return {
    judged: report.describeJudged({ place, years, tally: judged }),
    others: others.filter((text) => text !== null).join(' '),
    counts: judged,
  };
}
