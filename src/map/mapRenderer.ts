import { Deck, OrthographicView } from '@deck.gl/core';
import { prefersReducedMotion } from '../theme/reducedMotion';
import { parseColor } from './color';
import { createFillBlend, getNearestFill, moveFill, restFill, type FillBlend, type FillLeg } from './fillBlend';
import { selectVisibleGlyphs, zoomBucket, type VisibleGlyphs } from './labelVisibility';
import type { CountryGlyph } from './labelGlyphs';
import type { CountryShape, MapGeometry } from './mapGeometry';
import { createLayerBuilder, type ComparedShape, type GetFill } from './mapLayers';
import type { Point } from './polygonGeometry';
import { createFlatRelief, type ReliefImage } from './relief';
import {
  followPan,
  screenScale,
  visibleBounds,
  type Bounds,
  type MapFrame,
  type MapView,
  type Size,
} from './viewState';

export interface MapHighlight {
  hovered: CountryShape | null;
  selected: CountryShape | null;
  compared: ComparedShape[];
  members: readonly CountryShape[];
}

export interface MapRendererOptions {
  parent: HTMLDivElement;
  geometry: MapGeometry;
  glyphs: CountryGlyph[];
  getFill: GetFill;
  onResize: (screen: Size) => void;
  onDraw: () => void;
}

export interface MapRenderer {
  showView: (view: MapView, frame: MapFrame) => void;
  highlight: (highlight: MapHighlight) => void;
  label: (glyphs: CountryGlyph[]) => void;
  paint: (getFill: GetFill) => void;
  blend: (leg: FillLeg) => void;
  raise: (relief: ReliefImage) => void;
  lightenCoast: (coast: ImageBitmap) => void;
  dispose: () => void;
}

const PAINT_MS = 600;
const NO_LABELS: VisibleGlyphs = { bucket: NaN, regular: [], oversized: [] };

function oceanColor(element: HTMLElement): number[] {
  return parseColor(getComputedStyle(element).getPropertyValue('--ocean'));
}

export function createMapRenderer(options: MapRendererOptions): MapRenderer {
  const { parent, geometry, onResize, onDraw } = options;
  const buildLayers = createLayerBuilder(geometry);
  const isAnimated = !prefersReducedMotion();
  let { glyphs } = options;
  let fillBlend = createFillBlend(options.getFill);
  let highlight: MapHighlight = { hovered: null, selected: null, compared: [], members: [] };
  let labels = NO_LABELS;
  let zoom = 1;
  let hatchOffset: Point = [0, 0];
  let relief = createFlatRelief();
  let isReliefReady = false;
  let coast: ImageBitmap | null = null;
  let shown: MapView | null = null;
  let paintFrame = 0;
  let scale = 1;
  let bounds: Bounds = { minX: 0, minY: 0, maxX: geometry.width, maxY: geometry.height };

  const layers = () =>
    buildLayers({
      zoom,
      scale,
      bounds,
      fillBlend,
      labels,
      isAnimated,
      hatchOffset,
      relief,
      isReliefReady,
      coast,
      ...highlight,
    });

  const deck = new Deck<OrthographicView>({
    parent,
    views: new OrthographicView({ clear: true, clearColor: oceanColor(parent) }),
    viewState: { target: [geometry.width / 2, geometry.height / 2], zoom: 0 },
    controller: false,
    layers: [],
    _pickable: false,
    getCursor: () => 'inherit',
    onResize,
    onAfterRender: onDraw,
  });

  const showFills = (next: FillBlend) => {
    fillBlend = next;
    deck.setProps({ layers: layers() });
  };

  return {
    showView: (view, frame) => {
      scale = screenScale(view, frame);
      bounds = visibleBounds(view, frame);
      const bucket = zoomBucket(scale);
      if (bucket !== labels.bucket) labels = selectVisibleGlyphs(glyphs, bucket);
      if (shown) {
        const [right, down] = followPan(shown, view, frame);
        hatchOffset = [hatchOffset[0] + right, hatchOffset[1] + down];
      }
      shown = view;
      zoom = view.zoom;
      deck.setProps({
        viewState: { target: view.center, zoom: Math.log2(scale) },
        layers: layers(),
      });
    },
    highlight: (next) => {
      highlight = next;
      deck.setProps({ layers: layers() });
    },
    label: (next) => {
      if (next === glyphs) return;
      glyphs = next;
      labels = selectVisibleGlyphs(glyphs, zoomBucket(scale));
      deck.setProps({ layers: layers() });
    },
    paint: (getFill) => {
      cancelAnimationFrame(paintFrame);
      const from = getNearestFill(fillBlend);
      if (from === getFill || !isAnimated) {
        showFills(restFill(fillBlend, getFill));
        return;
      }
      const startedAt = performance.now();
      const step = (now: number) => {
        const share = Math.min(1, Math.max(0, now - startedAt) / PAINT_MS);
        if (share < 1) paintFrame = requestAnimationFrame(step);
        showFills(moveFill(fillBlend, { from, to: getFill, share }));
      };
      paintFrame = requestAnimationFrame(step);
    },
    blend: (leg) => {
      cancelAnimationFrame(paintFrame);
      showFills(moveFill(fillBlend, leg));
    },
    raise: (next) => {
      relief = next;
      isReliefReady = true;
      deck.setProps({ layers: layers() });
    },
    lightenCoast: (next) => {
      coast = next;
      deck.setProps({ layers: layers() });
    },
    dispose: () => {
      cancelAnimationFrame(paintFrame);
      deck.finalize();
    },
  };
}
