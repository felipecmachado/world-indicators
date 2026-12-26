import { COLLECTIONS } from './collections';
import { listThemeGroups, pickIndicators, type AllGroup, type ThemeGroup } from './finder';
import { PLACE_INDICATORS } from './placeReport';
import type { CollectionId, Indicator, IndicatorCategory } from './types';

export interface CollectionGroup {
  type: 'collection';
  id: CollectionId;
  indicators: readonly Indicator[];
}

export type ReportGroup = AllGroup | CollectionGroup | ThemeGroup;

export type ReportFilter = ReportGroup['id'];

export interface ReportTheme {
  category: IndicatorCategory;
  indicators: readonly Indicator[];
}

export const REPORT_GROUPS: readonly ReportGroup[] = [
  { type: 'all', id: 'all', indicators: PLACE_INDICATORS },
  ...COLLECTIONS.map(
    ({ id, indicatorIds }): CollectionGroup => ({
      type: 'collection',
      id,
      indicators: pickIndicators(PLACE_INDICATORS, indicatorIds),
    }),
  ),
  ...listThemeGroups(PLACE_INDICATORS),
];

export function isReportFilter(word: string): word is ReportFilter {
  return REPORT_GROUPS.some(({ id }) => id === word);
}

export function listReportIndicators(filter: ReportFilter): readonly Indicator[] {
  const group = REPORT_GROUPS.find(({ id }) => id === filter);
  return PLACE_INDICATORS.filter((indicator) => group?.indicators.includes(indicator));
}

export function listReportThemes(indicators: readonly Indicator[]): ReportTheme[] {
  const categories = new Set(indicators.map(({ category }) => category));
  return [...categories].map((category) => ({
    category,
    indicators: indicators.filter((indicator) => indicator.category === category),
  }));
}
