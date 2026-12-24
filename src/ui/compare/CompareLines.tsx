import { useMessages } from '../../i18n';
import { formatAxisValue, type AxisUnit, type ValueStyle } from '../../indicators';
import { buildBridgePath, buildLinePath, findMarkedPoints } from '../chart/chartScale';
import type { ChartArea, CompareChart, ComparedLine } from './compareScale';

export interface CompareLinesProps {
  chart: CompareChart;
  area: ChartArea;
  width: number;
  valueStyle: ValueStyle;
  unit: AxisUnit;
  summary: string;
  activeIndex: number | null;
  emphasised: string | null;
}

interface CountryLineProps {
  line: ComparedLine;
  area: ChartArea;
  width: number;
  fontSize: number;
  shownIndex: number | null;
  isDimmed: boolean;
}

export const AXIS_HEIGHT = 24;
export const LABEL_SPACE = 36;
export const CHARACTER_WIDTH = 7.4;

const LABEL_FONT_SIZE = 15;
const SWATCH_SIZE = 9;
const SWATCH_GAP = 6;
const LEADER_GAP = 4;

function shorten(name: string, width: number, fontSize: number): string {
  const room = Math.floor(((width + 1) * LABEL_FONT_SIZE) / (CHARACTER_WIDTH * fontSize));
  return name.length > room ? `${name.slice(0, room - 1).trimEnd()}…` : name;
}

function CountryLine({ line, area, width, fontSize, shownIndex, isDimmed }: CountryLineProps) {
  const { name, color, points, end, labelY } = line;
  const labelX = area.right + LABEL_SPACE;
  const swatchX = labelX - SWATCH_GAP - SWATCH_SIZE;
  const shown = shownIndex === null ? undefined : points[shownIndex];
  return (
    <g className="compare-country" data-dimmed={isDimmed}>
      <path className="compare-bridge" stroke={color} d={buildBridgePath(points)} />
      <path className="compare-line" stroke={color} d={buildLinePath(points)} />
      {findMarkedPoints(points).map(({ period, x, y }) => (
        <circle key={period} cx={x} cy={y} r="2.4" fill={color} />
      ))}
      {shown && shown.y !== null && (
        <circle className="compare-dot" cx={shown.x} cy={shown.y} r="4.5" fill={color} />
      )}
      <path
        className="compare-leader"
        stroke={color}
        d={`M${area.right + LEADER_GAP} ${end.y}L${swatchX - LEADER_GAP} ${labelY}`}
      />
      <rect
        x={swatchX}
        y={labelY - SWATCH_SIZE / 2}
        width={SWATCH_SIZE}
        height={SWATCH_SIZE}
        fill={color}
      />
      <text x={labelX} y={labelY} dy="0.32em" fontSize={fontSize}>
        {shorten(name, width - labelX, fontSize)}
      </text>
    </g>
  );
}

export function CompareLines(props: CompareLinesProps) {
  const { chart, area, width, valueStyle, unit, summary, activeIndex, emphasised } = props;
  const messages = useMessages();
  const { left, right, top, bottom } = area;
  const { lines, gridLines, years, labelGap, chosenIndex, chosenX } = chart;
  const fontSize = Math.min(LABEL_FONT_SIZE, labelGap);
  const activeX = activeIndex === null ? undefined : lines[0].points[activeIndex]?.x;
  const ordered = lines.toSorted(
    (a, b) => Number(a.iso3 === emphasised) - Number(b.iso3 === emphasised),
  );

  return (
    <svg role="img" aria-label={summary}>
      {gridLines.map(({ value, y }) => (
        <g key={value}>
          <path className="compare-grid" d={`M${left} ${y}H${right}`} />
          <text x={left - 8} y={y} dy="0.32em" textAnchor="end">
            {formatAxisValue(messages, value, valueStyle, unit)}
          </text>
        </g>
      ))}
      {years.map(({ period, x }) => (
        <text key={period} x={x} y={bottom + AXIS_HEIGHT - 4} textAnchor="middle">
          {period}
        </text>
      ))}
      {chosenX !== null && <path className="compare-chosen" d={`M${chosenX} ${top}V${bottom}`} />}
      {activeX !== undefined && (
        <path className="chart-cursor" d={`M${activeX} ${top}V${bottom}`} />
      )}
      {ordered.map((line) => (
        <CountryLine
          key={line.iso3}
          line={line}
          area={area}
          width={width}
          fontSize={fontSize}
          shownIndex={activeIndex ?? chosenIndex}
          isDimmed={emphasised !== null && emphasised !== line.iso3}
        />
      ))}
    </svg>
  );
}
