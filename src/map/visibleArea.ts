import type { CountryShape } from './mapGeometry';
import { ringArea, type Point, type Ring } from './polygonGeometry';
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
const MIN_SHARE_AT_CENTER = 0.5;
const MIN_SHARE_OF_LARGEST_MEMBER = 0.01;
const MIN_SHARE_ABOVE = 0.005;
const MAX_GAP_ABOVE = 0.15;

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

export function readVisibleArea(elements: MapElements): VisibleArea | null {
  const area = elements.visibleArea.getBoundingClientRect();
  if (area.width < MIN_WIDTH) return null;
  const { left, top, right } = elements.viewport.getBoundingClientRect();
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
      bottom: 0,
    },
  };
}

function joinBounds(boxes: readonly Bounds[]): Bounds {
  return {
    minX: Math.min(...boxes.map(({ minX }) => minX)),
    minY: Math.min(...boxes.map(({ minY }) => minY)),
    maxX: Math.max(...boxes.map(({ maxX }) => maxX)),
    maxY: Math.max(...boxes.map(({ maxY }) => maxY)),
  };
}

function listLargest({ polygons }: CountryShape, minShare: number): Ring[] {
  const areas = polygons.map(([outline]) => ringArea(outline));
  const minArea = Math.max(...areas) * minShare;
  return polygons.filter((_, index) => areas[index] >= minArea).map(([outline]) => outline);
}

function getRingBounds(points: Ring): Bounds {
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

function getBoundsOfLargest(shape: CountryShape, minShare: number): Bounds {
  return getRingBounds(listLargest(shape, minShare).flat());
}

export function getMainlandBounds(shape: CountryShape): Bounds {
  return getBoundsOfLargest(shape, MIN_SHARE_OF_LARGEST);
}

export function getCentralBounds(shape: CountryShape): Bounds {
  return getBoundsOfLargest(shape, MIN_SHARE_AT_CENTER);
}

export function getTopCenter(shape: CountryShape): Point {
  const { minX, maxX, minY, maxY } = getCentralBounds(shape);
  const gap = (maxY - minY) * MAX_GAP_ABOVE;
  const top = listLargest(shape, MIN_SHARE_ABOVE)
    .map(getRingBounds)
    .filter((part) => part.minX < maxX && part.maxX > minX)
    .sort((a, b) => b.maxY - a.maxY)
    .reduce((y, part) => (part.maxY >= y - gap ? Math.min(y, part.minY) : y), minY);
  return [(minX + maxX) / 2, top];
}

function getLargestArea({ polygons }: CountryShape): number {
  return Math.max(...polygons.map(([outline]) => ringArea(outline)));
}

export function getGroupBounds(shapes: readonly CountryShape[]): Bounds {
  const areas = shapes.map(getLargestArea);
  const minArea = Math.max(...areas) * MIN_SHARE_OF_LARGEST_MEMBER;
  return joinBounds(shapes.filter((_, index) => areas[index] >= minArea).map(getMainlandBounds));
}
