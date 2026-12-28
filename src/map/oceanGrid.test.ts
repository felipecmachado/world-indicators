import { readFileSync } from 'node:fs';
import type { FeatureCollection } from 'geojson';
import { feature } from 'topojson-client';
import { describe, expect, it } from 'vitest';
import { buildGridLevels, getGridShare } from './oceanGrid';
import { createWorldProjection, WORLD_WIDTH } from './projection';
import { fitScale, MIN_GROUP_ZOOM, NO_ROAM, SEA_ROOM } from './viewState';

const topology = JSON.parse(readFileSync('public/data/world.topo.json', 'utf8'));
const land = feature(topology, topology.objects.countries) as unknown as FeatureCollection;
const { projection, height } = createWorldProjection(land);
const levels = buildGridLevels(projection, height);

describe('buildGridLevels', () => {
  it('passes the edges of the screen at the smallest zoom', () => {
    const xs = levels[0].lines.flat().map(([x]) => x);
    const ys = levels[0].lines.flat().map(([, y]) => y);
    for (const screen of [
      { width: 390, height: 844 },
      { width: 2560, height: 1080 },
    ]) {
      const world = { width: WORLD_WIDTH, height };
      const frame = { world, screen, inset: { left: 0, right: 0, bottom: 0 }, minZoom: MIN_GROUP_ZOOM, roam: NO_ROAM };
      const scale = fitScale(frame) * MIN_GROUP_ZOOM;
      expect(Math.max(...xs)).toBeGreaterThan(WORLD_WIDTH / 2 + SEA_ROOM + screen.width / scale / 2);
      expect(Math.min(...ys)).toBeLessThan(height / 2 - SEA_ROOM - screen.height / scale / 2);
      expect(Math.max(...ys)).toBeGreaterThan(height / 2 + SEA_ROOM + screen.height / scale / 2);
    }
  });

  it('puts no line in two levels', () => {
    const verticals = levels.flatMap(({ lines }) =>
      lines.filter(([from, to]) => from[0] === to[0]).map(([from]) => from[0].toFixed(3)),
    );
    expect(new Set(verticals).size).toBe(verticals.length);
  });

  it('keeps the lines of the real parallels', () => {
    const equator = projection([0, 0])![1];
    const ys = levels[0].lines.flat().map(([, y]) => y);
    expect(ys.some((y) => Math.abs(y - equator) < 0.01)).toBe(true);
  });
});

describe('getGridShare', () => {
  it('adds finer lines as the map comes closer', () => {
    expect(getGridShare(10, 0.2)).toBe(1);
    expect(getGridShare(5, 0.24)).toBe(0);
    expect(getGridShare(5, 0.8)).toBe(1);
    expect(getGridShare(2.5, 1.8)).toBe(1);
    expect(getGridShare(0.625, 1.8)).toBe(0);
  });
});
