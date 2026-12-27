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
import type { ViewChoice } from './viewChoice';

export type LoadChoice = Pick<
  ViewChoice,
  'indicator' | 'iso3' | 'panel' | 'place' | 'isPlaceOpen'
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

export function hasPlaceFigures({ place, isPlaceOpen }: LoadChoice): boolean {
  return isPlaceOpen || place !== WORLD_PLACE;
}

export function getNeededCodes(
  choice: LoadChoice,
  hasPlace: boolean = hasPlaceFigures(choice),
): string[] {
  const { indicator, iso3, panel } = choice;
  const hasHistory = iso3 !== null || panel !== null;
  return dropRepeats([
    indicator.seriesCode,
    ...(hasPlace ? getPlaceCodes(indicator) : []),
    ...(hasHistory ? listHistoryCodes(indicator) : []),
  ]);
}

export function getRestCodes({ indicator, panel }: Pick<LoadChoice, 'indicator' | 'panel'>): string[] {
  const lists = panel === 'compare' ? [COMPARED_CODES, LISTED_CODES] : [LISTED_CODES, COMPARED_CODES];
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
