import type { Point } from './polygonGeometry';

const VALUES_PER_CURVE = 4;

function appendCurve(line: Point[], control: Point, end: Point, flatness: number): void {
  const start = line[line.length - 1];
  const bend = Math.hypot(
    start[0] - 2 * control[0] + end[0],
    start[1] - 2 * control[1] + end[1],
  );
  const steps = Math.max(1, Math.ceil(Math.sqrt(bend / 4 / flatness)));
  for (let step = 1; step <= steps; step++) {
    const t = step / steps;
    const [a, b, c] = [(1 - t) ** 2, 2 * t * (1 - t), t ** 2];
    line.push([
      a * start[0] + b * control[0] + c * end[0],
      a * start[1] + b * control[1] + c * end[1],
    ]);
  }
}

function flattenSubpath(subpath: string, flatness: number): Point[] {
  const [startX, startY, ...steps] = subpath.split(/[ ,q]+/).map(Number);
  const line: Point[] = [[startX, startY]];
  let x = startX;
  let y = startY;
  for (let i = 0; i + VALUES_PER_CURVE <= steps.length; i += VALUES_PER_CURVE) {
    const control: Point = [x + steps[i], y + steps[i + 1]];
    x += steps[i + 2];
    y += steps[i + 3];
    if (steps[i + 2] || steps[i + 3]) appendCurve(line, control, [x, y], flatness);
  }
  return line;
}

export function flattenWaterLine(path: string, flatness: number): Point[][] {
  return path
    .split('M')
    .filter(Boolean)
    .map((subpath) => flattenSubpath(subpath, flatness))
    .filter((line) => line.length > 1);
}
