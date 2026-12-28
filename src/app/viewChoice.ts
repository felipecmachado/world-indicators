import {
  createChangeLens,
  createLevelLens,
  hasChangeMap,
  hasLevelMap,
  INDICATORS,
  WORLD_PLACE,
  type ChangeWindow,
  type Coverage,
  type Indicator,
  type IndicatorLens,
  type IndicatorMode,
  type LineSet,
  type PlaceId,
  type YearRange,
} from '../indicators';
import type { ComparedSlots } from './comparison';
import type { PageList } from './pageList';

export type ViewName = 'map' | 'ranking' | 'time' | 'summary';

export const VIEW_NAMES: readonly ViewName[] = ['map', 'ranking', 'time', 'summary'];

export interface MapChoice {
  indicator: Indicator;
  mode: IndicatorMode;
  windowYears: ChangeWindow;
  year: number | null;
}

export interface ViewChoice extends MapChoice {
  view: ViewName;
  iso3: string | null;
  compared: ComparedSlots;
  place: PlaceId;
  isPlaceOpen: boolean;
  lineSet: LineSet;
  pageList: PageList | null;
}

export interface ChosenYear {
  years: YearRange;
  year: number;
  isLatest: boolean;
}

export interface ResolvedView {
  lens: IndicatorLens;
  chosenYear: ChosenYear | null;
  changeWindow: ChangeWindow | null;
}

export function getPastYear({ chosenYear }: ResolvedView): number | null {
  return chosenYear === null || chosenYear.isLatest ? null : chosenYear.year;
}

export const DEFAULT_WINDOW: ChangeWindow = 3;

export const OPENING_LINES: LineSet = 'regions';

export const OPENING_VIEW: ViewChoice = {
  indicator: INDICATORS[0],
  mode: 'change',
  windowYears: DEFAULT_WINDOW,
  year: null,
  view: 'map',
  iso3: null,
  compared: [],
  place: WORLD_PLACE,
  isPlaceOpen: false,
  lineSet: OPENING_LINES,
  pageList: null,
};

export function pickWindow(windows: readonly ChangeWindow[], wanted: ChangeWindow): ChangeWindow | undefined {
  return windows.findLast((window) => window <= wanted) ?? windows.at(0);
}

function pickLens({ indicator, mode }: MapChoice, window: ChangeWindow | null): IndicatorLens {
  const isLevel = mode === 'level' && hasLevelMap(indicator);
  return isLevel || window === null || !hasChangeMap(indicator)
    ? createLevelLens(indicator)
    : createChangeLens(indicator, window);
}

function pickYear(years: YearRange, { windowYears }: IndicatorLens, wanted: number | null): ChosenYear {
  const { last } = years;
  const first = years.first + (windowYears ?? 0);
  const year = Math.min(last, Math.max(first, wanted ?? last));
  return { years: { first, last }, year, isLatest: year === last };
}

export function resolveView(choice: MapChoice, coverage: Coverage): ResolvedView {
  const { years, windows } = coverage;
  const changeWindow = pickWindow(windows, choice.windowYears) ?? null;
  const lens = pickLens(choice, changeWindow);
  return { lens, chosenYear: years && pickYear(years, lens, choice.year), changeWindow };
}
