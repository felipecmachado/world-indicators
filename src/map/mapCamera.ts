import { prefersReducedMotion } from '../theme/reducedMotion';
import type { Point } from './polygonGeometry';
import {
  centerBounds,
  clampView,
  getDistance,
  clampZoom,
  getCountryZoom,
  getGroupZoom,
  homeView,
  measureRoam,
  MIN_ZOOM,
  NO_INSET,
  NO_ROAM,
  interpolateView,
  panBy,
  revealBesideControls,
  revealBounds,
  SEA_ROOM,
  zoomTo,
  type Bounds,
  type MapFrame,
  type MapInset,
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
  center: (box: Bounds, area: VisibleArea) => void;
  revealGroup: (box: Bounds, area: VisibleArea) => void;
  cover: (inset: MapInset) => void;
  stop: () => void;
  resize: (screen: Size) => void;
  dispose: () => void;
}

export type ViewListener = (view: MapView, frame: MapFrame) => void;

type Motion = (elapsed: number) => boolean;

interface Origin {
  view: MapView;
  roam: Point;
}

const GLIDE_MS = 90;
const FLING_MS = 300;
const FLIGHT_MS = 550;
const MAX_FRAME_MS = 50;
const ZOOM_TOLERANCE = 5e-4;
const MIN_FLING_SPEED = 0.02;
const REVEAL_MS = 350;
const UNCOVER_MS = 110;
const PIXEL_TOLERANCE = 0.5;

function blendInsets(a: MapInset, b: MapInset, blend: (a: number, b: number) => number): MapInset {
  return {
    left: blend(a.left, b.left),
    right: blend(a.right, b.right),
    bottom: blend(a.bottom, b.bottom),
  };
}

function fadeInset(from: MapInset, to: MapInset, share: number): MapInset {
  return blendInsets(from, to, (start, end) =>
    Math.abs(start - end) * share < PIXEL_TOLERANCE ? end : end + (start - end) * share,
  );
}

function isSameInset(a: MapInset, b: MapInset): boolean {
  return a.left === b.left && a.right === b.right && a.bottom === b.bottom;
}

function easeInOut(t: number): number {
  return t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
}

export function createMapCamera(world: Size, screen: Size, onChange: ViewListener): MapCamera {
  let frame: MapFrame = { world, screen, inset: NO_INSET, minZoom: MIN_ZOOM, roam: NO_ROAM };
  let covered = NO_INSET;
  let view = homeView(frame);
  let origin: Origin | null = null;
  let isCentered = false;
  let targetZoom = view.zoom;
  let motion: Motion | null = null;
  let frameRequest = 0;
  let lastTick = 0;

  const rememberRoam = () => {
    frame = { ...frame, roam: measureRoam(view, frame) };
  };

  const forgetOrigin = () => {
    origin = null;
    isCentered = false;
  };

  const drag = (delta: Point) => {
    view = panBy(view, delta, frame, SEA_ROOM);
    forgetOrigin();
    rememberRoam();
  };

  const leaveCenter = (): MapView => {
    if (!isCentered || !origin) return view;
    isCentered = false;
    frame = { ...frame, roam: origin.roam };
    return origin.view;
  };

  const show = (next: MapView) => {
    view = next;
    rememberRoam();
    onChange(view, frame);
  };

  const tick = (now: number) => {
    frameRequest = 0;
    const elapsed = lastTick ? Math.min(now - lastTick, MAX_FRAME_MS) : 1000 / 60;
    lastTick = now;
    if (motion && !motion(elapsed)) {
      motion = null;
      rememberRoam();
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
    rememberRoam();
  };

  const setInset = (inset: MapInset) => {
    frame = { ...frame, inset };
    view = clampView(view, frame);
  };

  function uncoverRest(): void {
    if (isSameInset(frame.inset, covered)) return;
    const settled = clampView(view, { ...frame, inset: covered });
    if (prefersReducedMotion() || getDistance(view, settled, frame) < PIXEL_TOLERANCE) {
      setInset(covered);
      onChange(view, frame);
      return;
    }
    start((elapsed) => {
      setInset(fadeInset(frame.inset, covered, Math.exp(-elapsed / UNCOVER_MS)));
      return !isSameInset(frame.inset, covered);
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

  const reveal = (box: Bounds, area: VisibleArea, pickZoom: (current: number) => number) => {
    const { bounds, controls, inset } = area;
    const left = leaveCenter();
    const zoom = pickZoom(left.zoom);
    forgetOrigin();
    covered = inset;
    frame = { ...frame, inset, minZoom: Math.min(zoom, MIN_ZOOM) };
    const from = clampView({ ...left, zoom }, frame);
    const next = controls
      ? revealBesideControls(from, box, bounds, controls, frame)
      : revealBounds(from, box, bounds, frame);
    const isMoved = getDistance(view, next, frame) >= PIXEL_TOLERANCE;
    if (isMoved || next.zoom !== view.zoom) flyTo(next, REVEAL_MS);
  };

  const center = (box: Bounds, { bounds, inset }: VisibleArea) => {
    origin ??= { view, roam: frame.roam };
    isCentered = true;
    covered = inset;
    frame = { ...frame, inset, minZoom: MIN_ZOOM };
    const zoom = getCountryZoom(box, bounds, origin.view.zoom, frame);
    flyTo(centerBounds({ ...view, zoom }, box, bounds, frame), FLIGHT_MS);
  };

  return {
    view: () => view,
    frame: () => frame,
    stop,
    zoomNow: (factor, anchor) => {
      stop();
      forgetOrigin();
      show(zoomTo(view, view.zoom * factor, anchor, frame));
      targetZoom = view.zoom;
    },
    glideZoom: (factor, anchor = [frame.screen.width / 2, frame.screen.height / 2]) => {
      forgetOrigin();
      targetZoom = clampZoom(targetZoom * factor, frame);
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
    pan: (delta) => {
      drag(delta);
      onChange(view, frame);
    },
    fling: (velocity) => {
      if (prefersReducedMotion()) return;
      let [vx, vy] = velocity;
      start((elapsed) => {
        const before = view.center;
        drag([vx * elapsed, vy * elapsed]);
        const decay = Math.exp(-elapsed / FLING_MS);
        vx = view.center[0] === before[0] ? 0 : vx * decay;
        vy = view.center[1] === before[1] ? 0 : vy * decay;
        return Math.hypot(vx, vy) > MIN_FLING_SPEED;
      });
    },
    flyHome: () => {
      forgetOrigin();
      flyTo(homeView(frame), FLIGHT_MS);
    },
    center,
    reveal: (box, area) => reveal(box, area, (current) => Math.max(current, MIN_ZOOM)),
    revealGroup: (box, area) =>
      reveal(box, area, (current) =>
        current > MIN_ZOOM ? current : getGroupZoom(box, area.bounds, frame),
      ),
    cover: (inset) => {
      covered = inset;
      frame = { ...frame, minZoom: MIN_ZOOM };
      if (isCentered || view.zoom < MIN_ZOOM) {
        const left = leaveCenter();
        frame = { ...frame, inset };
        flyTo(clampView(left, frame), left === view ? REVEAL_MS : FLIGHT_MS);
        return;
      }
      stop();
      setInset(blendInsets(frame.inset, inset, Math.max));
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
