import { useState } from 'react';
import { useMessages } from '../../i18n';
import {
  formatAxisValue,
  type AxisUnit,
  type JudgedSpan,
  type PeriodValue,
  type ValueStyle,
} from '../../indicators';
import { useElementSize, type ElementSize } from '../compare/useElementSize';
import { BridgeKey } from './BridgeKey';
import { ChartAxes, getGutter } from './ChartAxes';
import { ChartLine } from './ChartLine';
import {
  AXIS_HEIGHT,
  BAND_TOP,
  findNearestIndex,
  placeGridLines,
  placePoints,
  placeSpan,
  PLOT_TOP,
  type Chart,
  type ChartArea,
  type ChartPoint,
  type ListTicks,
} from './chartScale';
import { findLastKnown, type FormatSeriesValue } from './describeHistory';
import { listVerdicts, placeJudged } from './judgedLine';
import { hasBridges, isDrawn, type DrawnPoint } from './linePath';
import { useTextWidth } from './useTextWidth';
import { LineSample, VerdictKey } from './VerdictKey';
import { YearReader } from './YearReader';
import './chart.css';

export interface ChartReading {
  country: string;
  world: string | null;
  period: string | null;
}

export type ReadChart = (activeIndex: number | null) => ChartReading;

export interface LineChartProps {
  chart: Chart;
  listTicks: ListTicks;
  valueStyle: ValueStyle;
  unit: AxisUnit;
  bridgeText: string;
  summary: string;
  readerLabel: string;
  chosenIndex: number | null;
  judged: JudgedSpan | null;
  read: ReadChart;
}

const RIGHT_SPACE = 14;
const MIN_WIDTH = 160;

function describeReading({ period, country, world }: ChartReading): string {
  const values = world === null ? country : `${country}, ${world}`;
  return period === null ? values : `${period}: ${values}`;
}

function getArea({ width, height }: ElementSize, gutter: number, hasBand: boolean): ChartArea {
  return {
    left: gutter,
    right: width - RIGHT_SPACE,
    top: hasBand ? BAND_TOP : PLOT_TOP,
    bottom: height - AXIS_HEIGHT,
  };
}

export function LineChart(props: LineChartProps) {
  const { chart, listTicks, valueStyle, unit, bridgeText, summary } = props;
  const { readerLabel, chosenIndex, judged, read } = props;
  const messages = useMessages();
  const measure = useTextWidth();
  const { ref, size } = useElementSize();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const { axis, periods } = chart;
  const lastIndex = periods.length - 1;
  const restIndex = chosenIndex ?? lastIndex;
  const formatAxis: FormatSeriesValue = (value) =>
    formatAxisValue(messages, value, valueStyle, unit);
  const hasBand =
    judged !== null && periods.includes(judged.span.from) && periods.includes(judged.span.to);
  const area = getArea(size, getGutter(measure, axis.ticks, formatAxis), hasBand);
  const place = (entries: readonly PeriodValue[]) =>
    placePoints(entries, axis, area, periods.length);
  const [country, world] = [place(chart.country), place(chart.world)];
  const span = judged && placeSpan(judged.span, periods, area);
  const judgedPlot = placeJudged(judged, periods, area);
  const reading = read(activeIndex);
  const listDots = (points: readonly ChartPoint[]): DrawnPoint[] => {
    const point = activeIndex === null ? findLastKnown(points, restIndex) : points.at(activeIndex);
    return point && isDrawn(point) ? [point] : [];
  };
  const markedIndex = activeIndex ?? (hasBand ? null : chosenIndex);

  return (
    <>
      <div ref={ref} className="chart-frame">
        {size.width > MIN_WIDTH && (
          <>
            <svg className="line-plot" role="img" aria-label={summary}>
              <ChartAxes
                area={area}
                gridLines={placeGridLines(axis, area)}
                ticks={listTicks(periods, area)}
                band={judged && span && { years: judged.span, span }}
                formatAxis={formatAxis}
              />
              {markedIndex !== null && (
                <path
                  className="chart-cursor"
                  d={`M${country[markedIndex].x} ${area.top}V${area.bottom}`}
                />
              )}
              <ChartLine points={world} dots={listDots(world)} isMain={false} judged={null} />
              <ChartLine
                points={country}
                dots={listDots(country)}
                isMain
                judged={judgedPlot}
                washBottom={area.bottom}
              />
            </svg>
            <YearReader
              label={readerLabel}
              text={describeReading(reading)}
              activeIndex={activeIndex}
              restIndex={restIndex}
              lastIndex={lastIndex}
              findIndex={(x) => findNearestIndex(x, area, periods.length)}
              onActivate={setActiveIndex}
            />
          </>
        )}
      </div>
      <div className="chart-key">
        <span>
          <LineSample isMain verdict={judgedPlot?.verdict ?? null} />
          {reading.country}
        </span>
        {reading.world !== null && (
          <span>
            <LineSample isMain={false} verdict={null} />
            {reading.world}
          </span>
        )}
        {reading.period !== null && <span className="chart-key-period">{reading.period}</span>}
      </div>
      <VerdictKey verdicts={listVerdicts([judgedPlot])} />
      {(hasBridges(country) || hasBridges(world)) && <BridgeKey text={bridgeText} />}
    </>
  );
}
