import { geoProject } from 'd3-geo-projection';
import type { Feature, FeatureCollection, Position } from 'geojson';
import { feature, mesh } from 'topojson-client';
import type { Country, CountryGeometry, World } from '../data/types';
import type { LabelFont } from './labelFont';
import { buildLineTiles, buildSingleTile, type LineTile, type MapLine } from './lineTiles';
import type { Point, Ring } from './polygonGeometry';
import { buildGridLevels } from './oceanGrid';
import { createWorldProjection, WORLD_WIDTH } from './projection';
import { thinLine } from './thinLine';

export interface GridLineSet {
  step: number;
  lines: MapLine[];
}

export interface CountryShape {
  country: Country;
  polygons: Ring[][];
  labelAnchor: Point;
}

export interface MapLineSet {
  shading: LineTile[];
  ink: LineTile[];
}

export interface MapGeometry {
  width: number;
  height: number;
  shapes: CountryShape[];
  font: LabelFont;
  grid: GridLineSet[];
  coarse: MapLineSet;
  fine: MapLineSet;
}

interface LineDetail {
  inkStep: number;
  shadingStep: number;
}

type MeshFilter = (a: object, b: object) => boolean;

export const BORDER_RANK = 0;
export const COASTLINE_RANK = 1;

const COARSE: LineDetail = { inkStep: 0.4, shadingStep: 1.6 };
const FINE: LineDetail = { inkStep: 0, shadingStep: 0.7 };

function polygonsOf(geometry: CountryGeometry): Ring[][] {
  return (geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates) as Ring[][];
}

function rankLines(lines: Position[][], rank: number): MapLine[] {
  return lines.map((points) => ({ points, rank }));
}

function thinLines(lines: MapLine[], minStep: number): MapLine[] {
  return lines.map(({ points, rank }) => ({ points: thinLine(points, minStep), rank }));
}

export function buildMapGeometry({ topology }: World, font: LabelFont): MapGeometry {
  const { countries } = topology.objects;
  const land = feature(topology, countries) as FeatureCollection<CountryGeometry, Country>;
  const { projection, height } = createWorldProjection(land);

  const projectLines = (isIncluded: MeshFilter): Position[][] =>
    geoProject(mesh(topology, countries, isIncluded), projection).coordinates.filter(
      (line) => line.length > 1,
    );

  const outlines = [
    ...rankLines(projectLines((a, b) => a !== b), BORDER_RANK),
    ...rankLines(projectLines((a, b) => a === b), COASTLINE_RANK),
  ];
  const buildLineSet = (
    detail: LineDetail,
    buildTiles: (lines: MapLine[]) => LineTile[],
  ): MapLineSet => ({
    shading: buildTiles(thinLines(outlines, detail.shadingStep)),
    ink: buildTiles(thinLines(outlines, detail.inkStep)),
  });
  const shapes = geoProject(land, projection).features.map(
    ({ properties, geometry }: Feature<CountryGeometry, Country>): CountryShape => ({
      country: properties,
      polygons: polygonsOf(geometry),
      labelAnchor: projection([properties.labelX, properties.labelY]) as Point,
    }),
  );

  return {
    width: WORLD_WIDTH,
    height,
    shapes,
    font,
    grid: buildGridLevels(projection, height).map(({ step, lines }) => ({
      step,
      lines: rankLines(lines, 0),
    })),
    coarse: buildLineSet(COARSE, buildSingleTile),
    fine: buildLineSet(FINE, buildLineTiles),
  };
}
