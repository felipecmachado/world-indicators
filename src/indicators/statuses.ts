import { getBandColors } from './colors';
import type { Period } from './periods';
import type { PlaceReport } from './placeReport';
import { WORLD_PLACE, type Place } from './places';
import { getHistory, getLatest } from './series';
import type { Indicator, Series, SeriesValue, StatusId } from './types';

export interface StatusRun {
  status: StatusId | null;
  from: Period;
  to: Period;
  years: number;
  isStartUnconfirmed: boolean;
  isEndUnconfirmed: boolean;
}

export interface StatusSpan extends StatusRun {
  status: StatusId;
  startsEarlier: boolean;
}

export interface StatusCount {
  status: StatusId;
  color: string;
  count: number;
}

export interface StatusChange {
  iso3: string;
  period: Period;
  from: StatusId;
  to: StatusId;
}

export function getStatus({ statuses }: Indicator, position: SeriesValue): StatusId | null {
  return position === null ? null : (statuses?.[position] ?? null);
}

export function getStatusColor(indicator: Indicator, status: StatusId): string {
  return getBandColors(indicator.scale)[indicator.statuses?.indexOf(status) ?? 0];
}

export function listStatusRuns(indicator: Indicator, series: Series, iso3: string): StatusRun[] {
  const runs: StatusRun[] = [];
  const unconfirmed = series.unconfirmedStarts[iso3] ?? '';
  for (const { period, value } of getHistory(series, iso3)) {
    const status = getStatus(indicator, value);
    const last = runs.at(-1);
    if (last?.status === status) {
      last.to = period;
      last.years += 1;
    } else {
      const isStartUnconfirmed = unconfirmed[series.periods.indexOf(period)] === '1';
      if (last) last.isEndUnconfirmed = isStartUnconfirmed;
      runs.push({
        status,
        from: period,
        to: period,
        years: 1,
        isStartUnconfirmed,
        isEndUnconfirmed: false,
      });
    }
  }
  return runs;
}

export function findStatusSpan(
  indicator: Indicator,
  series: Series,
  iso3: string,
  year: Period,
): StatusSpan | null {
  const run = listStatusRuns(indicator, series, iso3).find(
    ({ from, to }) => from <= year && year <= to,
  );
  if (!run || run.status === null) return null;
  return { ...run, status: run.status, startsEarlier: run.from === series.periods[0] };
}

export function countStatuses(
  indicator: Indicator,
  positions: readonly SeriesValue[],
): StatusCount[] {
  return (indicator.statuses ?? []).map((status, position) => ({
    status,
    color: getStatusColor(indicator, status),
    count: positions.filter((value) => value === position).length,
  }));
}

export function countFirstStatus({ rows }: PlaceReport): number {
  return rows.filter(({ level }) => level?.value === 0).length;
}

export function listStatusChanges(
  indicator: Indicator,
  series: Series,
  countryCodes: readonly string[],
  until: Period | null = null,
): StatusChange[] {
  return countryCodes
    .flatMap((iso3) =>
      listStatusRuns(indicator, series, iso3).flatMap((run, index, runs): StatusChange[] => {
        const before = runs[index - 1]?.status ?? null;
        return (until !== null && run.from > until) ||
          before === null || run.status === null || run.isStartUnconfirmed
          ? []
          : [{ iso3, period: run.from, from: before, to: run.status }];
      }),
    )
    .sort((a, b) => Number(b.period) - Number(a.period));
}

export function listPlaceCountries(
  { statuses }: Indicator,
  { id, members, uncounted }: Place,
  series: Series,
): readonly string[] {
  const isEveryone = id === WORLD_PLACE || statuses !== undefined;
  return [
    ...members,
    ...(isEveryone ? uncounted : uncounted.filter((iso3) => getLatest(series, iso3) !== null)),
  ];
}
