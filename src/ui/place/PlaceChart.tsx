import { useMemo, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { useMessages, type Messages } from '../../i18n';
import {
  formatAxisValue,
  formatFigure,
  formatLevel,
  formatPlaceFigure,
  getAxisUnit,
  getPlaceName,
  isOutput,
  markEstimate,
  type Indicator,
  type PlaceReport,
} from '../../indicators';
import { BridgeKey } from '../chart/BridgeKey';
import {
  buildBridgePath,
  buildLinePath,
  findMarkedPoints,
  hasBridges,
} from '../chart/chartScale';
import { describeLine } from '../chart/describeHistory';
import { CompareReadout } from '../compare/CompareReadout';
import {
  buildCompareChart,
  findYearIndex,
  type ChartArea,
  type ComparedHistory,
  type ComparedLine,
} from '../compare/compareScale';
import { useElementSize, type ElementSize } from '../compare/useElementSize';
import { describeYearFigures, listYearFigures } from '../compare/yearFigures';
import '../compare/compare.css';

export interface PlaceChartProps {
  report: PlaceReport;
  world: PlaceReport | null;
  chosenYear: string | null;
}

interface PlaceLineProps {
  line: ComparedLine;
  label: string;
  labelX: number;
  shownIndex: number | null;
}

const PLACE_COLOR = 'var(--ink)';
const WORLD_COLOR = 'var(--world-line)';
const AXIS_WIDTH = 44;
const AXIS_HEIGHT = 24;
const TOP_SPACE = 10;
const LABEL_GAP = 10;
const CHARACTER_WIDTH = 7.2;
const MAX_LABEL_SHARE = 0.4;
const MAX_LABEL_LENGTH = 23;
const MIN_WIDTH = 60;

function toHistory(messages: Messages, report: PlaceReport, color: string): ComparedHistory {
  const { placeId, history } = report;
  return { iso3: placeId, name: getPlaceName(messages, placeId), color, history };
}

function listHistories(
  messages: Messages,
  report: PlaceReport,
  world: PlaceReport | null,
): ComparedHistory[] {
  const hasWorld = world !== null && world.placeId !== report.placeId && !isOutput(report.indicator);
  return [
    toHistory(messages, report, PLACE_COLOR),
    ...(hasWorld ? [toHistory(messages, world, WORLD_COLOR)] : []),
  ];
}

function getLabel(
  messages: Messages,
  indicator: Indicator,
  { name, history }: ComparedHistory,
): string {
  const last = history.findLast(({ value }) => value !== null);
  if (!last || last.value === null || isOutput(indicator)) return name;
  const figure = formatPlaceFigure(messages, indicator, last.value).value;
  const label = `${name} ${markEstimate(messages, figure, last.isEstimate)}`;
  return label.length > MAX_LABEL_LENGTH ? name : label;
}

function getArea({ width, height }: ElementSize, labels: readonly string[]): ChartArea {
  const longest = Math.max(...labels.map(({ length }) => length)) * CHARACTER_WIDTH;
  return {
    left: AXIS_WIDTH,
    right: width - Math.min(longest, width * MAX_LABEL_SHARE) - LABEL_GAP,
    top: TOP_SPACE,
    bottom: height - AXIS_HEIGHT,
  };
}

function PlaceLine({ line, label, labelX, shownIndex }: PlaceLineProps) {
  const { iso3, color, points, end, labelY } = line;
  const shown = shownIndex === null ? end : points[shownIndex];
  return (
    <g className="place-line" data-dashed={color === WORLD_COLOR}>
      <path className="chart-bridge" d={buildBridgePath(points)} />
      <path stroke={color} d={buildLinePath(points)} />
      {findMarkedPoints(points).map(({ period, x, y }) => (
        <circle key={`${iso3}-${period}`} cx={x} cy={y} r="2.2" fill={color} />
      ))}
      {shown.y !== null && <circle cx={shown.x} cy={shown.y} r="3.5" fill={color} />}
      <text className="place-line-name" x={labelX} y={labelY} dy="0.32em">
        {label}
      </text>
    </g>
  );
}

export function PlaceChart({ report, world, chosenYear }: PlaceChartProps) {
  const messages = useMessages();
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const { ref, size } = useElementSize();
  const { indicator } = report;
  const histories = useMemo(
    () => listHistories(messages, report, world),
    [messages, report, world],
  );
  const labels = histories.map((history) => getLabel(messages, indicator, history));
  const area = getArea(size, labels);
  const chart = buildCompareChart(histories, chosenYear, area);
  if (!chart) return null;

  const { lines, gridLines, years, periods, highest, chosenIndex, chosenX } = chart;
  const lastIndex = periods.length - 1;
  const restIndex = chosenIndex ?? lastIndex;
  const activeIndex = hoveredIndex === null ? null : Math.min(hoveredIndex, lastIndex);
  const shownIndex = activeIndex ?? restIndex;
  const title = messages.indicators[indicator.id].name;
  const unit = getAxisUnit(messages, indicator.valueStyle, highest);
  const heading = [title, unit.name, `${periods[0]}–${periods[lastIndex]}`];
  const summary = lines.map(({ name, points }) =>
    describeLine(messages, name, points, (value) => formatFigure(messages, indicator, value)),
  );
  const figures = listYearFigures(messages, histories, shownIndex, (value) =>
    formatLevel(messages, indicator, value),
  );
  const activeX = activeIndex === null ? undefined : lines[0].points[activeIndex]?.x;

  const readPointer = ({ currentTarget, clientX }: PointerEvent<HTMLDivElement>) =>
    setHoveredIndex(
      findYearIndex(clientX - currentTarget.getBoundingClientRect().left, area, periods.length),
    );
  const showYear = (index: number) => setHoveredIndex(Math.min(lastIndex, Math.max(0, index)));
  const readKey = (event: KeyboardEvent) => {
    const targets: Partial<Record<string, number>> = {
      ArrowLeft: shownIndex - 1,
      ArrowRight: shownIndex + 1,
      Home: 0,
      End: lastIndex,
    };
    const target = targets[event.key];
    if (target === undefined) return;
    event.preventDefault();
    showYear(target);
  };

  return (
    <section className="sheet-section chart">
      <h3 className="small-caps">{heading.filter((part) => part !== null).join(', ')}</h3>
      <div ref={ref} className="place-chart">
        {size.width > MIN_WIDTH && (
          <>
            <svg
              role="img"
              aria-label={[
                messages.places.describeChart(title, periods[0], periods[lastIndex]),
                ...summary,
              ].join(' ')}
            >
              {gridLines.map(({ value, y }) => (
                <g key={value}>
                  <path className="chart-grid" d={`M${area.left} ${y}H${area.right}`} />
                  <text x={area.left - 8} y={y} dy="0.32em" textAnchor="end">
                    {formatAxisValue(messages, value, indicator.valueStyle, unit)}
                  </text>
                </g>
              ))}
              {years.map(({ period, x }) => (
                <text key={period} x={x} y={area.bottom + AXIS_HEIGHT - 5} textAnchor="middle">
                  {period}
                </text>
              ))}
              {chosenX !== null && (
                <path className="chart-chosen" d={`M${chosenX} ${area.top}V${area.bottom}`} />
              )}
              {activeX !== undefined && (
                <path className="chart-cursor" d={`M${activeX} ${area.top}V${area.bottom}`} />
              )}
              {lines.toReversed().map((line) => (
                <PlaceLine
                  key={line.iso3}
                  line={line}
                  label={labels[histories.findIndex(({ iso3 }) => iso3 === line.iso3)]}
                  labelX={area.right + LABEL_GAP}
                  shownIndex={activeIndex ?? chosenIndex}
                />
              ))}
            </svg>
            <div
              className="chart-reader"
              role="slider"
              tabIndex={0}
              aria-label={messages.yearShownFor(title)}
              aria-valuemin={0}
              aria-valuemax={lastIndex}
              aria-valuenow={shownIndex}
              aria-valuetext={`${periods[shownIndex]}: ${describeYearFigures(messages, figures)}`}
              onFocus={() => setHoveredIndex((index) => index ?? restIndex)}
              onBlur={() => setHoveredIndex(null)}
              onPointerMove={readPointer}
              onPointerDown={readPointer}
              onPointerLeave={() => setHoveredIndex(null)}
              onKeyDown={readKey}
            />
            {activeIndex !== null && activeX !== undefined && (
              <CompareReadout
                period={periods[activeIndex]}
                figures={figures}
                x={activeX}
                area={area}
                width={size.width}
                emphasised={null}
              />
            )}
          </>
        )}
      </div>
      {lines.some(({ points }) => hasBridges(points)) && <BridgeKey text={messages.bridgedYears} />}
    </section>
  );
}
