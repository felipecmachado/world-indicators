import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { geoArea } from 'd3-geo';
import { geoStitch } from 'd3-geo-projection';
import { neighbors, quantize } from 'topojson-client';
import { topology } from 'topojson-server';
import { presimplify, simplify } from 'topojson-simplify';
import { buildWaterLines } from './water-lines.mjs';

const SOURCE_URL =
  'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_countries_lakes.geojson';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CACHE_DIR = path.join(ROOT, '.cache', 'natural-earth');
const OUTPUT_DIR = path.join(ROOT, 'public', 'data');
const WORLD_FILE = path.join(OUTPUT_DIR, 'world.topo.json');
const WATER_LINES_FILE = path.join(OUTPUT_DIR, 'water-lines.json');

const MIN_TRIANGLE_AREA_DEG2 = 8e-4;
const MIN_POINTS_CLOSED_ARC = 10;
const MIN_POINTS_OPEN_ARC = 4;
const MIN_SLIVER_STERADIANS = 2e-8;
const QUANTIZATION = 1e5;

const WORLD_BANK_CODES = { KOS: 'XKX' };

async function downloadSource() {
  await rm(CACHE_DIR, { recursive: true, force: true });
  await mkdir(CACHE_DIR, { recursive: true });
  const response = await fetch(SOURCE_URL);
  if (!response.ok) throw new Error(`Download failed: HTTP ${response.status}`);
  const file = path.join(CACHE_DIR, 'countries.geojson');
  await writeFile(file, Buffer.from(await response.arrayBuffer()));
  return JSON.parse(await readFile(file, 'utf8'));
}

function resolveIso3(source) {
  const fallback = source.ISO_A3_EH === '-99' ? source.ADM0_A3 : source.ISO_A3_EH;
  return WORLD_BANK_CODES[source.ADM0_A3] ?? fallback;
}

function toCountry(source) {
  return {
    iso3: resolveIso3(source),
    name: source.NAME,
    nameLong: source.NAME_LONG,
    continent: source.CONTINENT,
    mapColor: source.MAPCOLOR7,
    labelX: source.LABEL_X,
    labelY: source.LABEL_Y,
    labelRank: source.LABELRANK,
    popEst: source.POP_EST,
  };
}

function polygonsOf(geometry) {
  return geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
}

function dropSlivers(polygons) {
  if (polygons.length === 1) return polygons;
  return polygons.filter(
    (coordinates) => geoArea({ type: 'Polygon', coordinates }) >= MIN_SLIVER_STERADIANS,
  );
}

function mergeByIso3(features) {
  const byIso3 = new Map();
  for (const { properties, geometry } of features) {
    const entry = byIso3.get(properties.iso3);
    if (!entry) {
      byIso3.set(properties.iso3, { properties, polygons: polygonsOf(geometry) });
      continue;
    }
    entry.polygons = [...entry.polygons, ...polygonsOf(geometry)];
    if (properties.popEst > entry.properties.popEst) entry.properties = properties;
  }
  return [...byIso3.values()].map(({ properties, polygons }) => ({
    type: 'Feature',
    properties,
    geometry: { type: 'MultiPolygon', coordinates: dropSlivers(polygons) },
  }));
}

function protectSmallShapes(topo) {
  for (const arc of topo.arcs) {
    const first = arc[0];
    const last = arc[arc.length - 1];
    const isClosed = first[0] === last[0] && first[1] === last[1];
    const keep = isClosed ? MIN_POINTS_CLOSED_ARC : MIN_POINTS_OPEN_ARC;
    [...arc]
      .sort((a, b) => b[2] - a[2])
      .slice(0, keep)
      .forEach((point) => {
        point[2] = Infinity;
      });
  }
  return topo;
}

function findSameColorNeighbors(geometries) {
  return neighbors(geometries).flatMap((adjacent, index) =>
    adjacent
      .filter((other) => other > index)
      .filter((other) => geometries[other].properties.mapColor === geometries[index].properties.mapColor)
      .map((other) => `${geometries[index].properties.name} / ${geometries[other].properties.name}`),
  );
}

const source = await downloadSource();
const features = source.features
  .filter((feature) => feature.properties.ADM0_A3 !== 'ATA')
  .map((feature) => ({
    type: 'Feature',
    properties: toCountry(feature.properties),
    geometry: feature.geometry,
  }));
const countries = geoStitch({ type: 'FeatureCollection', features: mergeByIso3(features) });

const full = topology({ countries });
const simplified = simplify(protectSmallShapes(presimplify(full)), MIN_TRIANGLE_AREA_DEG2);
const output = quantize(simplified, QUANTIZATION);
const worldJson = JSON.stringify(output);
const waterLinesJson = JSON.stringify(buildWaterLines(output));

await mkdir(OUTPUT_DIR, { recursive: true });
await writeFile(WORLD_FILE, worldJson);
await writeFile(WATER_LINES_FILE, waterLinesJson);

const { geometries } = output.objects.countries;
const countPoints = (topo) => topo.arcs.reduce((sum, arc) => sum + arc.length, 0);
const sizeOf = (json) => `${(Buffer.byteLength(json) / 1024).toFixed(0)} KB`;
const list = (items) => (items.length ? items.join(', ') : 'none');
const missingIso3 = geometries
  .filter(({ properties }) => !/^[A-Z]{3}$/.test(properties.iso3 ?? ''))
  .map(({ properties }) => properties.name);

console.log(`Countries: ${geometries.length} (from ${features.length} source features)`);
console.log(`Points: ${countPoints(full)} -> ${countPoints(simplified)}`);
console.log(`Files: world.topo.json ${sizeOf(worldJson)}, water-lines.json ${sizeOf(waterLinesJson)}`);
console.log(`Without iso3: ${list(missingIso3)}`);
console.log(`Without geometry: ${list(geometries.filter((g) => !g.arcs?.length).map((g) => g.properties.name))}`);
console.log(`Neighbours sharing a map colour: ${list(findSameColorNeighbors(geometries))}`);
