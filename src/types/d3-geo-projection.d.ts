declare module 'd3-geo-projection' {
  import type { GeoProjection } from 'd3-geo';
  import type { GeoJSON } from 'geojson';

  export function geoMiller(): GeoProjection;
  export function geoProject<T extends GeoJSON>(object: T, projection: GeoProjection): T;
}
