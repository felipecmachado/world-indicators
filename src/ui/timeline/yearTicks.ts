import type { ChangeWindow, YearRange } from '../../indicators';

export interface YearTick {
  year: number;
  share: number;
  isLabelled: boolean;
  isMinor: boolean;
}

const LABEL_STEP = 5;
const MAJOR_STEP = 10;
const MIN_YEARS_TO_ENDS = 3;

export function getShare({ first, last }: YearRange, year: number): number {
  return last === first ? 1 : (year - first) / (last - first);
}

export function listYearTicks(years: YearRange): YearTick[] {
  const { first, last } = years;
  return Array.from({ length: last - first + 1 }, (_, index) => {
    const year = first + index;
    const isEnd = year === first || year === last;
    const isRound = year % LABEL_STEP === 0;
    const isClear = year - first >= MIN_YEARS_TO_ENDS && last - year >= MIN_YEARS_TO_ENDS;
    return {
      year,
      share: getShare(years, year),
      isLabelled: isEnd || (isRound && isClear),
      isMinor: !isEnd && year % MAJOR_STEP !== 0,
    };
  });
}

export function getSpanStart(
  years: YearRange,
  year: number,
  windowYears: ChangeWindow | null,
): number {
  return Math.max(0, getShare(years, year - (windowYears ?? 0)));
}
