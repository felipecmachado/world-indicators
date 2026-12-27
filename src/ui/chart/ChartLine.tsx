import type { CSSProperties } from 'react';
import type { JudgedPlot } from './judgedLine';
import {
  buildWashPath,
  findMarkedPoints,
  splitLine,
  toBridgePath,
  toLinePath,
  type DrawnPoint,
  type PlotPoint,
} from './linePath';
import './chart.css';

export interface ChartLineProps {
  points: readonly PlotPoint[];
  dots: readonly DrawnPoint[];
  color?: string;
  isMain: boolean;
  isStrong?: boolean;
  isFaded?: boolean;
  judged: JudgedPlot | null;
  washBottom?: number;
}

interface LineStyle extends CSSProperties {
  '--line'?: string;
}

const DOT_RADIUS = 3.5;
const STRONG_DOT_RADIUS = 4.5;
const FIGURE_RADIUS = 1.7;
const STRONG_FIGURE_RADIUS = 2.4;

export function ChartLine(props: ChartLineProps) {
  const { points, dots, color, isMain, isStrong = isMain, isFaded = false, judged, washBottom } = props;
  const { outside, inside } = splitLine(points, judged?.span ?? null);
  const [insideLine, insideBridge] = [toLinePath(inside), toBridgePath(inside)];
  const isJudged = ({ x }: PlotPoint) =>
    judged !== null && x >= judged.span.from && x <= judged.span.to;
  const style: LineStyle = { '--line': color };

  return (
    <g
      className="chart-line"
      data-main={isMain}
      data-strong={isStrong}
      data-faded={isFaded}
      data-verdict={judged?.verdict}
      style={style}
    >
      {judged && washBottom !== undefined && (
        <path className="chart-wash" d={buildWashPath(inside, washBottom)} />
      )}
      <path className="chart-bridge" d={toBridgePath(outside)} />
      <path className="chart-stroke" d={toLinePath(outside)} />
      {judged && (
        <>
          <path className="chart-bridge chart-edge" d={insideBridge} />
          <path className="chart-stroke chart-edge" d={insideLine} />
          <path className="chart-bridge chart-judged" d={insideBridge} />
          <path className="chart-stroke chart-judged" d={insideLine} />
        </>
      )}
      {findMarkedPoints(points).map((point) => (
        <circle
          key={point.x}
          className={isJudged(point) ? 'chart-judged' : undefined}
          cx={point.x}
          cy={point.y}
          r={isStrong ? STRONG_FIGURE_RADIUS : FIGURE_RADIUS}
        />
      ))}
      {dots.map((point, index) => (
        <circle
          key={index}
          className={isJudged(point) ? 'chart-dot chart-judged' : 'chart-dot'}
          cx={point.x}
          cy={point.y}
          r={isStrong ? STRONG_DOT_RADIUS : DOT_RADIUS}
        />
      ))}
    </g>
  );
}
