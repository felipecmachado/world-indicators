import {
  COMPARED_LEVELS,
  getHistoryCodes,
  INDICATORS,
  LISTED_LEVELS,
  listReportIndicators,
  PLACE_INDICATORS,
  POPULATION_SERIES_CODE,
  SERIES_CODES,
  WORLD_PLACE,
  type Indicator,
  type IndicatorId,
  type ReportFilter,
} from '../indicators';
import { listCompared } from './comparison';
import type { ViewChoice } from './viewChoice';

export type LoadChoice = Pick<
  ViewChoice,
  'indicator' | 'view' | 'iso3' | 'compared' | 'place' | 'isPlaceOpen'
>;

function listHistoryCodes(indicator: Indicator): string[] {
  const { annual, quarterly } = getHistoryCodes(indicator);
  return quarterly === null ? [annual] : [annual, quarterly];
}

function getCodes(ids: readonly IndicatorId[]): string[] {
  return INDICATORS.filter(({ id }) => ids.includes(id)).map(({ seriesCode }) => seriesCode);
}

function dropRepeats(codes: readonly string[]): string[] {
  return [...new Set(codes)];
}

const LISTED_CODES = [...getCodes(LISTED_LEVELS), POPULATION_SERIES_CODE];
const COMPARED_CODES = [...getCodes(COMPARED_LEVELS), POPULATION_SERIES_CODE];
const PAIRED_CODES = INDICATORS.map(listHistoryCodes).filter((codes) => codes.length > 1);

export const FIGURE_CODES: readonly string[] = dropRepeats([
  ...LISTED_CODES,
  ...COMPARED_CODES,
  ...PAIRED_CODES.flat(),
]);

export function getPlaceCodes(indicator: Indicator): string[] {
  return dropRepeats([getHistoryCodes(indicator).annual, POPULATION_SERIES_CODE]);
}

export function hasPlaceFigures({ view, place, isPlaceOpen }: LoadChoice): boolean {
  return isPlaceOpen || place !== WORLD_PLACE || view === 'time' || view === 'summary';
}

export function hasHistory({ view, iso3 }: LoadChoice): boolean {
  return iso3 !== null || view === 'ranking' || view === 'time';
}

export function getOnlyPicked({ view, compared }: LoadChoice): string | null {
  const picked = listCompared(compared);
  return view === 'summary' && picked.length === 1 ? picked[0] : null;
}

export function hasComparison(choice: LoadChoice): boolean {
  const { view, compared } = choice;
  return (view === 'time' && listCompared(compared).length > 0) || getOnlyPicked(choice) !== null;
}

export function getNeededCodes(choice: LoadChoice): string[] {
  const { indicator } = choice;
  return dropRepeats([
    indicator.seriesCode,
    ...(hasPlaceFigures(choice) ? getPlaceCodes(indicator) : []),
    ...(hasHistory(choice) ? listHistoryCodes(indicator) : []),
  ]);
}

export function getRestCodes(choice: LoadChoice): string[] {
  const { indicator } = choice;
  const lists = hasComparison(choice) ? [COMPARED_CODES, LISTED_CODES] : [LISTED_CODES, COMPARED_CODES];
  return dropRepeats([...listHistoryCodes(indicator), ...lists.flat(), ...SERIES_CODES]);
}

export function getReportCodes(filter: ReportFilter): string[] {
  const indicators = [...listReportIndicators(filter), ...PLACE_INDICATORS];
  return dropRepeats([POPULATION_SERIES_CODE, ...indicators.map(({ seriesCode }) => seriesCode)]);
}

export function isHistoryPending(
  indicator: Indicator,
  hasSettled: (seriesCode: string) => boolean,
): boolean {
  return !listHistoryCodes(indicator).every(hasSettled);
}
