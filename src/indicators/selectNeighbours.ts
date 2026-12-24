import type { NeighbourValue } from './countryView';

export interface KnownNeighbour extends NeighbourValue {
  value: number;
  text: string;
}

function isKnown(neighbour: NeighbourValue): neighbour is KnownNeighbour {
  return neighbour.value !== null;
}

export function selectClosestNeighbours(
  neighbours: readonly NeighbourValue[],
  value: number,
  limit: number,
): KnownNeighbour[] {
  const distance = (neighbour: KnownNeighbour) => Math.abs(neighbour.value - value);
  return neighbours
    .filter(isKnown)
    .sort((a, b) => distance(a) - distance(b))
    .slice(0, limit)
    .sort((a, b) => a.value - b.value);
}
