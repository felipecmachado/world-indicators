import type { Layer, LayerProps } from '@deck.gl/core';
import { PathLayer, TextLayer, type TextLayerProps } from '@deck.gl/layers';
import type { Country } from '../data/types';
import { LABEL_INK, pickReadable, type CountryFill } from '../theme/fill';
import { parseColor, type Rgba } from './color';
import { CrispGlyphLayer, SDF_RADIUS } from './crispGlyphLayer';
import { HatchedPolygonLayer, toStripeAttribute } from './hatchedPolygonLayer';
import { LABEL_FONT_FAMILY, LABEL_FONT_WEIGHT } from './labelFont';
import type { CountryGlyph } from './labelGlyphs';
import type { VisibleGlyphs } from './labelVisibility';
import type { LineTile, MapLine } from './lineTiles';
import { listLabelCharacters } from './mapLabels';
import {
  BORDER_RANK,
  COASTLINE_RANK,
  type CountryShape,
  type MapGeometry,
  type MapLineSet,
} from './mapGeometry';
import type { Point, Ring } from './polygonGeometry';
import { overlaps, type Bounds } from './viewState';

export type GetFill = (country: Country) => CountryFill;

export interface ComparedShape {
  slot: number;
  color: string;
  shape: CountryShape;
}

export interface MapScene {
  zoom: number;
  scale: number;
  bounds: Bounds;
  getFill: GetFill;
  hovered: CountryShape | null;
  selected: CountryShape | null;
  compared: ComparedShape[];
  members: readonly CountryShape[];
  labels: VisibleGlyphs;
  isAnimated: boolean;
  hatchOffset: Point;
}

export type BuildLayers = (scene: MapScene) => Layer[];

interface CountryPolygon {
  country: Country;
  rings: Ring[];
}

interface LineStyle {
  colors: Rgba[];
  widths: number[];
  visible?: boolean;
  hasRoundEnds?: boolean;
}

interface Stroke {
  color: Rgba;
  width: number;
}

interface TileView {
  id: string;
  lines: MapLine[];
  visible: boolean;
  widthScale: number;
}

interface Highlight {
  id: string;
  shape: CountryShape | null;
  outlineWidth: number;
  color?: Rgba;
}

const INK = LABEL_INK.ink;
const WATER_INK = '#3f5c60';
const SHADE = '#4a2f14';
const CASING = '#fff6dc';

const INK_COLOR = parseColor(INK);
const CASING_COLOR = parseColor(CASING, 0.85);
const CASING_WIDTH = 1.5;
const INK_COLORS = [INK_COLOR, INK_COLOR];
const INK_WIDTHS: number[] = [];
INK_WIDTHS[BORDER_RANK] = 0.8;
INK_WIDTHS[COASTLINE_RANK] = 1.1;
const WATER_COLORS = [0.85, 0.66, 0.5, 0.34].map((opacity) => parseColor(WATER_INK, opacity));
const WATER_LINE_WIDTH = 0.6;
const LAYER_OPACITY_GAMMA = 2.2;
const FINE_DETAIL_SCALE = 2.5;
const STROKE_MARGIN = 3;
const FILL_TRANSITION_MS = 600;
const COMPARED_OUTLINE_WIDTH = 4;
const MEMBER_CASING_WIDTH = 3.4;
const LABEL_OPACITY = 0.9;
const DIMMED_LABEL_SHARE = 0.45;
const OVERSIZED_LABEL_OPACITY = 0.3;
const LABEL_ATLAS: TextLayerProps['fontSettings'] = {
  sdf: true,
  fontSize: 160,
  buffer: SDF_RADIUS,
  radius: SDF_RADIUS,
  cutoff: 0.25,
};

const FLAT: LayerProps['parameters'] = { depthCompare: 'always', depthWriteEnabled: false };
const PAINT_ONCE: LayerProps['parameters'] = { depthCompare: 'less', depthWriteEnabled: true };

const pathOf = ({ points }: MapLine) => points as Ring;
const polygonOf = ({ rings }: CountryPolygon) => rings;

function devicePixel(): number {
  return 1 / window.devicePixelRatio;
}

