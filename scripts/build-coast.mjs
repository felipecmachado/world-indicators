import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { geoProject } from 'd3-geo-projection';
import { feature } from 'topojson-client';
import { COAST_MARGIN, createWorldProjection, WORLD_WIDTH } from '../src/map/projection.ts';
import { blurLines } from './blur.mjs';
import { listCountryPixels } from './country-pixels.mjs';
import { encodeWhitePng } from './png.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA_DIR = path.join(ROOT, 'public', 'data');
const FILE = 'coast.png';

const BLUR_PASSES = 3;
const SMOOTHING = 2;
const NEAR = { reach: 4, strength: 0.5 };
const SHELF = { reach: 13, strength: 0.5 };
const MAINLAND_RADIUS = 30;
const MAINLAND_GAIN = 3;
const DIAGONAL = Math.SQRT2;
const FULL = 255;

function measureDistances(isLand, width, height) {
  const distances = Float32Array.from(isLand, (land) => (land ? 0 : Infinity));
  const relax = (x, y, side) => {
    const at = y * width + x;
    const neighbours = [
      [x - side, y, 1],
      [x, y - side, 1],
      [x - side, y - side, DIAGONAL],
      [x + side, y - side, DIAGONAL],
    ];
    for (const [column, row, step] of neighbours) {
      if (column < 0 || column >= width || row < 0 || row >= height) continue;
      distances[at] = Math.min(distances[at], distances[row * width + column] + step);
    }
  };
  for (let y = 0; y < height; y += 1) for (let x = 0; x < width; x += 1) relax(x, y, 1);
  for (let y = height - 1; y >= 0; y -= 1) for (let x = width - 1; x >= 0; x -= 1) relax(x, y, -1);
  return distances;
}

function spread(values, width, height, radius) {
  const result = Float32Array.from(values);
  for (let pass = 0; pass < BLUR_PASSES; pass += 1) {
    blurLines(result, width, height, 1, width, radius);
    blurLines(result, height, width, width, 1, radius);
  }
  return result;
}

const topology = JSON.parse(await readFile(path.join(DATA_DIR, 'world.topo.json'), 'utf8'));
const land = feature(topology, topology.objects.countries);
const { projection, height: worldHeight } = createWorldProjection(land);
const [x, y] = projection.translate();
projection.translate([x + COAST_MARGIN, y + COAST_MARGIN]);

const width = WORLD_WIDTH + 2 * COAST_MARGIN;
const height = Math.round(worldHeight + 2 * COAST_MARGIN);
const isLand = new Uint8Array(width * height);
for (const { geometry } of geoProject(land, projection).features) {
  for (const index of listCountryPixels(geometry, width, 1)) isLand[index] = 1;
}

const distances = measureDistances(isLand, width, height);
const mainland = spread(isLand, width, height, MAINLAND_RADIUS);
const lightness = distances.map((distance, index) => {
  const near = NEAR.strength * Math.exp(-distance / NEAR.reach);
  const shelf = SHELF.strength * Math.exp(-distance / SHELF.reach);
  return near + shelf * Math.min(1, MAINLAND_GAIN * mainland[index]);
});
const opacities = Uint8Array.from(spread(lightness, width, height, SMOOTHING), (share) =>
  Math.round(FULL * Math.min(1, share)),
);
const png = encodeWhitePng(opacities, width, height);
await writeFile(path.join(DATA_DIR, FILE), png);
console.log(`${FILE}: ${width} x ${height}, ${Math.round(png.length / 1024)} KB`);
