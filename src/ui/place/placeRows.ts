import { getDisplayName } from '../../data/displayName';
import type { CountriesByCode } from '../../app/atlasData';
import type { Messages } from '../../i18n';
import {
  formatMemberChange,
  formatPlaceChange,
  formatPlaceFigure,
  getPlaceName,
  hasChange,
  isEstimate,
  markEstimate,
  type Indicator,
  type MembersReport,
  type PlaceReport,
  type Verdict,
} from '../../indicators';

export interface PlaceCell {
  value: number;
  text: string;
  period: string;
}

export interface PlaceRow {
  id: string;
  name: string;
  figure: PlaceCell | null;
  change: PlaceCell | null;
  verdict: Verdict | null;
}

export type PlaceColumn = 'name' | 'figure' | 'change' | 'verdict';

export interface PlaceSort {
  column: PlaceColumn;
  isDescending: boolean;
}

const VERDICT_ORDER: readonly Verdict[] = [
  'improving',
  'slowing',
  'rising',
  'steady',
  'falling',
  'worsening',
];

export function getBestFirst(indicator: Indicator): PlaceSort {
  return {
    column: hasChange(indicator) ? 'change' : 'figure',
    isDescending: indicator.change.goodDirection !== 'down',
  };
}

export function toggleColumn(current: PlaceSort | null, column: PlaceColumn): PlaceSort {
  return current?.column === column
    ? { column, isDescending: !current.isDescending }
    : { column, isDescending: column === 'figure' || column === 'change' };
}

export function buildMemberRows(
  messages: Messages,
  { indicator, windowYears, rows }: MembersReport,
  countries: CountriesByCode,
): PlaceRow[] {
  return rows.flatMap(({ iso3, level, change, verdict }): PlaceRow[] => {
    const country = countries.get(iso3);
    if (!country) return [];
    return [
      {
        id: iso3,
        name: getDisplayName(messages.language, country),
        figure: level && {
          value: level.value,
          text: markEstimate(
            messages,
            formatPlaceFigure(messages, indicator, level.value).value,
            isEstimate(level),
          ),
          period: level.period,
        },
        change:
          change && windowYears !== null
            ? {
                value: change.value,
                text: markEstimate(
                  messages,
                  formatMemberChange(messages, indicator, windowYears, change),
                  isEstimate(change),
                ),
                period: change.basePeriod ?? change.period,
              }
            : null,
        verdict,
      },
    ];
  });
}

export function buildGroupRow(messages: Messages, report: PlaceReport): PlaceRow {
  const { indicator, placeId, figure, change, verdict } = report;
  return {
    id: placeId,
    name: getPlaceName(messages, placeId),
    figure: figure && {
      value: figure.value,
      text: markEstimate(
        messages,
        formatPlaceFigure(messages, indicator, figure.value).value,
        figure.isEstimate,
      ),
      period: figure.period,
    },
    change: change && {
      value: change.value,
      text: markEstimate(messages, formatPlaceChange(messages, indicator, change), isEstimate(change)),
      period: change.basePeriod,
    },
    verdict,
  };
}

function readColumn({ figure, change, verdict }: PlaceRow, column: PlaceColumn): number | null {
  if (column === 'figure') return figure?.value ?? null;
  if (column === 'change') return change?.value ?? null;
  return verdict === null ? null : VERDICT_ORDER.indexOf(verdict);
}

export function sortPlaceRows(
  rows: readonly PlaceRow[],
  sort: PlaceSort | null,
  locale: string,
): readonly PlaceRow[] {
  if (sort === null) return rows;
  const { compare } = new Intl.Collator(locale);
  const sign = sort.isDescending ? -1 : 1;
  return rows.toSorted((a, b) => {
    const byName = compare(a.name, b.name);
    if (sort.column === 'name') return sign * byName;
    const first = readColumn(a, sort.column);
    const second = readColumn(b, sort.column);
    if (first === null || second === null) {
      return Number(first === null) - Number(second === null) || byName;
    }
    return sign * (first - second) || byName;
  });
}
