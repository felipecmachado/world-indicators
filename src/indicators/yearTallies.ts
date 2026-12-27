import type { Period } from './periods';
import type { PlaceReport, PlaceReports, PlaceVerdict } from './placeReport';
import { tallyVerdicts } from './verdictTally';

export interface YearTally {
  year: Period | null;
  better: number;
  steady: number;
  worse: number;
  total: number;
  share: number | null;
}

export type CountYears = (hasTime: () => boolean) => readonly YearTally[] | null;

const MIN_JUDGED_SHARE = 0.5;

function tallyYear(
  year: Period | null,
  reports: readonly PlaceVerdict[],
  leastJudged: number,
): YearTally {
  const { improving, slowing, steady, worsening } = tallyVerdicts(reports).judged;
  const better = improving + slowing;
  const total = better + steady + worsening;
  const share = total > 0 && total >= leastJudged ? better / total : null;
  return { year, better, steady, worse: worsening, total, share };
}

export function createYearCounter(
  { getVerdict }: PlaceReports,
  current: readonly PlaceReport[],
): CountYears {
  const now = tallyYear(null, current, 0);
  const judged = current.filter(({ indicator }) => indicator.change.goodDirection !== null);
  const waiting = now.total === 0 ? [] : judged[0].series.periods.slice(0, -1);
  const years: YearTally[] = [];

  const readYear = (year: Period): PlaceVerdict[] =>
    judged.flatMap(
      ({ indicator, placeId, windowYears }) =>
        getVerdict({ indicator, placeId, windowYears, chosenYear: year }) ?? [],
    );

  return (hasTime) => {
    do {
      const year = waiting.shift();
      if (year === undefined) break;
      const tally = tallyYear(year, readYear(year), now.total * MIN_JUDGED_SHARE);
      if (years.length > 0 || tally.share !== null) years.push(tally);
    } while (hasTime());
    if (waiting.length > 0) return null;
    return now.total === 0 ? [] : [...years, now];
  };
}
