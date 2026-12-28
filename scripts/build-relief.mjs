import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { geoProject } from 'd3-geo-projection';
import { feature } from 'topojson-client';
import { createWorldProjection, WORLD_WIDTH } from '../src/map/projection.ts';
import { blurLines } from './blur.mjs';
import { listCountryPixels } from './country-pixels.mjs';
import { requireShape } from './downloads.mjs';
import { encodeGrayPng } from './png.mjs';
import { readZipContent } from './zip.mjs';

const SOURCE_URL = 'https://naciscdn.org/naturalearth/50m/raster/SR_50M.zip';
const LABEL = 'Natural Earth relief';
const IMAGE = 'SR_50M.tif';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CACHE_FILE = path.join(ROOT, '.cache', 'relief', 'SR_50M.zip');
const DATA_DIR = path.join(ROOT, 'public', 'data');

const OUTPUTS = [
  { file: 'relief.png', width: 6144 },
  { file: 'relief-small.png', width: 4096 },
];

const FLAT_GRAY = 206;
const LIT_RANGE = 34;
const SHADED_RANGE = 78;
const NEUTRAL = 128;
const REACH = 127;
const GRAY_STEP = 8;
const BLUR_PASSES = 3;
const BROAD_RADIUS = 1;
const BROAD_STRENGTH = 2.6;
const MEAN_RADIUS = 12;
const CONTRAST_RADIUS = 6;
const LEAST_CONTRAST = 0.2;
const GAIN = 0.45;

const TIFF_WIDTH = 256;
const TIFF_HEIGHT = 257;
const TIFF_BITS = 258;
const TIFF_COMPRESSION = 259;
const TIFF_STRIPS = 273;
const TIFF_SHORT = 3;

async function readSource() {
  try {
    await access(CACHE_FILE);
  } catch {
    const response = await fetch(SOURCE_URL);
    if (!response.ok) throw new Error(`Download failed: HTTP ${response.status}`);
    await mkdir(path.dirname(CACHE_FILE), { recursive: true });
    await writeFile(CACHE_FILE, Buffer.from(await response.arrayBuffer()));
  }
  return readZipContent(await readFile(CACHE_FILE), IMAGE, LABEL).content;
}

function readGrayTiff(tiff) {
  requireShape(tiff.toString('latin1', 0, 2) === 'II', LABEL, 'not a little-endian TIFF');
  const directory = tiff.readUInt32LE(4);
  const tags = new Map();
  for (let left = tiff.readUInt16LE(directory), at = directory + 2; left > 0; left -= 1, at += 12) {
    const isShort = tiff.readUInt16LE(at + 2) === TIFF_SHORT;
    const count = tiff.readUInt32LE(at + 4);
    const value = isShort && count === 1 ? tiff.readUInt16LE(at + 8) : tiff.readUInt32LE(at + 8);
    tags.set(tiff.readUInt16LE(at), { count, value });
  }
  const [width, height] = [tags.get(TIFF_WIDTH).value, tags.get(TIFF_HEIGHT).value];
  const strips = tags.get(TIFF_STRIPS);
  requireShape(tags.get(TIFF_BITS).value === 8, LABEL, 'not 8-bit gray');
  requireShape(tags.get(TIFF_COMPRESSION).value === 1, LABEL, 'compressed TIFF');
  requireShape(strips.count === height, LABEL, 'more than one row in a strip');
  const rows = Array.from({ length: height }, (_, y) => {
    const start = tiff.readUInt32LE(strips.value + 4 * y);
    return tiff.subarray(start, start + width);
  });
  return { width, height, rows };
}

function toLight(gray) {
  const rise = gray - FLAT_GRAY;
  return Math.tanh(rise / (rise > 0 ? LIT_RANGE : SHADED_RANGE));
}

function createLightTable() {
  return Float32Array.from({ length: 256 }, (_, gray) => toLight(gray));
}

function listSamples(count, toSource, size, wraps) {
  return Array.from({ length: count }, (_, index) => {
    const position = toSource(index);
    const start = Math.floor(position);
    const keep = (value) => (wraps ? (value + size) % size : Math.min(size - 1, Math.max(0, value)));
    return { from: keep(start), to: keep(start + 1), share: position - start };
  });
}

