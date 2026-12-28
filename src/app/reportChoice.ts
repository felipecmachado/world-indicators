import {
  WORLD_PLACE,
  type ChangeWindow,
  type Indicator,
  type LineSet,
  type PlaceId,
  type ReportFilter,
} from '../indicators';
import { openPlace } from './scope';
import { OPENING_LINES, type ViewChoice } from './viewChoice';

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

export const REPORT_WINDOW: ChangeWindow = 10;

export const OPENING_REPORT: ReportChoice = {
  view: 'place',
  place: WORLD_PLACE,
  windowYears: REPORT_WINDOW,
  filter: 'all',
  lineSet: OPENING_LINES,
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
  return showChange(openPlace({ ...choice, view: 'map' }, place), indicator, windowYears);
}
