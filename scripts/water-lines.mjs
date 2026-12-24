import { contours } from 'd3-contour';
import { geoProject } from 'd3-geo-projection';
import { feature, mesh } from 'topojson-client';
import { thinLine } from '../src/map/thinLine.ts';
import { chordThrough } from '../src/map/polygonGeometry.ts';
import { createWorldProjection, WORLD_WIDTH } from '../src/map/projection.ts';
import { buildPathTiles } from './path-tiles.mjs';

const DISTANCES = [1.6, 3.5, 5.8, 8.6];
const REACH = 10;
const CELL = 0.5;
const PADDING = 2 * REACH;
const MIN_STEP = 1.6;
const STEP_PER_DISTANCE = 0.45;

function distanceToSegment(x, y, [ax, ay], [bx, by]) {
  const dx = bx - ax;
  const dy = by - ay;
  const lengthSquared = dx * dx + dy * dy;
  const ratio = lengthSquared ? ((x - ax) * dx + (y - ay) * dy) / lengthSquared : 0;
  const t = Math.min(1, Math.max(0, ratio));
  return Math.hypot(x - ax - t * dx, y - ay - t * dy);
}

function createDistanceField(lines, worldHeight) {
  const columns = Math.ceil((WORLD_WIDTH + 2 * PADDING) / CELL);
  const rows = Math.ceil((worldHeight + 2 * PADDING) / CELL);
  const values = new Float32Array(columns * rows).fill(REACH);
  const toCell = (position) => (position + PADDING) / CELL - 0.5;
  const toPosition = (cell) => (cell + 0.5) * CELL - PADDING;

  for (const line of lines) {
    for (let i = 1; i < line.length; i++) {
      const [from, to] = [line[i - 1], line[i]];
      const firstColumn = Math.max(0, Math.floor(toCell(Math.min(from[0], to[0]) - REACH)));
      const lastColumn = Math.min(columns - 1, Math.ceil(toCell(Math.max(from[0], to[0]) + REACH)));
      const firstRow = Math.max(0, Math.floor(toCell(Math.min(from[1], to[1]) - REACH)));
      const lastRow = Math.min(rows - 1, Math.ceil(toCell(Math.max(from[1], to[1]) + REACH)));
      for (let row = firstRow; row <= lastRow; row++) {
        for (let column = firstColumn; column <= lastColumn; column++) {
          const distance = distanceToSegment(toPosition(column), toPosition(row), from, to);
          const index = row * columns + column;
          if (distance < values[index]) values[index] = distance;
        }
      }
    }
  }
  return { columns, rows, values };
}

export function buildWaterLines(topo) {
  const { countries } = topo.objects;
  const land = feature(topo, countries);
  const { projection, height } = createWorldProjection(land);
  const coastline = geoProject(
    mesh(topo, countries, (a, b) => a === b),
    projection,
  ).coordinates;
  const landRings = geoProject(land, projection)
    .features.flatMap(({ geometry }) =>
      geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates,
    )
    .map((rings) => {
      const xs = rings[0].map(([x]) => x);
      const ys = rings[0].map(([, y]) => y);
      const min = [xs, ys].map((values) => values.reduce((a, b) => Math.min(a, b)));
      const max = [xs, ys].map((values) => values.reduce((a, b) => Math.max(a, b)));
      return { rings, min, max };
    });
  const isOnLand = ([x, y]) =>
    landRings.some(
      ({ rings, min, max }) =>
        x >= min[0] && x <= max[0] && y >= min[1] && y <= max[1] && chordThrough(rings, [x, y], 0),
    );

  const { columns, rows, values } = createDistanceField(coastline, height);
  const trace = contours().size([columns, rows]);

  return DISTANCES.map((distance) =>
    buildPathTiles(
      trace
        .contour(values, distance)
        .coordinates.flat()
        .filter((ring) => !ring.some(([x, y]) => x === 0 || y === 0))
        .map((ring) => ring.map(([x, y]) => [x * CELL - PADDING, y * CELL - PADDING]))
        .filter((ring) => !isOnLand(ring[0]))
        .map((ring) => thinLine(ring, Math.max(MIN_STEP, distance * STEP_PER_DISTANCE)))
        .map((ring) => [...ring, ring[1]]),
    ),
  );
}