function projectLight({ width, height, rows }, { projection, worldHeight }, columns, lines) {
  const light = createLightTable();
  const unit = WORLD_WIDTH / columns;
  const middle = projection([0, 0]);
  const xs = listSamples(
    columns,
    (x) => ((projection.invert([(x + 0.5) * unit, middle[1]])[0] + 540) % 360) * (width / 360) - 0.5,
    width,
    true,
  );
  const ys = listSamples(
    lines,
    (y) =>
      (90 - projection.invert([middle[0], ((y + 0.5) * worldHeight) / lines])[1]) * (height / 180) -
      0.5,
    height,
    false,
  );
  const field = new Float32Array(columns * lines);
  ys.forEach((row, y) => {
    const [upper, lower] = [rows[row.from], rows[row.to]];
    xs.forEach((column, x) => {
      const above = light[upper[column.from]] * (1 - column.share) + light[upper[column.to]] * column.share;
      const below = light[lower[column.from]] * (1 - column.share) + light[lower[column.to]] * column.share;
      field[y * columns + x] = above * (1 - row.share) + below * row.share;
    });
  });
  return field;
}

function averageAround(field, columns, lines, radius) {
  const cell = Math.round(columns / WORLD_WIDTH);
  const [width, height] = [Math.ceil(columns / cell), Math.ceil(lines / cell)];
  const means = new Float32Array(width * height);
  const counts = new Uint32Array(width * height);
  for (let y = 0; y < lines; y += 1) {
    for (let x = 0; x < columns; x += 1) {
      const target = Math.floor(y / cell) * width + Math.floor(x / cell);
      means[target] += field[y * columns + x];
      counts[target] += 1;
    }
  }
  counts.forEach((count, index) => {
    means[index] /= count;
  });
  for (let pass = 0; pass < BLUR_PASSES; pass += 1) {
    blurLines(means, width, height, 1, width, radius);
    blurLines(means, height, width, width, 1, radius);
  }
  return (x, y) => {
    const [left, top] = [(x + 0.5) / cell - 0.5, (y + 0.5) / cell - 0.5];
    const column = Math.min(width - 2, Math.max(0, Math.floor(left)));
    const row = Math.min(height - 2, Math.max(0, Math.floor(top)));
    const [across, down] = [left - column, top - row];
    const at = row * width + column;
    return (
      (means[at] * (1 - across) + means[at + 1] * across) * (1 - down) +
      (means[at + width] * (1 - across) + means[at + width + 1] * across) * down
    );
  };
}

function strengthenBroadForms(field, columns, lines) {
  const broadAt = averageAround(field, columns, lines, BROAD_RADIUS);
  return field.map((light, index) =>
    Math.tanh(light + BROAD_STRENGTH * broadAt(index % columns, Math.floor(index / columns))),
  );
}

function removeLocalMean(field, columns, lines) {
  const meanAt = averageAround(field, columns, lines, MEAN_RADIUS);
  return field.map((light, index) => light - meanAt(index % columns, Math.floor(index / columns)));
}

function evenOutContrast(field, columns, lines) {
  const squares = field.map((light) => light * light);
  const powerAt = averageAround(squares, columns, lines, CONTRAST_RADIUS);
  return field.map((light, index) => {
    const power = powerAt(index % columns, Math.floor(index / columns));
    return Math.tanh((light * GAIN) / (LEAST_CONTRAST + Math.sqrt(power)));
  });
}

function balanceCountries(field, countries, columns) {
  const pixelsPerUnit = columns / WORLD_WIDTH;
  const balanced = new Float32Array(field.length);
  for (const { geometry } of countries) {
    const pixels = listCountryPixels(geometry, columns, pixelsPerUnit);
    const mean = pixels.reduce((sum, index) => sum + field[index], 0) / pixels.length;
    for (const index of pixels) balanced[index] = field[index] - mean;
  }
  return balanced;
}

function toPixels(field) {
  return Uint8Array.from(field, (rise) => {
    const level = Math.round((rise * REACH) / GRAY_STEP) * GRAY_STEP;
    return Math.min(255, Math.max(1, NEUTRAL + level));
  });
}

const topology = JSON.parse(await readFile(path.join(DATA_DIR, 'world.topo.json'), 'utf8'));
const land = feature(topology, topology.objects.countries);
const { projection, height: worldHeight } = createWorldProjection(land);
const countries = geoProject(land, projection).features;
const source = readGrayTiff(await readSource());

for (const { file, width } of OUTPUTS) {
  const height = Math.round((width * worldHeight) / WORLD_WIDTH);
  const light = projectLight(source, { projection, worldHeight }, width, height);
  const forms = strengthenBroadForms(light, width, height);
  const relief = evenOutContrast(removeLocalMean(forms, width, height), width, height);
  const png = encodeGrayPng(toPixels(balanceCountries(relief, countries, width)), width, height);
  await writeFile(path.join(DATA_DIR, file), png);
  console.log(`${file}: ${width} x ${height}, ${(png.length / 1024 / 1024).toFixed(1)} MB`);
}
