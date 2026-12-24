import type { Messages } from '../i18n/messages';
import type { RankEnd } from '../i18n/phrases';
import { getChangeEnds, type DatedText } from './countryView';
import { formatShownValue } from './format';
import { isEstimate, type IndicatorView } from './indicatorView';
import { isQuarterly, isSparse } from './lens';
import type { Period } from './periods';
import type { Indicator } from './types';

export interface LedgerEntry {
  iso3: string;
  position: number;
  rank: number | null;
  value: number;
  text: string;
  period: Period;
  from: DatedText | null;
  to: DatedText | null;
  isEstimate: boolean;
}

export function getFirstRank({ lens }: IndicatorView): RankEnd {
  return lens.indicator.change.goodDirection === 'down' ? 'lowest' : 'highest';
}

export function hasOwnPeriods(indicator: Indicator): boolean {
  return isSparse(indicator) || isQuarterly(indicator);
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
  const years = `${span.from}–${span.to}`;
  return windowYears === null ? years : `${years}, ${messages.againstYearsEarlier(windowYears)}`;
}

function placeEntries(entries: LedgerEntry[]): LedgerEntry[] {
  let position = 0;
  return entries.map((entry, index) => {
    if (index === 0 || entry.value !== entries[index - 1].value) position = index + 1;
    return { ...entry, position, rank: entry.isEstimate ? null : position };
  });
}

export function buildLedger(messages: Messages, view: IndicatorView): LedgerEntry[] {
  const sign = getFirstRank(view) === 'lowest' ? 1 : -1;
  const entries = [...view.measurements]
    .map(([iso3, measurement]): LedgerEntry => {
      const ends = getChangeEnds(messages, view, iso3, measurement);
      return {
        iso3,
        position: 0,
        rank: null,
        value: measurement.value,
        text: formatShownValue(messages, view.lens, measurement.value),
        period: measurement.period,
        from: ends?.from ?? null,
        to: ends?.to ?? null,
        isEstimate: isEstimate(measurement),
      };
    })
    .sort((a, b) => sign * (a.value - b.value));
  return [
    ...placeEntries(entries.filter((entry) => !entry.isEstimate)),
    ...placeEntries(entries.filter((entry) => entry.isEstimate)),
  ];
}
