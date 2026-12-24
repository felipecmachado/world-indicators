import type { Position } from 'geojson';

export function thinLine(line: Position[], minStep: number): Position[] {
  const last = line[line.length - 1];
  const kept = [line[0]];
  for (const point of line) {
    const [x, y] = kept[kept.length - 1];
    if (Math.hypot(point[0] - x, point[1] - y) >= minStep) kept.push(point);
  }
  return kept[kept.length - 1] === last ? kept : [...kept, last];
}
