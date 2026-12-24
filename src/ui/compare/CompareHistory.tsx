import { useMemo, useRef } from 'react';
import type { ComparedCountry } from '../../app/usePanels';
import { getMapLabel } from '../../data/displayName';
import { useMessages } from '../../i18n';
import {
  formatAxisValue,
  formatFigure,
  getHistory,
  getSeriesTitle,
  isOutput,
  type Indicator,
  type Period,
  type Series,
} from '../../indicators';
import { buildLinePath, findLonePoints } from '../chart/chartScale';
import { describeLine } from '../chart/describeHistory';
import { buildCompareChart, type ChartArea, type CompareChart, type ComparedLine } from './compareScale';
import { useElementSize, type ElementSize } from './useElementSize';

export interface CompareHistoryProps {
  indicator: Indicator;
  series: Series;
  compared: readonly ComparedCountry[];
  chosenYear: Period | null;
}

interface CompareLinesProps {
  chart: CompareChart;
  area: ChartArea;
  width: number;
  indicator: Indicator;
  summary: string;
}

interface LineLabelProps {
  line: ComparedLine;
  x: number;
  width: number;
}

const AXIS_WIDTH = 48;
const OUTPUT_AXIS_WIDTH = 72;
const AXIS_HEIGHT = 24;
const TOP_SPACE = 10;
const LABEL_SPACE = 28;
const SWATCH_SIZE = 9;
const SWATCH_GAP = 6;
const CHARACTER_WIDTH = 7.4;
const MAX_LABEL_SHARE = 0.34;
const MIN_SIZE = 60;
const UNKNOWN_SIZE: ElementSize = { width: 0, height: 0 };

function getArea(
  { width, height }: ElementSize,
  names: readonly string[],
  axisWidth: number,
): ChartArea {
  const longest = Math.max(0, ...names.map((name) => name.length)) * CHARACTER_WIDTH;
  const labelWidth = Math.min(longest, width * MAX_LABEL_SHARE) + LABEL_SPACE;
  return {
    left: axisWidth,
    right: width - labelWidth,
    top: TOP_SPACE,
    bottom: height - AXIS_HEIGHT,
  };
}

function LineLabel({ line, x, width }: LineLabelProps) {
  const room = Math.floor((width + 1) / CHARACTER_WIDTH);
  const text = line.name.length > room ? `${line.name.slice(0, room - 1).trimEnd()}…` : line.name;
  return (
    <>
      <rect
        x={x - SWATCH_GAP - SWATCH_SIZE}
        y={line.labelY - SWATCH_SIZE / 2}
        width={SWATCH_SIZE}
        height={SWATCH_SIZE}
        fill={line.color}
      />
      <text x={x} y={line.labelY} dy="0.32em">
        {text}
      </text>
    </>
  );
}

function CompareLines({ chart, area, width, indicator, summary }: CompareLinesProps) {
  const messages = useMessages();
  const { left, right, top, bottom } = area;
  const labelX = right + LABEL_SPACE;
  return (
    <svg role="img" aria-label={summary}>
      {chart.gridLines.map(({ value, y }) => (
        <g key={value}>
          <path className="compare-grid" d={`M${left} ${y}H${right}`} />
          <text x={left - 8} y={y} dy="0.32em" textAnchor="end">
            {formatAxisValue(messages, value, indicator.valueStyle)}
          </text>
        </g>
      ))}
      {chart.years.map(({ period, x }) => (
        <text key={period} x={x} y={bottom + AXIS_HEIGHT - 4} textAnchor="middle">
          {period}
        </text>
      ))}
      {chart.chosenX !== null && (
        <path className="compare-chosen" d={`M${chart.chosenX} ${top}V${bottom}`} />
      )}
      {chart.lines.map((line) => (
        <g key={line.iso3}>
          <path className="compare-line" stroke={line.color} d={buildLinePath(line.points)} />
          {findLonePoints(line.points).map(({ period, x, y }) => (
            <circle key={period} cx={x} cy={y ?? 0} r="2.4" fill={line.color} />
          ))}
          {line.chosen && line.chosen.y !== null && (
            <circle className="compare-dot" cx={line.chosen.x} cy={line.chosen.y} r="4.5" fill={line.color} />
          )}
          <LineLabel line={line} x={labelX} width={width - labelX} />
        </g>
      ))}
    </svg>
  );
}

export function CompareHistory({ indicator, series, compared, chosenYear }: CompareHistoryProps) {
  const messages = useMessages();
  const frame = useRef<HTMLDivElement>(null);
  const size = useElementSize(frame) ?? UNKNOWN_SIZE;
  const histories = useMemo(
    () =>
      compared.map(({ iso3, color, country }) => ({
        iso3,
        color,
        name: getMapLabel(messages.language, country),
        history: getHistory(series, iso3),
      })),
    [messages, series, compared],
  );
  const axisWidth = isOutput(indicator) ? OUTPUT_AXIS_WIDTH : AXIS_WIDTH;
  const area = getArea(size, histories.map(({ name }) => name), axisWidth);
  const chart = buildCompareChart(histories, chosenYear, area);
  const title = getSeriesTitle(messages, indicator);
  const format = (value: number) => formatFigure(messages, indicator, value);
  const summary = chart?.lines.map(({ name, points }) => describeLine(messages, name, points, format));
  const isDrawn = size.width > MIN_SIZE && size.height > MIN_SIZE;

  return (
    <div className="compare-history">
      <h3 className="small-caps">{chart ? `${title}, ${chart.first}–${chart.last}` : title}</h3>
      <div ref={frame} className="compare-frame">
        {chart && summary && isDrawn && (
          <CompareLines
            chart={chart}
            area={area}
            width={size.width}
            indicator={indicator}
            summary={[`${title}.`, ...summary].join(' ')}
          />
        )}
        {!chart && <p className="compare-hint">{messages.noIndicatorData}</p>}
      </div>
    </div>
  );
}
