import type { Continent, Country } from '../data/types';
import { getLatest } from './series';
import type { Series } from './types';

export type BlocId = 'g7' | 'g20' | 'eu' | 'brics';

export type RegionId = 'americas' | 'africa' | 'asia' | 'europe' | 'oceania';

export type GroupId = BlocId | RegionId;

export type PlaceId = 'world' | GroupId;

export interface Place {
  id: PlaceId;
  members: readonly string[];
}

export type PlacesById = Readonly<Record<PlaceId, Place>>;

export const WORLD_PLACE = 'world';
export const BLOC_IDS: readonly BlocId[] = ['g7', 'g20', 'eu', 'brics'];
export const REGION_IDS: readonly RegionId[] = ['americas', 'africa', 'asia', 'europe', 'oceania'];
export const GROUP_IDS: readonly GroupId[] = [...BLOC_IDS, ...REGION_IDS];
export const PLACE_IDS: readonly PlaceId[] = [WORLD_PLACE, ...GROUP_IDS];

const BLOC_MEMBERS: Readonly<Record<BlocId, readonly string[]>> = {
  g7: ['CAN', 'FRA', 'DEU', 'ITA', 'JPN', 'GBR', 'USA'],
  g20: [
    'ARG', 'AUS', 'BRA', 'CAN', 'CHN', 'FRA', 'DEU', 'IND', 'IDN', 'ITA',
    'JPN', 'MEX', 'RUS', 'SAU', 'ZAF', 'KOR', 'TUR', 'GBR', 'USA',
  ],
  eu: [
    'AUT', 'BEL', 'BGR', 'HRV', 'CYP', 'CZE', 'DNK', 'EST', 'FIN',
    'FRA', 'DEU', 'GRC', 'HUN', 'IRL', 'ITA', 'LVA', 'LTU', 'LUX',
    'MLT', 'NLD', 'POL', 'PRT', 'ROU', 'SVK', 'SVN', 'ESP', 'SWE',
  ],
  brics: ['BRA', 'RUS', 'IND', 'CHN', 'ZAF', 'EGY', 'ETH', 'IRN', 'ARE', 'IDN'],
};

const REGION_CONTINENTS: Readonly<Record<RegionId, readonly Continent[]>> = {
  americas: ['North America', 'South America'],
  africa: ['Africa'],
  asia: ['Asia'],
  europe: ['Europe'],
  oceania: ['Oceania'],
};

export function isPlaceId(word: string): word is PlaceId {
  return PLACE_IDS.some((id) => id === word);
}

export function isRegionId(id: PlaceId): id is RegionId {
  return REGION_IDS.some((region) => region === id);
}

export function buildPlaces(countries: readonly Country[], population: Series): PlacesById {
  const counted = countries.filter(({ iso3 }) => getLatest(population, iso3) !== null);
  const codes = new Set(counted.map(({ iso3 }) => iso3));
  const makeBloc = (id: BlocId): Place => ({
    id,
    members: BLOC_MEMBERS[id].filter((iso3) => codes.has(iso3)),
  });
  const makeRegion = (id: RegionId): Place => ({
    id,
    members: counted
      .filter(({ continent }) => REGION_CONTINENTS[id].includes(continent))
      .map(({ iso3 }) => iso3),
  });
  return {
    world: { id: WORLD_PLACE, members: [...codes] },
    g7: makeBloc('g7'),
    g20: makeBloc('g20'),
    eu: makeBloc('eu'),
    brics: makeBloc('brics'),
    americas: makeRegion('americas'),
    africa: makeRegion('africa'),
    asia: makeRegion('asia'),
    europe: makeRegion('europe'),
    oceania: makeRegion('oceania'),
  };
}
