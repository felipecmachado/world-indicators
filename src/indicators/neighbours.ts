import { neighbors } from 'topojson-client';
import type { WorldTopology } from '../data/types';
import type { NeighbourIndex } from './types';

function readCodes(topology: WorldTopology): string[] {
  return topology.objects.countries.geometries.map(({ properties }) =>
    properties && 'iso3' in properties ? properties.iso3 : '',
  );
}

export function getCountryCodes(topology: WorldTopology): string[] {
  return readCodes(topology).filter(Boolean);
}

export function buildNeighbourIndex(topology: WorldTopology): NeighbourIndex {
  const codes = readCodes(topology);
  const lists = neighbors(topology.objects.countries.geometries);
  return new Map(
    codes.map((code, index) => [code, lists[index].map((neighbour) => codes[neighbour])]),
  );
}