function toLayerOpacity(opacity: number): number {
  return opacity ** LAYER_OPACITY_GAMMA;
}

function lineLayer(id: string, lines: MapLine[], style: LineStyle): Layer {
  const { colors, widths, visible = true, hasRoundEnds = false } = style;
  const hairline = devicePixel();
  const strokes = widths.map((width, rank): Stroke => {
    const [r, g, b, alpha] = colors[rank];
    return {
      color: [r, g, b, alpha * Math.min(width / hairline, 1)],
      width: Math.max(width, hairline),
    };
  });
  return new PathLayer<MapLine>({
    id,
    data: lines,
    visible,
    getPath: pathOf,
    positionFormat: 'XY',
    getColor: ({ rank }) => strokes[rank].color,
    getWidth: ({ rank }) => strokes[rank].width,
    updateTriggers: { getColor: hairline, getWidth: hairline },
    widthUnits: 'pixels',
    jointRounded: true,
    capRounded: hasRoundEnds,
    antialiasing: true,
    parameters: FLAT,
  });
}

function inkLayer({ id, lines, visible }: TileView): Layer {
  return lineLayer(id, lines, {
    colors: INK_COLORS,
    widths: INK_WIDTHS,
    visible,
    hasRoundEnds: true,
  });
}

function waterLayer({ id, lines, visible, widthScale }: TileView, scale: number): Layer {
  const hairline = devicePixel();
  return new PathLayer<MapLine>({
    id,
    data: lines,
    visible,
    getPath: pathOf,
    positionFormat: 'XY',
    getColor: ({ rank }) => WATER_COLORS[rank],
    widthUnits: 'common',
    widthScale,
    widthMinPixels: hairline,
    opacity: toLayerOpacity(Math.min((widthScale * scale) / hairline, 1)),
    jointRounded: true,
    antialiasing: true,
    parameters: FLAT,
  });
}

function shadeLayer({ id, lines, visible, widthScale }: TileView, opacity: number): Layer {
  return new PathLayer<MapLine>({
    id,
    data: lines,
    visible,
    getPath: pathOf,
    positionFormat: 'XY',
    getColor: parseColor(SHADE, opacity),
    widthUnits: 'common',
    widthScale,
    jointRounded: true,
    capRounded: true,
    parameters: PAINT_ONCE,
  });
}

const outlineCache = new WeakMap<CountryShape, MapLine[]>();

function outlinesOf(shape: CountryShape): MapLine[] {
  const cached = outlineCache.get(shape);
  if (cached) return cached;
  const outlines = shape.polygons.flat().map((points): MapLine => ({ points, rank: 0 }));
  outlineCache.set(shape, outlines);
  return outlines;
}

const memberCache = new WeakMap<readonly CountryShape[], MapLine[]>();

function memberLinesOf(members: readonly CountryShape[]): MapLine[] {
  const cached = memberCache.get(members);
  if (cached) return cached;
  const lines = members.flatMap(outlinesOf);
  memberCache.set(members, lines);
  return lines;
}

function memberLayers(members: readonly CountryShape[]): Layer[] {
  if (members.length === 0) return [];
  return [
    lineLayer('members', memberLinesOf(members), {
      colors: [CASING_COLOR],
      widths: [MEMBER_CASING_WIDTH],
    }),
  ];
}

function highlightLayers({ id, shape, outlineWidth, color = INK_COLOR }: Highlight): Layer[] {
  if (!shape) return [];
  return [
    lineLayer(`${id}-casing`, outlinesOf(shape), {
      colors: [CASING_COLOR],
      widths: [outlineWidth + 2 * CASING_WIDTH],
    }),
    lineLayer(`${id}-outline`, outlinesOf(shape), {
      colors: [color],
      widths: [outlineWidth],
    }),
  ];
}

function getLabelColor({ color, isDimmed = false }: CountryFill, opacity: number): Rgba {
  return parseColor(pickReadable(color), isDimmed ? opacity * DIMMED_LABEL_SHARE : opacity);
}

