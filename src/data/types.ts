import type { MultiPolygon, Polygon } from 'geojson';
import type { GeometryCollection, Topology } from 'topojson-specification';

export interface Country {
  iso3: string;
  name: string;
  nameLong: string;
  continent: string;
  mapColor: number;
  labelX: number;
  labelY: number;
  labelRank: number;
  popEst: number;
}

export type WorldObjects = Record<'countries', GeometryCollection<Country>>;

export type WorldTopology = Topology<WorldObjects>;

export type WaterLineTiles = string[];

export interface World {
  topology: WorldTopology;
  waterLines: WaterLineTiles[];
}

export type CountryGeometry = Polygon | MultiPolygon;
