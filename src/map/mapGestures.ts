import type { MapCamera } from './mapCamera';
import type { Point } from './polygonGeometry';

export interface GestureListeners {
  onHover: (point: Point | null) => void;
  onTap: (point: Point, hasShift: boolean) => void;
}

interface PanSample {
  time: number;
  delta: Point;
}

interface Grip {
  center: Point;
  spread: number;
}

const NOTCH_DELTA = 50;
const PIXELS_PER_LINE = 33;
const PIXELS_PER_PAGE = 400;
const DOUBLINGS_PER_PIXEL = 1 / 420;
const PINCH_BOOST = 6;
const DOUBLE_CLICK_FACTOR = 2;
const TAP_TOLERANCE = 4;
const FLING_WINDOW_MS = 80;

function pixelsOf(event: WheelEvent): number {
  if (event.deltaMode === WheelEvent.DOM_DELTA_LINE) return event.deltaY * PIXELS_PER_LINE;
  if (event.deltaMode === WheelEvent.DOM_DELTA_PAGE) return event.deltaY * PIXELS_PER_PAGE;
  return event.deltaY;
}

function gripOf(pointers: Point[]): Grip {
  const [first, second = first] = pointers;
  return {
    center: [(first[0] + second[0]) / 2, (first[1] + second[1]) / 2],
    spread: Math.hypot(first[0] - second[0], first[1] - second[1]),
  };
}

function velocityOf(samples: PanSample[], now: number): Point {
  const recent = samples.filter(({ time }) => now - time < FLING_WINDOW_MS);
  if (recent.length < 2) return [0, 0];
  const elapsed = Math.max(now - recent[0].time, 1);
  const [, ...moves] = recent;
  return [
    moves.reduce((sum, { delta }) => sum + delta[0], 0) / elapsed,
    moves.reduce((sum, { delta }) => sum + delta[1], 0) / elapsed,
  ];
}

export function attachMapGestures(
  element: HTMLElement,
  camera: MapCamera,
  { onHover, onTap }: GestureListeners,
): () => void {
  const pointers = new Map<number, Point>();
  let grip: Grip = { center: [0, 0], spread: 0 };
  let samples: PanSample[] = [];
  let isDragging = false;

  const pointOf = (event: MouseEvent): Point => {
    const { left, top } = element.getBoundingClientRect();
    return [event.clientX - left, event.clientY - top];
  };

  const regrip = () => {
    grip = gripOf([...pointers.values()]);
    samples = [];
  };

  const handleWheel = (event: WheelEvent) => {
    event.preventDefault();
    const pixels = pixelsOf(event);
    const isNotch = Math.abs(pixels) >= NOTCH_DELTA;
    const boost = event.ctrlKey && !isNotch ? PINCH_BOOST : 1;
    const factor = 2 ** (-pixels * DOUBLINGS_PER_PIXEL * boost);
    if (isNotch) camera.glideZoom(factor, pointOf(event));
    else camera.zoomNow(factor, pointOf(event));
  };

  const handleDown = (event: PointerEvent) => {
    if (event.button !== 0) return;
    element.setPointerCapture(event.pointerId);
    camera.stop();
    pointers.set(event.pointerId, pointOf(event));
    regrip();
  };

  const handleMove = (event: PointerEvent) => {
    const point = pointOf(event);
    if (!pointers.has(event.pointerId)) {
      if (event.pointerType !== 'touch') onHover(point);
      return;
    }
    pointers.set(event.pointerId, point);
    const next = gripOf([...pointers.values()]);
    const delta: Point = [next.center[0] - grip.center[0], next.center[1] - grip.center[1]];
    const travelled = Math.hypot(...delta) + Math.abs(next.spread - grip.spread);
    if (!isDragging && travelled < TAP_TOLERANCE) return;

    isDragging = true;
    element.dataset.dragging = 'true';
    if (event.pointerType !== 'touch') onHover(point);
    camera.pan(delta);
    if (grip.spread && next.spread) camera.zoomNow(next.spread / grip.spread, next.center);
    samples.push({ time: event.timeStamp, delta });
    grip = next;
  };

  const handleEnd = (event: PointerEvent) => {
    if (!pointers.delete(event.pointerId)) return;
    if (pointers.size > 0) {
      regrip();
      return;
    }
    const wasDragging = isDragging;
    isDragging = false;
    delete element.dataset.dragging;
    if (event.type === 'pointercancel') return;
    if (wasDragging) camera.fling(velocityOf(samples, event.timeStamp));
    else onTap(pointOf(event), event.shiftKey);
  };

  const handleDoubleClick = (event: MouseEvent) => {
    const factor = event.shiftKey ? 1 / DOUBLE_CLICK_FACTOR : DOUBLE_CLICK_FACTOR;
    camera.glideZoom(factor, pointOf(event));
  };

  const handleLeave = () => onHover(null);

  const detach = new AbortController();
  const { signal } = detach;
  element.addEventListener('wheel', handleWheel, { passive: false, signal });
  element.addEventListener('pointerdown', handleDown, { signal });
  element.addEventListener('pointermove', handleMove, { signal });
  element.addEventListener('pointerup', handleEnd, { signal });
  element.addEventListener('pointercancel', handleEnd, { signal });
  element.addEventListener('pointerleave', handleLeave, { signal });
  element.addEventListener('dblclick', handleDoubleClick, { signal });
  return () => detach.abort();
}
