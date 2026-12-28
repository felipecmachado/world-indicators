import type { RankOrder } from '../../i18n/phrases';
import {
  getFirstRank,
  hasStatuses,
  type IndicatorView,
  type LedgerEntry,
} from '../../indicators';

export interface RankTick {
  iso3: string;
  color: string;
}

export interface RankMark {
  iso3: string;
  text: string;
  percent: number;
}

export interface RankStripData {
  ticks: readonly RankTick[];
  marks: readonly RankMark[];
  first: readonly LedgerEntry[];
  last: readonly LedgerEntry[];
}

export function getRankOrder(view: IndicatorView): RankOrder {
  const isLowestFirst = getFirstRank(view) === 'lowest';
  if (view.lens.windowYears === null) return isLowestFirst ? 'lowest-level' : 'highest-level';
  return isLowestFirst ? 'largest-fall' : 'largest-rise';
}

export function buildRankStrip(
  view: IndicatorView,
  entries: readonly LedgerEntry[],
  codes: readonly string[],
): RankStripData | null {
  if (hasStatuses(view.lens.indicator)) return null;
  const ranked = entries.filter((entry) => entry.group === 'ranked' && !entry.isRepeat);
  const marks = entries
    .filter((entry) => entry.group === 'ranked' && codes.includes(entry.iso3))
    .map(({ iso3, value, text, isRepeat }): RankMark => {
      const index = ranked.findIndex((entry) =>
        isRepeat ? entry.value === value : entry.iso3 === iso3,
      );
      return { iso3, text, percent: ((index + 0.5) / ranked.length) * 100 };
    });
  const first = ranked.at(0);
  const last = ranked.at(-1);
  if (marks.length === 0 || !first || !last || first.value === last.value) return null;
  return {
    ticks: ranked.map((entry) => ({
      iso3: entry.iso3,
      color: view.getFill(entry.iso3).color,
    })),
    marks,
    first: ranked.filter(({ value }) => value === first.value),
    last: ranked.filter(({ value }) => value === last.value),
  };
}
