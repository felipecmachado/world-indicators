export interface PlotPoint {
  x: number;
  y: number | null;
}

export interface DrawnPoint extends PlotPoint {
  y: number;
}

export interface CurveSegment {
  from: DrawnPoint;
  start: DrawnPoint;
  end: DrawnPoint;
  to: DrawnPoint;
  isBridge: boolean;
}

export interface PlotSpan {
  from: number;
  to: number;
}

export interface SplitLine {
  outside: CurveSegment[];
  inside: CurveSegment[];
}

interface Figure {
  point: DrawnPoint;
  index: number;
}

export function isDrawn<T extends PlotPoint>(point: T): point is T & DrawnPoint {
  return point.y !== null;
}

function getSlopes(points: readonly DrawnPoint[]): number[] {
  return points.slice(1).map(({ x, y }, index) => (y - points[index].y) / (x - points[index].x));
}

function getInnerTangent(
  before: DrawnPoint,
  { x }: DrawnPoint,
  after: DrawnPoint,
  slopeBefore: number,
  slopeAfter: number,
): number {
  if (slopeBefore * slopeAfter <= 0) return 0;
  const [widthBefore, widthAfter] = [x - before.x, after.x - x];
  const average =
    (slopeBefore * widthAfter + slopeAfter * widthBefore) / (widthBefore + widthAfter);
  const steepest = 2 * Math.min(Math.abs(slopeBefore), Math.abs(slopeAfter));
  return Math.sign(average) * Math.min(steepest, Math.abs(average));
}

function getTangents(points: readonly DrawnPoint[]): number[] {
  const slopes = getSlopes(points);
  if (points.length < 3) return points.map(() => slopes[0]);
  const last = points.length - 1;
  const tangents = points.map((point, index) =>
    index === 0 || index === last
      ? 0
      : getInnerTangent(
          points[index - 1],
          point,
          points[index + 1],
          slopes[index - 1],
          slopes[index],
        ),
  );
  tangents[0] = (3 * slopes[0] - tangents[1]) / 2;
  tangents[last] = (3 * slopes[last - 1] - tangents[last - 1]) / 2;
  return tangents;
}

export function traceCurve(points: readonly PlotPoint[]): CurveSegment[] {
  const figures = points.flatMap((point, index): Figure[] =>
    isDrawn(point) ? [{ point: { x: point.x, y: point.y }, index }] : [],
  );
  const tangents = getTangents(figures.map(({ point }) => point));
  return figures.slice(1).map(({ point: to, index }, order): CurveSegment => {
    const { point: from, index: fromIndex } = figures[order];
    const third = (to.x - from.x) / 3;
    return {
      from,
      start: { x: from.x + third, y: from.y + tangents[order] * third },
      end: { x: to.x - third, y: to.y - tangents[order + 1] * third },
      to,
      isBridge: index - fromIndex > 1,
    };
  });
}

function mix(a: DrawnPoint, b: DrawnPoint, share: number): DrawnPoint {
  return { x: a.x + (b.x - a.x) * share, y: a.y + (b.y - a.y) * share };
}

function cutAt(segments: readonly CurveSegment[], x: number): CurveSegment[] {
  return segments.flatMap((segment) => {
    const { from, start, end, to } = segment;
    if (x <= from.x || x >= to.x) return [segment];
    const share = (x - from.x) / (to.x - from.x);
    const [first, middle, last] = [mix(from, start, share), mix(start, end, share), mix(end, to, share)];
    const [left, right] = [mix(first, middle, share), mix(middle, last, share)];
    const cut = mix(left, right, share);
    return [
      { ...segment, start: first, end: left, to: cut },
      { ...segment, from: cut, start: right, end: last },
    ];
  });
}

export function splitLine(points: readonly PlotPoint[], span: PlotSpan | null): SplitLine {
  const curve = traceCurve(points);
  if (!span) return { outside: curve, inside: [] };
  const pieces = cutAt(cutAt(curve, span.from), span.to);
  const isInside = ({ from, to }: CurveSegment) => from.x >= span.from && to.x <= span.to;
  return {
    outside: pieces.filter((piece) => !isInside(piece)),
    inside: pieces.filter(isInside),
  };
}

function describePosition({ x, y }: DrawnPoint): string {
  return `${x.toFixed(1)} ${y.toFixed(1)}`;
}

export function toPath(segments: readonly CurveSegment[]): string {
  return segments
    .map(({ from, start, end, to }, index) => {
      const move = index > 0 && segments[index - 1].to === from ? '' : `M${describePosition(from)}`;
      return `${move}C${[start, end, to].map(describePosition).join(' ')}`;
    })
    .join('');
}

export function toLinePath(segments: readonly CurveSegment[]): string {
  return toPath(segments.filter(({ isBridge }) => !isBridge));
}

export function toBridgePath(segments: readonly CurveSegment[]): string {
  return toPath(segments.filter(({ isBridge }) => isBridge));
}

export function buildWashPath(segments: readonly CurveSegment[], bottom: number): string {
  const first = segments.at(0);
  const last = segments.at(-1);
  return first && last
    ? `${toPath(segments)}L${last.to.x.toFixed(1)} ${bottom}L${first.from.x.toFixed(1)} ${bottom}Z`
    : '';
}

export function buildLinePath(points: readonly PlotPoint[]): string {
  return toLinePath(traceCurve(points));
}

export function buildBridgePath(points: readonly PlotPoint[]): string {
  return toBridgePath(traceCurve(points));
}

export function hasBridges(points: readonly PlotPoint[]): boolean {
  return traceCurve(points).some(({ isBridge }) => isBridge);
}

export function findMarkedPoints<T extends PlotPoint>(points: readonly T[]): (T & DrawnPoint)[] {
  const drawn = points.filter(isDrawn);
  return drawn.length === 1 || hasBridges(points) ? drawn : [];
}
