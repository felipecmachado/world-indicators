import type { Polygon } from 'topojson-specification';
import { describe, expect, it } from 'vitest';
import type { Country, WorldTopology } from '../data/types';
import { buildNeighbourIndex, getCountryCodes } from './neighbours';

function makeCountry(iso3: string, arcs: number[]): Polygon<Country> {
  const properties: Country = {
    iso3,
    name: iso3,
    nameLong: iso3,
    continent: 'Africa',
    mapColor: 1,
    labelX: 0,
    labelY: 0,
    labelRank: 1,
    popEst: 1,
  };
  return { type: 'Polygon', arcs: [arcs], properties };
}

const TOPOLOGY: WorldTopology = {
  type: 'Topology',
  arcs: [
    [[1, 0], [1, 1]],
    [[1, 1], [0, 1], [0, 0], [1, 0]],
    [[1, 0], [2, 0], [2, 1], [1, 1]],
    [[5, 5], [6, 5], [6, 6], [5, 5]],
  ],
  objects: {
    countries: {
      type: 'GeometryCollection',
      geometries: [makeCountry('AAA', [0, 1]), makeCountry('BBB', [2, -1]), makeCountry('ISL', [3])],
    },
  },
};

describe('neighbours', () => {
  it('links countries that share a border', () => {
    expect(Object.fromEntries(buildNeighbourIndex(TOPOLOGY))).toEqual({
      AAA: ['BBB'],
      BBB: ['AAA'],
      ISL: [],
    });
  });

  it('lists the country codes of the map', () => {
    expect(getCountryCodes(TOPOLOGY)).toEqual(['AAA', 'BBB', 'ISL']);
  });
});
