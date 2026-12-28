import { readFileSync } from 'node:fs';
import { lab } from 'd3-color';
import { geoProject } from 'd3-geo-projection';
import { feature } from 'topojson-client';
import { describe, expect, it } from 'vitest';
import { getBandColors, NO_OUTPUT_FILL } from '../src/indicators/colors.ts';
import { createWorldProjection, WORLD_WIDTH } from '../src/map/projection.ts';
import { shadeColor } from '../src/theme/reliefShade.ts';
import { listCountryPixels } from './country-pixels.mjs';
import { decodeGrayPng, encodeGrayPng } from './png.mjs';

const NEUTRAL = 128;
const REACH = 127;
const LEAST_PIXELS = 40;
const LEAST_LAND_IN_BAND = 0.88;

const readData = (file) => readFileSync(new URL(`../public/data/${file}`, import.meta.url));

const topology = JSON.parse(readData('world.topo.json').toString('utf8'));
const land = feature(topology, topology.objects.countries);
const { projection } = createWorldProjection(land);
const relief = decodeGrayPng(readData('relief-small.png'), 'relief');

function countRises(geometry) {
  const counts = new Uint32Array(256);
  for (const index of listCountryPixels(geometry, relief.width, relief.width / WORLD_WIDTH)) {
    counts[relief.pixels[index]] += 1;
  }
  return counts;
}

const countries = geoProject(land, projection)
  .features.map(({ properties, geometry }) => ({
    name: properties.name,
    counts: countRises(geometry),
  }))
  .filter(({ counts }) => counts.reduce((sum, count) => sum + count, 0) >= LEAST_PIXELS);

const wholeLand = countries.reduce(
  (total, { counts }) => total.map((count, gray) => count + counts[gray]),
  new Uint32Array(256),
);

const DIVERGING_THRESHOLDS = [
  [-2, -1, 1, 2],
  [-3, -2, -1, 1, 2, 3],
];
const STATUS_THRESHOLDS = [
  [1, 2, 3],
  [1, 2, 3, 4],
];
const PALETTES = [
  getBandColors({ type: 'sequential', thresholds: [1, 2, 3, 4, 5] }),
  ...['up', 'down', null].flatMap((goodDirection) =>
    DIVERGING_THRESHOLDS.map((thresholds) =>
      getBandColors({ type: 'diverging', thresholds, goodDirection }),
    ),
  ),
  ...['brown', 'green'].flatMap((ramp) =>
    STATUS_THRESHOLDS.map((thresholds) => getBandColors({ type: 'status', ramp, thresholds })),
  ),
].map((bands) => [...bands, NO_OUTPUT_FILL.color]);

function findNearest(palette, { l, a, b }) {
  const distances = palette.map((color) => {
    const band = lab(color);
    return Math.hypot(band.l - l, band.a - a, band.b - b);
  });
  return palette[distances.indexOf(Math.min(...distances))];
}

function shadeEvery(color) {
  return Array.from({ length: 256 }, (_, gray) =>
    lab(shadeColor(color, (gray - NEUTRAL) / REACH)),
  );
}

function averageOf(counts, shades) {
  const total = counts.reduce((sum, count) => sum + count, 0);
  const mean = (channel) =>
    shades.reduce((sum, shade, gray) => sum + shade[channel] * counts[gray], 0) / total;
  return { l: mean('l'), a: mean('a'), b: mean('b') };
}

describe('relief', () => {
  it.each(PALETTES)('keeps every country in its own band: %s', (...palette) => {
    for (const color of palette) {
      const shades = shadeEvery(color);
      const moved = countries.filter(
        ({ counts }) => findNearest(palette, averageOf(counts, shades)) !== color,
      );
      expect(moved.map(({ name }) => name)).toEqual([]);
    }
  });

  it.each(PALETTES)('keeps most of the land closest to its own band: %s', (...palette) => {
    const total = wholeLand.reduce((sum, count) => sum + count, 0);
    for (const color of palette) {
      const inBand = shadeEvery(color).reduce(
        (sum, shade, gray) =>
          sum + (findNearest(palette, shade) === color ? wholeLand[gray] : 0),
        0,
      );
      expect(inBand / total).toBeGreaterThan(LEAST_LAND_IN_BAND);
    }
  });
});

describe('gray PNG', () => {
  it('reads back what it wrote', () => {
    const pixels = Uint8Array.from({ length: 12 }, (_, index) => index * 20);
    const { width, height, pixels: read } = decodeGrayPng(encodeGrayPng(pixels, 4, 3), 'sample');
    expect([width, height, [...read]]).toEqual([4, 3, [...pixels]]);
  });
});
