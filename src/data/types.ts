import type { MultiPolygon, Polygon } from 'geojson';
import type { GeometryCollection, Topology } from 'topojson-specification';
import type { Language } from '../i18n/languages';

export type Continent =
  | 'Africa'
  | 'Asia'
  | 'Europe'
  | 'North America'
  | 'South America'
  | 'Oceania'
  | 'Seven seas (open ocean)';

export type TranslatedNames = Partial<Record<Exclude<Language, 'en'>, string>>;

export interface Country {
  iso3: string;
  name: string;
  nameLong: string;
  names?: TranslatedNames;
  shortNames?: TranslatedNames;
  continent: Continent;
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
