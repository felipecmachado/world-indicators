import { useState, type KeyboardEvent, type PointerEvent } from 'react';
import { useMessages } from '../../i18n';
import { formatAxisValue, type ValueStyle } from '../../indicators';
import {
  buildLinePath,
  CHART_HEIGHT,
  CHART_WIDTH,
  findLonePoints,
  findNearestIndex,
  PLOT_BOTTOM,
  PLOT_LEFT,
  PLOT_RIGHT,
  PLOT_TOP,
  type AxisLabel,
  type Chart,
  type ChartPoint,
} from './chartScale';
import { findLastKnown } from './describeHistory';

export interface ChartReading {
  country: string;
  world: string | null;
  period: string | null;
}

export type ReadChart = (activeIndex: number | null) => ChartReading;

export interface LineChartProps {
  chart: Chart;
  axisLabels: AxisLabel[];
  valueStyle: ValueStyle;
  summary: string;
  readerLabel: string;
  chosenIndex: number | null;
  read: ReadChart;
}

interface PointMarkProps {
  point: ChartPoint | null;
  className: string;
  radius?: number;
}

const AXIS_BASELINE = 194;
const DOT_RADIUS = 5.5;
const LONE_POINT_RADIUS = 3.5;

function PointMark({ point, className, radius = DOT_RADIUS }: PointMarkProps) {
  if (!point || point.y === null) return null;
  return <circle className={className} cx={point.x} cy={point.y} r={radius} />;
}

function describeReading({ period, country, world }: ChartReading): string {
  const values = world === null ? country : `${country}, ${world}`;
  return period === null ? values : `${period}: ${values}`;
}

export function LineChart(props: LineChartProps) {
  const { chart, axisLabels, valueStyle, summary, readerLabel, chosenIndex, read } = props;
  const messages = useMessages();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const { country, world, gridLines, periods } = chart;
  const lastIndex = periods.length - 1;
  const restIndex = chosenIndex ?? lastIndex;
  const shownIndex = activeIndex ?? restIndex;
  const countryPoint = activeIndex === null ? findLastKnown(country, restIndex) : country[activeIndex];
  const worldPoint = activeIndex === null ? null : (world[activeIndex] ?? null);
  const reading = read(activeIndex);

  const readPointer = (event: PointerEvent<HTMLDivElement>) => {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    setActiveIndex(findNearestIndex((event.clientX - left) / width, periods.length));
  };

  const readKey = (event: KeyboardEvent) => {
    const targets: Partial<Record<string, number>> = {
      ArrowLeft: shownIndex - 1,
      ArrowDown: shownIndex - 1,
      ArrowRight: shownIndex + 1,
      ArrowUp: shownIndex + 1,
      Home: 0,
      End: lastIndex,
    };
    const target = targets[event.key];
    if (target === undefined) return;
    event.preventDefault();
    setActiveIndex(Math.min(lastIndex, Math.max(0, target)));
  };

  return (
    <>
      <div className="chart-frame">
        <svg viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`} role="img" aria-label={summary}>
          {gridLines.map((line) => (
            <path
              key={line.value}
              className="chart-grid"
              d={`M${PLOT_LEFT} ${line.y}H${PLOT_RIGHT}`}
            />
          ))}
          {gridLines.map((line) => (
            <text key={line.value} x={PLOT_LEFT} y={line.labelY}>
              {formatAxisValue(messages, line.value, valueStyle)}
            </text>
          ))}
          {chosenIndex !== null && (
            <path
              className="chart-chosen"
              d={`M${country[chosenIndex].x} ${PLOT_TOP}V${PLOT_BOTTOM}`}
            />
          )}
          {activeIndex !== null && (
            <path
              className="chart-cursor"
              d={`M${country[activeIndex].x} ${PLOT_TOP}V${PLOT_BOTTOM}`}
            />
          )}
          <path className="chart-world" d={buildLinePath(world)} />
          <path className="chart-country" d={buildLinePath(country)} />
          {findLonePoints(country).map((point) => (
            <PointMark
              key={point.period}
              className="chart-lone-point"
              point={point}
              radius={LONE_POINT_RADIUS}
            />
          ))}
          <PointMark className="chart-world-dot" point={worldPoint} />
          <PointMark className="chart-country-dot" point={countryPoint} />
          {axisLabels.map(({ text, x, anchor }) => (
            <text key={text} x={x} y={AXIS_BASELINE} textAnchor={anchor}>
              {text}
            </text>
          ))}
        </svg>
        <div
          className="chart-reader"
          role="slider"
          tabIndex={0}
          aria-label={readerLabel}
          aria-valuemin={0}
          aria-valuemax={lastIndex}
          aria-valuenow={shownIndex}
          aria-valuetext={describeReading(reading)}
          onFocus={() => setActiveIndex((index) => index ?? restIndex)}
          onBlur={() => setActiveIndex(null)}
          onPointerMove={readPointer}
          onPointerDown={readPointer}
          onPointerLeave={() => setActiveIndex(null)}
          onKeyDown={readKey}
        />
      </div>
      <div className="chart-key">
        <span className="chart-key-country">{reading.country}</span>
        {reading.world !== null && <span className="chart-key-world">{reading.world}</span>}
        {reading.period !== null && <span className="chart-key-period">{reading.period}</span>}
      </div>
    </>
  );
}
