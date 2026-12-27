import type { Messages } from '../i18n/messages';
import type { RankEnd } from '../i18n/phrases';
import { getChangeEnds, type DatedText } from './countryView';
import { formatMeasurement, formatShare } from './format';
import type { IndicatorView } from './indicatorView';
import { hasLevelMap, hasStatuses, isQuarterly, isSparse } from './lens';
import {
  dropEuroAreaRepeats,
  hasFlooredEnd,
  hasStarted,
  isEstimate,
  producesNone,
  type Measurement,
} from './measurements';
import { joinPeriods, type Period } from './periods';
import { findStatusSpan } from './statuses';
import { describeSinceYear } from './statusWording';
import type { Indicator } from './types';

export type LedgerGroup = 'ranked' | 'estimate' | 'floored' | 'started' | 'none';

export interface LedgerEntry {
  iso3: string;
  position: number;
  rank: number | null;
  value: number;
  text: string;
  period: Period;
  from: DatedText | null;
  to: DatedText | null;
  worldShare: string | null;
  since: string | null;
  isEuroAreaFigure: boolean;
  isRepeat: boolean;
  group: LedgerGroup;
}

export const LEDGER_GROUPS: readonly LedgerGroup[] = [
  'ranked',
  'estimate',
  'floored',
  'started',
  'none',
];

export function getFirstRank({ lens }: IndicatorView): RankEnd {
  if (hasStatuses(lens.indicator)) return 'lowest';
  return lens.indicator.change.goodDirection === 'down' ? 'lowest' : 'highest';
}

export function hasOwnPeriods(indicator: Indicator): boolean {
  return isSparse(indicator) || isQuarterly(indicator);
}

export function hasChangeEnds({ lens }: IndicatorView): boolean {
  return lens.windowYears !== null && hasLevelMap(lens.indicator);
}

export function describeLedgerPeriod(messages: Messages, { lens, span }: IndicatorView): string {
  const { indicator, windowYears } = lens;
  if (isQuarterly(indicator)) {
    return windowYears === null
      ? messages.latestQuarter
      : `${messages.latestQuarter}, ${messages.onYearEarlier('')}`;
  }
  if (span.from === null) return span.to;
  if (!isSparse(indicator)) return `${span.from} → ${span.to}`;
  const years = joinPeriods(span.from, span.to);
  return windowYears === null ? years : `${years}, ${messages.againstYearsEarlier(windowYears)}`;
}

function placeEntries(entries: LedgerEntry[], isRanking: boolean): LedgerEntry[] {
  let position = 0;
  let countedBefore = 0;
  return entries.map((entry, index) => {
    if (index === 0 || entry.value !== entries[index - 1].value) position = countedBefore + 1;
    if (!entry.isRepeat) countedBefore += 1;
    return { ...entry, position, rank: isRanking && entry.group === 'ranked' ? position : null };
  });
}

function getGroup(measurement: Measurement): LedgerGroup {
  if (isEstimate(measurement)) return 'estimate';
  if (hasFlooredEnd(measurement)) return 'floored';
  if (hasStarted(measurement)) return 'started';
  return producesNone(measurement) ? 'none' : 'ranked';
}

function getWorldShare(messages: Messages, { output }: Measurement): string | null {
  return output?.state === 'producing' && output.worldShare !== null
    ? formatShare(messages, output.worldShare)
    : null;
}

export function buildLedger(messages: Messages, view: IndicatorView): LedgerEntry[] {
  const sign = getFirstRank(view) === 'lowest' ? 1 : -1;
  const counted = new Set(dropEuroAreaRepeats(view.measurements.values()));
  const hasEnds = hasChangeEnds(view);
  const entries = [...view.measurements]
    .map(([iso3, measurement]): LedgerEntry => {
      const ends = hasEnds ? getChangeEnds(messages, view, iso3, measurement) : null;
      const { period, value } = measurement;
      const status = findStatusSpan(view.lens.indicator, view.series, iso3, period);
      return {
        iso3,
        position: 0,
        rank: null,
        value,
        text: formatMeasurement(messages, view.lens, measurement),
        period: status?.from ?? period,
        from: ends?.from ?? null,
        to: ends?.to ?? null,
        worldShare: getWorldShare(messages, measurement),
        since: status && describeSinceYear(messages, status),
        isEuroAreaFigure: measurement.isEuroArea && view.repeatedCount > 0,
        isRepeat: !counted.has(measurement),
        group: getGroup(measurement),
      };
    })
    .sort((a, b) => sign * (a.value - b.value));
  return LEDGER_GROUPS.flatMap((group) =>
    placeEntries(
      entries.filter((entry) => entry.group === group),
      !hasStatuses(view.lens.indicator),
    ),
  );
}
