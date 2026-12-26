import type { Continent, Country } from '../data/types';
import { makeIndicator, makeSeries, type SeriesMarks } from './fixtures';
import { createFigureReader, type FigureReader } from './placeFigures';
import { buildPlaces, type PlaceId } from './places';
import type { Indicator, Series, SeriesValue } from './types';

export type Continents = Readonly<Record<string, Continent>>;

export interface PlaceSetup {
  values: Record<string, SeriesValue[]>;
  placeId?: PlaceId;
  indicator?: Indicator;
  people?: Record<string, SeriesValue[]>;
  marks?: Partial<SeriesMarks>;
}

export const YEARS = [2020, 2021, 2022, 2023];

const AFRICANS: Continents = { AAA: 'Africa', BBB: 'Africa', CCC: 'Africa' };
const STEADY_PEOPLE: Record<string, SeriesValue[]> = {
  AAA: [60, 60, 60, 60],
  BBB: [30, 30, 30, 30],
  CCC: [10, 10, 10, 10],
};

export function makeCountries(continents: Continents): Country[] {
  return Object.entries(continents).map(([iso3, continent]) => ({
    iso3,
    name: iso3,
    nameLong: iso3,
    continent,
    mapColor: 1,
    labelX: 0,
    labelY: 0,
    labelRank: 1,
    popEst: 0,
  }));
}

export function makePopulation(values: Record<string, SeriesValue[]>): Series {
  return makeSeries(YEARS, values);
}

export function makeReader(setup: PlaceSetup): FigureReader {
  const { values, placeId = 'africa', indicator = makeIndicator(), people = STEADY_PEOPLE, marks } = setup;
  const countries = makeCountries(AFRICANS);
  const population = makePopulation(people);
  return createFigureReader({
    indicator,
    series: makeSeries(YEARS, values, marks),
    population,
    place: buildPlaces(countries, population)[placeId],
    countryCodes: Object.keys(values),
  });
}
