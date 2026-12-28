import type { Country } from '../data/types';
import type { CountryPeers, PeersByCode } from './peers';
import type { ListedId } from './places';
import type { NeighbourIndex, Series } from './types';

export type FiguresByCode = ReadonlyMap<string, number>;

export interface PeerRequest {
  countries: readonly Pick<Country, 'iso3' | 'continent'>[];
  neighbours: NeighbourIndex;
  groups: Readonly<Record<ListedId, readonly string[]>>;
  income: FiguresByCode;
  population: FiguresByCode;
  economy: FiguresByCode;
}

const LIST_SIZE = 6;
const MAX_NEIGHBOUR_PEERS = 2;
const INCOME_WEIGHT = 1;
const POPULATION_WEIGHT = 0.5;

export function readLatestFigures(values: Series['values']): FiguresByCode {
  return new Map(
    Object.entries(values).flatMap(([iso3, figures]): [string, number][] => {
      const latest = figures.findLast((value) => value !== null) ?? null;
      return latest === null ? [] : [[iso3, latest]];
    }),
  );
}

function hasSameCountries(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((iso3) => b.includes(iso3));
}

export function buildPeers(request: PeerRequest): PeersByCode {
  const { countries, neighbours, groups, income, population, economy } = request;
  const continents = new Map(countries.map(({ iso3, continent }) => [iso3, continent]));

  const listNeighbours = (iso3: string): string[] =>
    (neighbours.get(iso3) ?? [])
      .filter((code) => economy.has(code) && continents.get(code) === continents.get(iso3))
      .sort((a, b) => (economy.get(b) ?? 0) - (economy.get(a) ?? 0));

  const listSimilar = (iso3: string): string[] => {
    const ownIncome = income.get(iso3);
    const ownPopulation = population.get(iso3);
    if (!ownIncome || !ownPopulation) return [];
    return countries
      .flatMap(({ iso3: code }) => {
        const otherIncome = income.get(code);
        const otherPopulation = population.get(code);
        if (code === iso3 || !otherIncome || !otherPopulation) return [];
        const distance = Math.hypot(
          INCOME_WEIGHT * Math.log(otherIncome / ownIncome),
          POPULATION_WEIGHT * Math.log(otherPopulation / ownPopulation),
        );
        return [{ code, distance }];
      })
      .sort((a, b) => a.distance - b.distance)
      .map(({ code }) => code);
  };

  const buildCountry = (iso3: string): CountryPeers | null => {
    const near = listNeighbours(iso3);
    const alike = listSimilar(iso3);
    const neighbour = near.slice(0, MAX_NEIGHBOUR_PEERS);
    const similar = alike
      .filter((code) => !neighbour.includes(code))
      .slice(0, LIST_SIZE - neighbour.length);
    const peers = [...neighbour, ...similar];
    if (peers.length === 0) return null;

    const isOnContinent = (code: string) => continents.get(code) === continents.get(iso3);
    const lists: [string, string[]][] = [
      ['neighbours', near],
      ['similar', alike],
      ['continent', alike.filter(isOnContinent)],
      ...Object.entries(groups)
        .filter(([, members]) => members.includes(iso3))
        .map(([id, members]): [string, string[]] => [
          id,
          alike.filter((code) => members.includes(code)),
        ]),
    ];
    return {
      peers: { neighbour, similar },
      lists: Object.fromEntries(
        lists
          .map(([id, codes]): [string, string[]] => [id, codes.slice(0, LIST_SIZE)])
          .filter(([, codes]) => codes.length > 0 && !hasSameCountries(codes, peers)),
      ),
    };
  };

  return Object.fromEntries(
    countries.flatMap(({ iso3 }) => {
      const peers = buildCountry(iso3);
      return peers ? [[iso3, peers]] : [];
    }),
  );
}
