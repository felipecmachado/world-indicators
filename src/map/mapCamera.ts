import type { Point } from './polygonGeometry';
import {
  clampView,
  getDistance,
  clampZoom,
  homeView,
  interpolateView,
  panBy,
  revealBesideControls,
  revealBounds,
  zoomTo,
  type Bounds,
  type MapFrame,
  type MapView,
  type Size,
} from './viewState';
import type { VisibleArea } from './visibleArea';

export interface MapCamera {
  view: () => MapView;
  frame: () => MapFrame;
  zoomNow: (factor: number, anchor: Point) => void;
  glideZoom: (factor: number, anchor?: Point) => void;
  pan: (delta: Point) => void;
  fling: (velocity: Point) => void;
  flyHome: () => void;
  reveal: (box: Bounds, area: VisibleArea) => void;
  uncover: () => void;
  stop: () => void;
  resize: (screen: Size) => void;
  dispose: () => void;
}

export type ViewListener = (view: MapView, frame: MapFrame) => void;

type Motion = (elapsed: number) => boolean;

const GLIDE_MS = 90;
const FLING_MS = 300;
const FLIGHT_MS = 550;
const MAX_FRAME_MS = 50;
const ZOOM_TOLERANCE = 5e-4;
const MIN_FLING_SPEED = 0.02;
const REVEAL_MS = 350;
const UNCOVER_MS = 110;
const PIXEL_TOLERANCE = 0.5;

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function easeInOut(t: number): number {
  return t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
}

export function createMapCamera(world: Size, screen: Size, onChange: ViewListener): MapCamera {
  let frame: MapFrame = { world, screen, insetRight: 0 };
  let isCovered = false;
  let view = homeView(frame);
  let targetZoom = view.zoom;
  let motion: Motion | null = null;
  let frameRequest = 0;
  let lastTick = 0;

  const show = (next: MapView) => {
    view = next;
    onChange(view, frame);
  };

  const tick = (now: number) => {
    frameRequest = 0;
    const elapsed = lastTick ? Math.min(now - lastTick, MAX_FRAME_MS) : 1000 / 60;
    lastTick = now;
    if (motion && !motion(elapsed)) {
      motion = null;
      uncoverRest();
    }
    if (motion && !frameRequest) requestTick();
    if (!motion) lastTick = 0;
    onChange(view, frame);
  };

  function requestTick(): void {
    frameRequest = requestAnimationFrame(tick);
  }

  const start = (next: Motion) => {
    motion = next;
    if (!frameRequest) requestTick();
  };

  const stop = () => {
    motion = null;
    targetZoom = view.zoom;
  };

  const setInset = (insetRight: number) => {
    frame = { ...frame, insetRight };
    view = clampView(view, frame);
  };

  function uncoverRest(): void {
    if (isCovered || frame.insetRight === 0) return;
    const settled = clampView(view, { ...frame, insetRight: 0 });
    if (prefersReducedMotion() || getDistance(view, settled, frame) < PIXEL_TOLERANCE) {
      setInset(0);
      onChange(view, frame);
      return;
    }
    start((elapsed) => {
      const inset = frame.insetRight * Math.exp(-elapsed / UNCOVER_MS);
      setInset(inset < PIXEL_TOLERANCE ? 0 : inset);
      return frame.insetRight > 0;
    });
  }

  const flyTo = (to: MapView, duration: number) => {
    stop();
    const from = view;
    targetZoom = to.zoom;
    if (prefersReducedMotion()) {
      show(to);
      return;
    }
    let time = 0;
    start((elapsed) => {
      time += elapsed;
      const progress = Math.min(time / duration, 1);
      view = interpolateView(from, to, easeInOut(progress));
      return progress < 1;
    });
  };

  return {
    view: () => view,
    frame: () => frame,
    stop,
    zoomNow: (factor, anchor) => {
      stop();
      show(zoomTo(view, view.zoom * factor, anchor, frame));
      targetZoom = view.zoom;
    },
    glideZoom: (factor, anchor = [frame.screen.width / 2, frame.screen.height / 2]) => {
      targetZoom = clampZoom(targetZoom * factor);
      if (prefersReducedMotion()) {
        motion = null;
        show(zoomTo(view, targetZoom, anchor, frame));
        return;
      }
      start((elapsed) => {
        const remaining = Math.log(targetZoom / view.zoom) * Math.exp(-elapsed / GLIDE_MS);
        const isDone = Math.abs(remaining) < ZOOM_TOLERANCE;
        const zoom = isDone ? targetZoom : targetZoom / Math.exp(remaining);
        view = zoomTo(view, zoom, anchor, frame);
        return !isDone;
      });
    },
    pan: (delta) => show(panBy(view, delta, frame)),
    fling: (velocity) => {
      if (prefersReducedMotion()) return;
      let [vx, vy] = velocity;
      start((elapsed) => {
        const before = view.center;
        view = panBy(view, [vx * elapsed, vy * elapsed], frame);
        const decay = Math.exp(-elapsed / FLING_MS);
        vx = view.center[0] === before[0] ? 0 : vx * decay;
        vy = view.center[1] === before[1] ? 0 : vy * decay;
        return Math.hypot(vx, vy) > MIN_FLING_SPEED;
      });
    },
    flyHome: () => flyTo(homeView(frame), FLIGHT_MS),
    reveal: (box, { bounds, controls, insetRight }) => {
      isCovered = insetRight > 0;
      frame = { ...frame, insetRight };
      const next = controls
        ? revealBesideControls(view, box, bounds, controls, frame)
        : revealBounds(view, box, bounds, frame);
      if (getDistance(view, next, frame) >= PIXEL_TOLERANCE) flyTo(next, REVEAL_MS);
    },
    uncover: () => {
      isCovered = false;
      stop();
      uncoverRest();
    },
    resize: (next) => {
      frame = { ...frame, screen: next };
      view = clampView(view, frame);
      onChange(view, frame);
    },
    dispose: () => cancelAnimationFrame(frameRequest),
  };
}
