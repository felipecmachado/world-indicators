import { listGroups, type FinderGroup, type FinderGroupId } from './finder';
import { PLACE_INDICATORS } from './placeReport';
import type { Indicator, IndicatorCategory } from './types';

export type ReportFilter = Exclude<FinderGroupId, 'recent'>;

export interface ReportTheme {
  category: IndicatorCategory;
  indicators: readonly Indicator[];
}

export const REPORT_GROUPS: readonly FinderGroup[] = listGroups(PLACE_INDICATORS, []);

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
