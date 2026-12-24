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
  isLargestFirst = false,
): KnownNeighbour[] {
  const distance = (neighbour: KnownNeighbour) => Math.abs(neighbour.value - value);
  const sign = isLargestFirst ? -1 : 1;
  return neighbours
    .filter(isKnown)
    .sort((a, b) => distance(a) - distance(b))
    .slice(0, limit)
    .sort((a, b) => sign * (a.value - b.value));
}
