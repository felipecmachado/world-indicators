import {
  WORLD_PLACE,
  type ChangeWindow,
  type Indicator,
  type LineSet,
  type PlaceId,
  type ReportFilter,
} from '../indicators';
import { choosePlace, clearPlace, closePanel, closeSheets, openLedger } from './panelChoice';
import type { ViewChoice } from './viewChoice';

export type ReportView = 'indicator' | 'place' | 'groups';

export interface ReportChoice {
  view: ReportView;
  place: PlaceId;
  windowYears: ChangeWindow;
  filter: ReportFilter;
  lineSet: LineSet;
}

export interface ReportCell {
  indicator: Indicator;
  place: PlaceId;
}

export interface ReportCountry {
  indicator: Indicator;
  iso3: string;
}

export const REPORT_WINDOW: ChangeWindow = 10;

export const OPENING_REPORT: ReportChoice = {
  view: 'place',
  place: WORLD_PLACE,
  windowYears: REPORT_WINDOW,
  filter: 'all',
  lineSet: 'regions',
};

export function clearReportPlace(report: ReportChoice): ReportChoice {
  return { ...report, place: WORLD_PLACE };
}

function showChange(
  choice: ViewChoice,
  indicator: Indicator,
  windowYears: ChangeWindow,
): ViewChoice {
  return { ...choice, indicator, mode: 'change', windowYears, year: null };
}

export function openCell(
  choice: ViewChoice,
  { indicator, place }: ReportCell,
  windowYears: ChangeWindow,
): ViewChoice {
  return showChange(choosePlace(choice, place), indicator, windowYears);
}

export function openCountry(
  choice: ViewChoice,
  { indicator, iso3 }: ReportCountry,
  windowYears: ChangeWindow,
): ViewChoice {
  const uncompared = choice.panel === 'compare' ? closePanel(choice) : choice;
  return { ...showChange(clearPlace(uncompared), indicator, windowYears), iso3 };
}

export function openAllCountries(
  choice: ViewChoice,
  indicator: Indicator,
  windowYears: ChangeWindow,
): ViewChoice {
  return showChange(openLedger(clearPlace(closeSheets(choice))), indicator, windowYears);
}
