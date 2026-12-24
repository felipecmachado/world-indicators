import { geoProject } from 'd3-geo-projection';
import type { Feature, FeatureCollection, Position } from 'geojson';
import { feature, mesh } from 'topojson-client';
import type { Country, CountryGeometry, WaterLineTiles, World } from '../data/types';
import { fitLabel } from './labelFit';
import type { LabelFont } from './labelFont';
import { layOutGlyphs, type CountryGlyph } from './labelGlyphs';
import { buildLineTiles, buildSingleTile, type LineTile, type MapLine } from './lineTiles';
import { ringArea, type Point, type Ring } from './polygonGeometry';
import { createWorldProjection, graticule, WORLD_WIDTH } from './projection';
import { thinLine } from './thinLine';
import { flattenWaterLine } from './waterLinePath';

export interface CountryShape {
  country: Country;
  polygons: Ring[][];
}

export interface MapLineSet {
  waterLines: LineTile[];
  shading: LineTile[];
  ink: LineTile[];
}

export interface MapGeometry {
  width: number;
  height: number;
  shapes: CountryShape[];
  glyphs: CountryGlyph[];
  graticule: MapLine[];
  coarse: MapLineSet;
  fine: MapLineSet;
}

interface LineDetail {
  inkStep: number;
  shadingStep: number;
  flatness: number;
}

type MeshFilter = (a: object, b: object) => boolean;

const MAX_FONT_SIZE = WORLD_WIDTH * 0.0165;

export const BORDER_RANK = 0;
export const COASTLINE_RANK = 1;

const COARSE: LineDetail = { inkStep: 0.4, shadingStep: 1.6, flatness: 0.2 };
const FINE: LineDetail = { inkStep: 0, shadingStep: 0.7, flatness: 0.04 };

function polygonsOf(geometry: CountryGeometry): Ring[][] {
  return (geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates) as Ring[][];
}

function largestPolygon(polygons: Ring[][]): Ring[] | null {
  let largest: Ring[] | null = null;
  let largestArea = 0;
  for (const rings of polygons) {
    const area = ringArea(rings[0]);
    if (area > largestArea) {
      largest = rings;
      largestArea = area;
    }
  }
  return largest;
}

function createLabel(
  { country, polygons }: CountryShape,
  fallbackAnchor: Point,
  font: LabelFont,
): CountryGlyph[] {
  const rings = largestPolygon(polygons);
  if (!rings) return [];
  const text = country.name.toLocaleUpperCase('en');
  const metrics = font.measure(text);
  const placement = fitLabel({
    rings,
    fallbackAnchor,
    text: { widthEm: metrics.widthEm, letterCount: text.length },
    maxFontSize: MAX_FONT_SIZE,
  });
  if (!placement) return [];
  return layOutGlyphs(text, metrics, placement, font.middleAboveBaselineEm).map((glyph) => ({
    ...glyph,
    country,
  }));
}

function rankLines(lines: Position[][], rank: number): MapLine[] {
  return lines.map((points) => ({ points, rank }));
}

function thinLines(lines: MapLine[], minStep: number): MapLine[] {
  return lines.map(({ points, rank }) => ({ points: thinLine(points, minStep), rank }));
}

function flattenWaterLines(waterLines: WaterLineTiles[], flatness: number): MapLine[] {
  return waterLines.flatMap((paths, rank) =>
    rankLines(
      paths.flatMap((path) => flattenWaterLine(path, flatness)),
      rank,
    ),
  );
}

export function buildMapGeometry({ topology, waterLines }: World, font: LabelFont): MapGeometry {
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
    waterLines: buildTiles(flattenWaterLines(waterLines, detail.flatness)),
    shading: buildTiles(thinLines(outlines, detail.shadingStep)),
    ink: buildTiles(thinLines(outlines, detail.inkStep)),
  });
  const shapes = geoProject(land, projection).features.map(
    ({ properties, geometry }: Feature<CountryGeometry, Country>): CountryShape => ({
      country: properties,
      polygons: polygonsOf(geometry),
    }),
  );

  return {
    width: WORLD_WIDTH,
    height,
    shapes,
    glyphs: shapes.flatMap((shape) => {
      const { labelX, labelY } = shape.country;
      return createLabel(shape, projection([labelX, labelY]) as Point, font);
    }),
    graticule: rankLines(geoProject(graticule, projection).coordinates, 0),
    coarse: buildLineSet(COARSE, buildSingleTile),
    fine: buildLineSet(FINE, buildLineTiles),
  };
}
