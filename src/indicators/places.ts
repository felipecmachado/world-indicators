import type { Continent, Country } from '../data/types';
import { getLatest } from './series';
import type { Series } from './types';

export type BlocId = 'g7' | 'g20' | 'eu' | 'brics';

export type PowerId = 'greatpowers' | 'middlepowers' | 'emergingpowers';

export type RegionId = 'americas' | 'africa' | 'asia' | 'europe' | 'oceania';

export type GroupId = BlocId | PowerId | RegionId;

export type PlaceId = 'world' | GroupId;

type ListedId = BlocId | PowerId;

export interface Place {
  id: PlaceId;
  members: readonly string[];
  uncounted: readonly string[];
}

export type PlacesById = Readonly<Record<PlaceId, Place>>;

export const WORLD_PLACE = 'world';
export const BLOC_IDS: readonly BlocId[] = ['g7', 'g20', 'eu', 'brics'];
export const POWER_IDS: readonly PowerId[] = ['greatpowers', 'middlepowers', 'emergingpowers'];
export const REGION_IDS: readonly RegionId[] = ['americas', 'africa', 'asia', 'europe', 'oceania'];
export const GROUP_IDS: readonly GroupId[] = [...BLOC_IDS, ...POWER_IDS, ...REGION_IDS];
export const PLACE_IDS: readonly PlaceId[] = [WORLD_PLACE, ...GROUP_IDS];

const LISTED_MEMBERS: Readonly<Record<ListedId, readonly string[]>> = {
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
  greatpowers: ['USA', 'CHN', 'RUS', 'GBR', 'FRA', 'DEU', 'JPN'],
  middlepowers: [
    'ARG', 'AUS', 'BRA', 'CAN', 'IND', 'IDN', 'ITA',
    'KOR', 'MEX', 'SAU', 'ZAF', 'TUR', 'ESP',
  ],
  emergingpowers: ['ARG', 'BRA', 'CHN', 'IND', 'IDN', 'MEX', 'RUS', 'SAU', 'ZAF', 'TUR'],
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

export function isPowerId(id: PlaceId): id is PowerId {
  return POWER_IDS.some((power) => power === id);
}

export function isRegionId(id: PlaceId): id is RegionId {
  return REGION_IDS.some((region) => region === id);
}

export function buildPlaces(countries: readonly Country[], population: Series): PlacesById {
  const counted = countries.filter(({ iso3 }) => getLatest(population, iso3) !== null);
  const uncounted = countries.filter((country) => !counted.includes(country));
  const codes = new Set(counted.map(({ iso3 }) => iso3));
  const listInRegion = (candidates: readonly Country[], id: RegionId) =>
    candidates
      .filter(({ continent }) => REGION_CONTINENTS[id].includes(continent))
      .map(({ iso3 }) => iso3);
  const makeListed = (id: ListedId): Place => ({
    id,
    members: LISTED_MEMBERS[id].filter((iso3) => codes.has(iso3)),
    uncounted: [],
  });
  const makeRegion = (id: RegionId): Place => ({
    id,
    members: listInRegion(counted, id),
    uncounted: listInRegion(uncounted, id),
  });
  return {
    world: {
      id: WORLD_PLACE,
      members: [...codes],
      uncounted: uncounted.map(({ iso3 }) => iso3),
    },
    g7: makeListed('g7'),
    g20: makeListed('g20'),
    eu: makeListed('eu'),
    brics: makeListed('brics'),
    greatpowers: makeListed('greatpowers'),
    middlepowers: makeListed('middlepowers'),
    emergingpowers: makeListed('emergingpowers'),
    americas: makeRegion('americas'),
    africa: makeRegion('africa'),
    asia: makeRegion('asia'),
    europe: makeRegion('europe'),
    oceania: makeRegion('oceania'),
  };
}

export function listPlacesOf(places: PlacesById, iso3: string): GroupId[] {
  return GROUP_IDS.filter((id) => {
    const { members, uncounted } = places[id];
    return members.includes(iso3) || uncounted.includes(iso3);
  });
}
