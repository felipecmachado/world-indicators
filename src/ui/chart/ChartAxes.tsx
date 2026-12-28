import { useMessages } from '../../i18n';
import { getPeriodLabel, type ChangeSpan } from '../../indicators';
import type { AxisTick, ChartArea, GridLine } from './chartScale';
import type { FormatSeriesValue } from './describeHistory';
import type { PlotSpan } from './linePath';
import { useTextWidth, type MeasureText } from './useTextWidth';
import './chart.css';

export interface ChartBand {
  years: ChangeSpan;
  span: PlotSpan;
}

export interface ChartAxesProps {
  area: ChartArea;
  gridLines: readonly GridLine[];
  ticks: readonly AxisTick[];
  band: ChartBand | null;
  formatAxis: FormatSeriesValue;
}

interface BandProps {
  area: ChartArea;
  band: ChartBand;
}

const TICK_FONT_SIZE = 12.5;
const GUTTER_GAP = 8;
const TICK_HEIGHT = 5;
const LABEL_DROP = 17;
const BAND_RISE = 19;
const BAND_LABEL_RISE = 5;

export function getGutter(
  measure: MeasureText,
  ticks: readonly number[],
  formatAxis: FormatSeriesValue,
): number {
  const widths = ticks.map((value) => measure(formatAxis(value), TICK_FONT_SIZE));
  return Math.ceil(Math.max(...widths)) + GUTTER_GAP;
}

function Band({ area, band }: BandProps) {
  const messages = useMessages();
  const measure = useTextWidth();
  const { left, right, top, bottom } = area;
  const { years, span } = band;
  const text = [years.from, years.to].map((period) => getPeriodLabel(messages, period)).join(' → ');
  const half = measure(text, TICK_FONT_SIZE) / 2;
  const middle = Math.min(right - half, Math.max(left + half, (span.from + span.to) / 2));
  return (
    <>
      <rect
        className="chart-band"
        x={span.from}
        y={top - BAND_RISE}
        width={span.to - span.from}
        height={bottom - top + BAND_RISE}
      />
      <text x={middle} y={top - BAND_LABEL_RISE} textAnchor="middle">
        {text}
      </text>
    </>
  );
}

export function ChartAxes({ area, gridLines, ticks, band, formatAxis }: ChartAxesProps) {
  const { left, right, bottom } = area;
  return (
    <>
      {band && <Band area={area} band={band} />}
      {gridLines.map(({ value, y }) => (
        <g key={value}>
          <path className="chart-grid" d={`M${left} ${y}H${right}`} />
          <text x={left - GUTTER_GAP + 1} y={y} dy="0.32em" textAnchor="end">
            {formatAxis(value)}
          </text>
        </g>
      ))}
      <path className="chart-baseline" d={`M${left} ${bottom}H${right}`} />
      {ticks.map(({ text, x }) => (
        <g key={text}>
          <path className="chart-baseline" d={`M${x} ${bottom}v${TICK_HEIGHT}`} />
          <text x={x} y={bottom + LABEL_DROP} textAnchor="middle">
            {text}
          </text>
        </g>
      ))}
    </>
  );
}
