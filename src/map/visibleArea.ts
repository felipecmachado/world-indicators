import type { CountryShape } from './mapGeometry';
import { ringArea } from './polygonGeometry';
import type { Bounds, MapInset } from './viewState';

export interface VisibleArea {
  bounds: Bounds;
  controls: Bounds | null;
  inset: MapInset;
}

const MIN_WIDTH = 160;
const MARGIN = 16;
const CONTROLS_MARGIN = 6;
const MIN_SHARE_OF_LARGEST = 0.15;

export interface MapElements {
  viewport: HTMLElement;
  visibleArea: HTMLElement;
  controls: HTMLElement;
}

function readControls(controls: HTMLElement, left: number, top: number): Bounds | null {
  const box = controls.getBoundingClientRect();
  if (box.width === 0) return null;
  return {
    minX: box.left - left - CONTROLS_MARGIN,
    minY: box.top - top - CONTROLS_MARGIN,
    maxX: box.right - left,
    maxY: box.bottom - top,
  };
}

export function readVisibleArea(elements: MapElements, hasPanel: boolean): VisibleArea | null {
  const area = elements.visibleArea.getBoundingClientRect();
  if (area.width < MIN_WIDTH) return null;
  const { left, top, right, bottom } = elements.viewport.getBoundingClientRect();
  return {
    controls: readControls(elements.controls, left, top),
    bounds: {
      minX: area.left - left + MARGIN,
      minY: area.top - top,
      maxX: area.right - left - MARGIN,
      maxY: area.bottom - top - MARGIN,
    },
    inset: {
      left: area.left - left,
      right: right - area.right,
      bottom: hasPanel ? bottom - area.bottom : 0,
    },
  };
}

export function getMainlandBounds({ polygons }: CountryShape): Bounds {
  const areas = polygons.map(([outline]) => ringArea(outline));
  const minArea = Math.max(...areas) * MIN_SHARE_OF_LARGEST;
  const points = polygons.filter((_, index) => areas[index] >= minArea).flatMap(([ring]) => ring);
  return points.reduce<Bounds>(
    ({ minX, minY, maxX, maxY }, [x, y]) => ({
      minX: Math.min(minX, x),
      minY: Math.min(minY, y),
      maxX: Math.max(maxX, x),
      maxY: Math.max(maxY, y),
    }),
    { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity },
  );
}
