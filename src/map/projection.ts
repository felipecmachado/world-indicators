import { geoGraticule, type GeoProjection } from 'd3-geo';
import { geoMiller } from 'd3-geo-projection';
import type { FeatureCollection } from 'geojson';

export const WORLD_WIDTH = 1600;

const BERING_STRAIT_ROTATION = -11;
const SIDE_MARGIN = 14;
const TOP_MARGIN = 26;
const NORTHERNMOST_LAND = 83.7;
const SOUTHERNMOST_LAND = -56.5;

export interface WorldProjection {
  projection: GeoProjection;
  height: number;
}

export function createWorldProjection(land: FeatureCollection): WorldProjection {
  const projection = geoMiller()
    .rotate([BERING_STRAIT_ROTATION, 0])
    .precision(0.3)
    .fitWidth(WORLD_WIDTH - 2 * SIDE_MARGIN, land);
  const top = projection([0, NORTHERNMOST_LAND])![1];
  const bottom = projection([0, SOUTHERNMOST_LAND])![1];
  const [x, y] = projection.translate();
  projection.translate([x + SIDE_MARGIN, y + TOP_MARGIN - top]);
  return { projection, height: bottom - top + 2 * TOP_MARGIN };
}

export const graticule = geoGraticule().step([15, 15])();
