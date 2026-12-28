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
  isMarked: boolean;
}

export interface RankStripData {
  ticks: readonly RankTick[];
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
  iso3: string,
): RankStripData | null {
  if (hasStatuses(view.lens.indicator)) return null;
  const ranked = entries.filter((entry) => entry.group === 'ranked' && !entry.isRepeat);
  const own = entries.find((entry) => entry.iso3 === iso3 && entry.group === 'ranked');
  const marked = own?.isRepeat ? ranked.find(({ value }) => value === own.value) : own;
  const first = ranked.at(0);
  const last = ranked.at(-1);
  if (!marked || !first || !last || first.value === last.value) return null;
  return {
    ticks: ranked.map((entry) => ({
      iso3: entry.iso3,
      color: view.getFill(entry.iso3).color,
      isMarked: entry === marked,
    })),
    first: ranked.filter(({ value }) => value === first.value),
    last: ranked.filter(({ value }) => value === last.value),
  };
}
