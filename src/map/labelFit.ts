import {
  chordThrough,
  extentAlong,
  principalAxis,
  translateAlong,
  type Interval,
  type Point,
  type Ring,
} from './polygonGeometry';

export interface LabelText {
  widthEm: number;
  letterCount: number;
}

export interface LabelFitRequest {
  rings: Ring[];
  fallbackAnchor: Point;
  text: LabelText;
  maxFontSize: number;
}

export interface LabelPlacement {
  x: number;
  y: number;
  angleDegrees: number;
  fontSize: number;
  letterSpacing: number;
}

const QUARTER_TURN = Math.PI / 2;
const MAX_ANGLE = Math.PI / 6;
const STEEP_ANGLE = Math.PI / 3;
const SPAN_OF_EXTENT = 0.62;
const SPAN_OF_CHORD = 0.84;
const FONT_SIZE_OF_WIDTH_ACROSS = 0.54;
const MIN_TRACKING_EM = 0.02;
const MAX_TRACKING_EM = 0.05;
const FALLBACK_ADVANTAGE = 1.35;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function labelAngle(axisAngle: number, elongation: number): number {
  if (Math.abs(axisAngle) > STEEP_ANGLE) return 0;
  const confidence = clamp((elongation - 1.1) / 0.5, 0, 1);
  return clamp(axisAngle * confidence, -MAX_ANGLE, MAX_ANGLE);
}

function middleOf({ start, end }: Interval): number {
  return (start + end) / 2;
}

function sharedChord(rings: Ring[], anchor: Point, angle: number, offset: number): Interval | null {
  let start = -Infinity;
  let end = Infinity;
  for (const step of [-offset, 0, offset]) {
    const chord = chordThrough(rings, translateAlong(anchor, angle + QUARTER_TURN, step), angle);
    if (!chord) return null;
    start = Math.max(start, chord.start);
    end = Math.min(end, chord.end);
  }
  return { start, end };
}

function roomAcross(rings: Ring[], center: Point, angle: number, span: number): number {
  const halfWidths = [-0.35, 0, 0.35].map((share) => {
    const chord = chordThrough(
      rings,
      translateAlong(center, angle, share * span),
      angle + QUARTER_TURN,
    );
    return chord ? Math.min(-chord.start, chord.end) : 0;
  });
  return 2 * Math.min(...halfWidths);
}

function placeAt(request: LabelFitRequest, anchor: Point, angle: number): LabelPlacement | null {
  const { rings, text, maxFontSize } = request;
  const across = chordThrough(rings, anchor, angle + QUARTER_TURN);
  if (!across) return null;

  const midline = translateAlong(anchor, angle + QUARTER_TURN, middleOf(across));
  const along = sharedChord(rings, midline, angle, (across.end - across.start) * 0.12);
  if (!along) return null;

  const center = translateAlong(midline, angle, middleOf(along));
  const span = Math.min(
    extentAlong(rings[0], angle) * SPAN_OF_EXTENT,
    (along.end - along.start) * SPAN_OF_CHORD,
  );
  const gaps = Math.max(text.letterCount - 1, 1);
  const fontSize = Math.min(
    span / (text.widthEm + gaps * MIN_TRACKING_EM),
    roomAcross(rings, center, angle, span) * FONT_SIZE_OF_WIDTH_ACROSS,
    maxFontSize,
  );
  if (fontSize <= 0) return null;

  const trackingEm = clamp(
    (span / fontSize - text.widthEm) / gaps,
    MIN_TRACKING_EM,
    MAX_TRACKING_EM,
  );
  return {
    x: center[0],
    y: center[1],
    angleDegrees: (angle * 180) / Math.PI,
    fontSize,
    letterSpacing: trackingEm * fontSize,
  };
}

export function fitLabel(request: LabelFitRequest): LabelPlacement | null {
  const { centroid, angle, elongation } = principalAxis(request.rings[0]);
  const tilt = labelAngle(angle, elongation);
  const atCentroid = placeAt(request, centroid, tilt);
  const atFallback = placeAt(request, request.fallbackAnchor, tilt);

  if (!atCentroid || !atFallback) return atCentroid ?? atFallback;
  return atFallback.fontSize > atCentroid.fontSize * FALLBACK_ADVANTAGE ? atFallback : atCentroid;
}