function labelLayer(
  id: string,
  glyphs: CountryGlyph[],
  getFill: GetFill,
  opacity: number,
  characterSet: string[],
): Layer {
  return new TextLayer<CountryGlyph>({
    id,
    data: glyphs,
    getText: ({ character }) => character,
    getPosition: ({ position }) => position,
    getAngle: ({ angleDegrees }) => -angleDegrees,
    getSize: ({ size }) => size,
    sizeUnits: 'common',
    getColor: ({ country }) => getLabelColor(getFill(country), opacity),
    updateTriggers: { getColor: getFill },
    fontFamily: LABEL_FONT_FAMILY,
    fontWeight: LABEL_FONT_WEIGHT,
    fontSettings: LABEL_ATLAS,
    characterSet,
    parameters: FLAT,
    _subLayerProps: { characters: { type: CrispGlyphLayer } },
  });
}

export function createLayerBuilder(geometry: MapGeometry): BuildLayers {
  const { shapes, graticule, coarse, fine } = geometry;
  const countryPolygons = shapes.flatMap(({ country, polygons }) =>
    polygons.map((rings): CountryPolygon => ({ country, rings })),
  );
  const characterSet = listLabelCharacters(shapes);

  return (scene) => {
    const { zoom, scale, bounds, getFill, labels, isAnimated, hatchOffset } = scene;
    const { hovered, selected, compared, members } = scene;
    const strokeScale = 1 / Math.sqrt(zoom);
    const isFine = scale >= FINE_DETAIL_SCALE;

    const tileLayers = (
      kind: keyof MapLineSet,
      id: string,
      widthScale: number,
      create: (tile: TileView) => Layer,
    ): Layer[] => {
      const layersOf = (tile: LineTile, key: string, visible: boolean) =>
        create({ id: `${id}-${key}`, lines: tile.lines, visible, widthScale });
      return [
        ...coarse[kind].map((tile, i) => layersOf(tile, `coarse-${i}`, !isFine)),
        ...fine[kind].map((tile, i) =>
          layersOf(tile, `fine-${i}`, isFine && overlaps(tile.bounds, bounds, STROKE_MARGIN)),
        ),
      ];
    };
    const shadeLayers = (id: string, width: number, opacity: number): Layer[] =>
      tileLayers('shading', id, width * strokeScale, (tile) => shadeLayer(tile, opacity));

    return [
      lineLayer('graticule', graticule, {
        colors: [parseColor(INK, 0.16)],
        widths: [0.6],
      }),
      ...tileLayers('waterLines', 'water-lines', WATER_LINE_WIDTH * strokeScale, (tile) =>
        waterLayer(tile, scale),
      ),
      new HatchedPolygonLayer<CountryPolygon>({
        id: 'countries',
        data: countryPolygons,
        getPolygon: polygonOf,
        positionFormat: 'XY',
        getFillColor: ({ country }) => parseColor(getFill(country).color),
        getLineColor: ({ country }) => toStripeAttribute(getFill(country)),
        hatchOffset,
        updateTriggers: { getFillColor: getFill, getLineColor: getFill },
        transitions: isAnimated
          ? { getFillColor: FILL_TRANSITION_MS, getLineColor: FILL_TRANSITION_MS }
          : undefined,
        parameters: FLAT,
      }),
      ...memberLayers(members),
      ...highlightLayers({
        id: 'hovered',
        shape: hovered,
        outlineWidth: 1.8,
      }),
      ...highlightLayers({
        id: 'selected',
        shape: selected,
        outlineWidth: 2.6,
      }),
      ...compared.flatMap(({ slot, color, shape }) =>
        highlightLayers({
          id: `compared-${slot}`,
          shape,
          outlineWidth: COMPARED_OUTLINE_WIDTH,
          color: parseColor(color),
        }),
      ),
      ...shadeLayers('shade-wide', 4, 0.12),
      ...shadeLayers('shade-narrow', 1.8, 0.16),
      ...tileLayers('ink', 'ink', 1, inkLayer),
      labelLayer('labels', labels.regular, getFill, LABEL_OPACITY, characterSet),
      labelLayer(
        'labels-oversized',
        labels.oversized,
        getFill,
        OVERSIZED_LABEL_OPACITY,
        characterSet,
      ),
    ];
  };
}
