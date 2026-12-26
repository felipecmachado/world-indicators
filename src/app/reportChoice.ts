import {
  WORLD_PLACE,
  type ChangeWindow,
  type Indicator,
  type PlaceId,
  type ReportFilter,
} from '../indicators';
import { choosePlace } from './panelChoice';
import type { ViewChoice } from './viewChoice';

export type ReportView = 'place' | 'groups';

export interface ReportChoice {
  view: ReportView;
  place: PlaceId;
  windowYears: ChangeWindow;
  filter: ReportFilter;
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
};

export function clearReportPlace(report: ReportChoice): ReportChoice {
  return { ...report, place: WORLD_PLACE };
}

export function openCell(
  choice: ViewChoice,
  { indicator, place }: ReportCell,
  windowYears: ChangeWindow,
): ViewChoice {
  return { ...choosePlace(choice, place), indicator, mode: 'change', windowYears, year: null };
}
