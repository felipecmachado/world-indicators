import {
  COMPARED_LEVELS,
  getHistoryCodes,
  INDICATORS,
  LISTED_LEVELS,
  POPULATION_SERIES_CODE,
  SERIES_CODES,
  type Indicator,
  type IndicatorId,
} from '../indicators';
import type { ViewChoice } from './viewChoice';

export type LoadChoice = Pick<ViewChoice, 'indicator' | 'iso3' | 'panel'>;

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

export function getNeededCodes({ indicator, iso3, panel }: LoadChoice): string[] {
  const hasHistory = iso3 !== null || panel !== null;
  return dropRepeats([indicator.seriesCode, ...(hasHistory ? listHistoryCodes(indicator) : [])]);
}

export function getRestCodes({ indicator, panel }: LoadChoice): string[] {
  const lists = panel === 'compare' ? [COMPARED_CODES, LISTED_CODES] : [LISTED_CODES, COMPARED_CODES];
  return dropRepeats([...listHistoryCodes(indicator), ...lists.flat(), ...SERIES_CODES]);
}

export function isHistoryPending(
  indicator: Indicator,
  hasSettled: (seriesCode: string) => boolean,
): boolean {
  return !listHistoryCodes(indicator).every(hasSettled);
}
