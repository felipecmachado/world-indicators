export type Point = [number, number];
export type Ring = Point[];

export interface Interval {
  start: number;
  end: number;
}

export interface PrincipalAxis {
  centroid: Point;
  angle: number;
  elongation: number;
}

export function ringArea(ring: Ring): number {
  let doubled = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    doubled += ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1];
  }
  return Math.abs(doubled) / 2;
}

export function principalAxis(ring: Ring): PrincipalAxis {
  const [originX, originY] = ring[0];
  let area = 0;
  let sumX = 0;
  let sumY = 0;
  let sumXX = 0;
  let sumYY = 0;
  let sumXY = 0;

  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const x0 = ring[j][0] - originX;
    const y0 = ring[j][1] - originY;
    const x1 = ring[i][0] - originX;
    const y1 = ring[i][1] - originY;
    const cross = x0 * y1 - x1 * y0;
    area += cross / 2;
    sumX += ((x0 + x1) * cross) / 6;
    sumY += ((y0 + y1) * cross) / 6;
    sumXX += ((x0 * x0 + x0 * x1 + x1 * x1) * cross) / 12;
    sumYY += ((y0 * y0 + y0 * y1 + y1 * y1) * cross) / 12;
    sumXY += ((x0 * y1 + 2 * x0 * y0 + 2 * x1 * y1 + x1 * y0) * cross) / 24;
  }

  const meanX = sumX / area;
  const meanY = sumY / area;
  const varX = sumXX / area - meanX * meanX;
  const varY = sumYY / area - meanY * meanY;
  const covariance = sumXY / area - meanX * meanY;
  const spread = Math.hypot((varX - varY) / 2, covariance);
  const middle = (varX + varY) / 2;

  return {
    centroid: [originX + meanX, originY + meanY],
    angle: Math.atan2(2 * covariance, varX - varY) / 2,
    elongation: Math.sqrt((middle + spread) / Math.max(middle - spread, Number.EPSILON)),
  };
}

export function extentAlong(ring: Ring, angle: number): number {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  let min = Infinity;
  let max = -Infinity;
  for (const [x, y] of ring) {
    const position = x * cos + y * sin;
    min = Math.min(min, position);
    max = Math.max(max, position);
  }
  return max - min;
}

export function translateAlong([x, y]: Point, angle: number, distance: number): Point {
  return [x + Math.cos(angle) * distance, y + Math.sin(angle) * distance];
}

export function chordThrough(rings: Ring[], [x, y]: Point, angle: number): Interval | null {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  let start = -Infinity;
  let end = Infinity;
  let crossingsAhead = 0;

  for (const ring of rings) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const fromX = ring[j][0] - x;
      const fromY = ring[j][1] - y;
      const toX = ring[i][0] - x;
      const toY = ring[i][1] - y;
      const fromSide = fromY * cos - fromX * sin;
      const toSide = toY * cos - toX * sin;
      if (fromSide > 0 === toSide > 0) continue;

      const ratio = fromSide / (fromSide - toSide);
      const position =
        (fromX + (toX - fromX) * ratio) * cos + (fromY + (toY - fromY) * ratio) * sin;
      if (position > 0) {
        crossingsAhead++;
        end = Math.min(end, position);
      } else {
        start = Math.max(start, position);
      }
    }
  }

  return crossingsAhead % 2 === 1 ? { start, end } : null;
}
