import { Deck, OrthographicView } from '@deck.gl/core';
import { parseColor } from './color';
import { selectVisibleGlyphs, zoomBucket, type VisibleGlyphs } from './labelVisibility';
import type { CountryGlyph } from './labelGlyphs';
import type { CountryShape, MapGeometry } from './mapGeometry';
import { createLayerBuilder, type ComparedShape, type GetFill } from './mapLayers';
import type { Point } from './polygonGeometry';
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
  dispose: () => void;
}

const NO_LABELS: VisibleGlyphs = { bucket: NaN, regular: [], oversized: [] };

function oceanColor(element: HTMLElement): number[] {
  return parseColor(getComputedStyle(element).getPropertyValue('--ocean'));
}

export function createMapRenderer(options: MapRendererOptions): MapRenderer {
  const { parent, geometry, onResize, onDraw } = options;
  const buildLayers = createLayerBuilder(geometry);
  const isAnimated = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let { getFill, glyphs } = options;
  let highlight: MapHighlight = { hovered: null, selected: null, compared: [], members: [] };
  let labels = NO_LABELS;
  let zoom = 1;
  let hatchOffset: Point = [0, 0];
  let shown: MapView | null = null;
  let scale = 1;
  let bounds: Bounds = { minX: 0, minY: 0, maxX: geometry.width, maxY: geometry.height };

  const layers = () =>
    buildLayers({ zoom, scale, bounds, getFill, labels, isAnimated, hatchOffset, ...highlight });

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
    paint: (next) => {
      getFill = next;
      deck.setProps({ layers: layers() });
    },
    dispose: () => deck.finalize(),
  };
}
