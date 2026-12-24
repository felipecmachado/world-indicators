import type { Point } from './polygonGeometry';

export interface Size {
  width: number;
  height: number;
}

export interface MapFrame {
  world: Size;
  screen: Size;
  insetRight: number;
}

export interface MapView {
  center: Point;
  zoom: number;
}

export interface Bounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 12;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function clampZoom(zoom: number): number {
  return clamp(zoom, MIN_ZOOM, MAX_ZOOM);
}

export function fitScale({ world, screen }: MapFrame): number {
  return Math.min(screen.width / world.width, screen.height / world.height);
}

export function screenScale(view: MapView, frame: MapFrame): number {
  return fitScale(frame) * view.zoom;
}

export function homeView({ world }: MapFrame): MapView {
  return { center: [world.width / 2, world.height / 2], zoom: MIN_ZOOM };
}

export function clampView(view: MapView, frame: MapFrame): MapView {
  const zoom = clampZoom(view.zoom);
  const { center: home } = homeView(frame);
  const slackPerPixel = (1 - 1 / zoom) / (2 * fitScale(frame));
  const oceanMargin = (frame.screen.width / fitScale(frame) - frame.world.width) / 2;
  const roomRight = Math.max(0, frame.insetRight / (fitScale(frame) * zoom) - oceanMargin);
  const slackX = frame.screen.width * slackPerPixel;
  const slackY = frame.screen.height * slackPerPixel;
  return {
    zoom,
    center: [
      clamp(view.center[0], home[0] - slackX, home[0] + slackX + roomRight),
      clamp(view.center[1], home[1] - slackY, home[1] + slackY),
    ],
  };
}

export function toWorld([x, y]: Point, view: MapView, frame: MapFrame): Point {
  const scale = screenScale(view, frame);
  return [
    view.center[0] + (x - frame.screen.width / 2) / scale,
    view.center[1] + (y - frame.screen.height / 2) / scale,
  ];
}

export function toScreen([x, y]: Point, view: MapView, frame: MapFrame): Point {
  const scale = screenScale(view, frame);
  return [
    (x - view.center[0]) * scale + frame.screen.width / 2,
    (y - view.center[1]) * scale + frame.screen.height / 2,
  ];
}

export function visibleBounds(view: MapView, frame: MapFrame): Bounds {
  const [minX, minY] = toWorld([0, 0], view, frame);
  const [maxX, maxY] = toWorld([frame.screen.width, frame.screen.height], view, frame);
  return { minX, minY, maxX, maxY };
}

export function overlaps(a: Bounds, b: Bounds, margin: number): boolean {
  return (
    a.minX - margin <= b.maxX &&
    a.maxX + margin >= b.minX &&
    a.minY - margin <= b.maxY &&
    a.maxY + margin >= b.minY
  );
}

export function panBy(view: MapView, [dx, dy]: Point, frame: MapFrame): MapView {
  const scale = screenScale(view, frame);
  const [x, y] = view.center;
  return clampView({ zoom: view.zoom, center: [x - dx / scale, y - dy / scale] }, frame);
}

export function zoomTo(view: MapView, zoom: number, anchor: Point, frame: MapFrame): MapView {
  const [x, y] = toWorld(anchor, view, frame);
  const next = clampZoom(zoom);
  const share = view.zoom / next;
  return clampView(
    {
      zoom: next,
      center: [x + (view.center[0] - x) * share, y + (view.center[1] - y) * share],
    },
    frame,
  );
}

function getShift(min: number, max: number, areaMin: number, areaMax: number): number {
  if (max - min > areaMax - areaMin) return (areaMin + areaMax - min - max) / 2;
  if (min < areaMin) return areaMin - min;
  return Math.min(0, areaMax - max);
}

export function revealBounds(view: MapView, box: Bounds, area: Bounds, frame: MapFrame): MapView {
  const [minX, minY] = toScreen([box.minX, box.minY], view, frame);
  const [maxX, maxY] = toScreen([box.maxX, box.maxY], view, frame);
  const shift: Point = [
    getShift(minX, maxX, area.minX, area.maxX),
    getShift(minY, maxY, area.minY, area.maxY),
  ];
  return panBy(view, shift, frame);
}

export function revealBesideControls(
  view: MapView,
  box: Bounds,
  area: Bounds,
  controls: Bounds,
  frame: MapFrame,
): MapView {
  const next = revealBounds(view, box, area, frame);
  const [minX, minY] = toScreen([box.minX, box.minY], next, frame);
  const [maxX, maxY] = toScreen([box.maxX, box.maxY], next, frame);
  const isBehind = overlaps({ minX, minY, maxX, maxY }, controls, 0);
  const beside = { ...area, maxX: controls.minX };
  const fits = maxX - minX <= beside.maxX - beside.minX;
  return isBehind && fits ? revealBounds(next, box, beside, frame) : next;
}

export function getDistance(from: MapView, to: MapView, frame: MapFrame): number {
  const [x, y] = toScreen(to.center, from, frame);
  return Math.hypot(x - frame.screen.width / 2, y - frame.screen.height / 2);
}

export function followPan(from: MapView, to: MapView, frame: MapFrame): Point {
  const scale = screenScale(to, frame);
  return [(from.center[0] - to.center[0]) * scale, (from.center[1] - to.center[1]) * scale];
}

export function interpolateView(from: MapView, to: MapView, progress: number): MapView {
  const zoom = from.zoom * (to.zoom / from.zoom) ** progress;
  const isZooming = Math.abs(to.zoom / from.zoom - 1) > 1e-3;
  const share = isZooming ? (1 / zoom - 1 / from.zoom) / (1 / to.zoom - 1 / from.zoom) : progress;
  return {
    zoom,
    center: [
      from.center[0] + (to.center[0] - from.center[0]) * share,
      from.center[1] + (to.center[1] - from.center[1]) * share,
    ],
  };
}
