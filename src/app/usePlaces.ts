import { useCallback, useMemo } from 'react';
import type { Country } from '../data/types';
import {
  createPlaceReader,
  getPlaceIndicator,
  listPlaceCountries,
  WORLD_PLACE,
  type ChangeWindow,
  type Coverage,
  type GroupId,
  type Indicator,
  type PlaceId,
  type PlaceReport,
  type PlaceReports,
  type PlaceRequest,
  type SeriesByCode,
} from '../indicators';
import type { AtlasData, CountriesByCode } from './atlasData';
import { getPlaceCodes } from './loadOrder';
import { getPastYear, resolveView, type MapChoice, type ViewChoice } from './viewChoice';

export interface PlacesRequest {
  choice: ViewChoice;
  indicator: Indicator;
  countries: CountriesByCode;
  data: AtlasData | undefined;
  allSeries: SeriesByCode;
  failed: ReadonlySet<string>;
}

export interface PlacesState {
  place: PlaceId;
  group: GroupId | null;
  isOpen: boolean;
  indicator: Indicator;
  windowYears: ChangeWindow | null;
  chosenYear: string | null;
  members: readonly string[];
  memberCount: number | null;
  hasFailed: boolean;
  reports: PlaceReports | null;
  getReport: (placeId: PlaceId) => PlaceReport | null;
  getShownReport: (placeId: PlaceId) => PlaceReport | null;
  getLatestReport: (placeId: PlaceId) => PlaceReport | null;
}

interface PlaceScope extends Pick<PlaceRequest, 'windowYears' | 'chosenYear'> {
  shownWindow: ChangeWindow | null;
}

const LEVEL_WINDOW: ChangeWindow = 10;
const NO_MEMBERS: readonly string[] = [];

function pickScope(choice: MapChoice, coverage: Coverage | undefined): PlaceScope {
  if (!coverage) {
    return { windowYears: choice.windowYears, shownWindow: null, chosenYear: null };
  }
  const resolved = resolveView(choice, coverage);
  const pastYear = getPastYear(resolved);
  return {
    windowYears: resolved.changeWindow ?? LEVEL_WINDOW,
    shownWindow: resolved.lens.windowYears,
    chosenYear: pastYear === null ? null : `${pastYear}`,
  };
}

function listCountries(countries: CountriesByCode): Country[] {
  return [...countries.values()];
}

export function usePlaces(request: PlacesRequest): PlacesState {
  const { choice, countries, data, allSeries, failed } = request;
  const { place, isPlaceOpen, mode, windowYears: wanted, year } = choice;
  const indicator = getPlaceIndicator(request.indicator);
  const coverage = data?.byIndicator.get(indicator.id)?.coverage;
  const read = useMemo(
    () => (countries.size > 0 ? createPlaceReader(listCountries(countries)) : null),
    [countries],
  );
  const reports = useMemo(() => read?.(allSeries) ?? null, [read, allSeries]);
  const { windowYears, shownWindow, chosenYear } = pickScope(
    { indicator, mode, windowYears: wanted, year },
    coverage,
  );
  const getReport = useCallback(
    (placeId: PlaceId) =>
      reports?.getReport({ indicator, placeId, windowYears, chosenYear }) ?? null,
    [reports, indicator, windowYears, chosenYear],
  );
  const getShownReport = useCallback(
    (placeId: PlaceId) =>
      reports?.getReport({ indicator, placeId, windowYears: shownWindow, chosenYear }) ?? null,
    [reports, indicator, shownWindow, chosenYear],
  );
  const getLatestReport = useCallback(
    (placeId: PlaceId) =>
      reports?.getReport({ indicator, placeId, windowYears, chosenYear: null }) ?? null,
    [reports, indicator, windowYears],
  );

  const series = data?.byIndicator.get(indicator.id)?.series;
  const known = useMemo(() => {
    if (!reports) return undefined;
    const found = reports.places[place];
    return series ? listPlaceCountries(indicator, found, series) : found.members;
  }, [reports, place, indicator, series]);

  return {
    place,
    group: known && place !== WORLD_PLACE ? place : null,
    isOpen: isPlaceOpen,
    indicator,
    windowYears,
    chosenYear,
    members: place === WORLD_PLACE ? NO_MEMBERS : (known ?? NO_MEMBERS),
    memberCount: known?.length ?? null,
    hasFailed: getPlaceCodes(indicator).some((code) => failed.has(code)),
    reports,
    getReport,
    getShownReport,
    getLatestReport,
  };
}
