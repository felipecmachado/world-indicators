import { useMemo } from 'react';
import { useMessages } from '../../i18n';
import {
  formatFigure,
  getAxisUnit,
  getFigureTitle,
  getJudgedSpan,
  getPlaceName,
  hasChange,
  isOutput,
  type Period,
  type PeriodValue,
  type PlaceReport,
} from '../../indicators';
import { listYearTicks, plotHistory } from '../chart/chartScale';
import {
  describeChartTitle,
  describeLine,
  describePlacePoint,
  findLastKnown,
  type FormatSeriesValue,
} from '../chart/describeHistory';
import { LineChart, type ReadChart } from '../chart/LineChart';
import '../chart/chart.css';

export interface PlaceChartProps {
  report: PlaceReport;
  world: PlaceReport | null;
  chosenYear: Period | null;
}

function getWorldHistory({ placeId, indicator }: PlaceReport, world: PlaceReport | null): PeriodValue[] {
  const isCompared = world !== null && world.placeId !== placeId && !isOutput(indicator);
  return isCompared && world.history.some(({ value }) => value !== null) ? world.history : [];
}

export function PlaceChart({ report, world: worldReport, chosenYear }: PlaceChartProps) {
  const messages = useMessages();
  const { indicator, placeId } = report;
  const chart = useMemo(
    () => plotHistory({ country: report.history, world: getWorldHistory(report, worldReport) }),
    [report, worldReport],
  );
  const hasLine = hasChange(indicator) || report.history.some(({ value }) => value !== null);
  if (!chart || !hasLine) return null;

  const { country: place, world, periods } = chart;
  const name = getPlaceName(messages, placeId);
  const title = getFigureTitle(messages, indicator);
  const unit = getAxisUnit(messages, indicator.valueStyle, chart.highest);
  const format: FormatSeriesValue = (value) => formatFigure(messages, indicator, value);
  const lastIndex = periods.length - 1;
  const chosenIndex =
    chosenYear !== null && periods.includes(chosenYear) ? periods.indexOf(chosenYear) : null;
  const restIndex = chosenIndex ?? lastIndex;
  const summary = [
    messages.places.describeChart(title, periods[0], periods[lastIndex]),
    describeLine(messages, name, place, format),
    ...(world.length > 0 ? [describeLine(messages, messages.world, world, format)] : []),
  ];
  const read: ReadChart = (activeIndex) => {
    const period = periods[activeIndex ?? restIndex];
    const readLine = (lineName: string, points: readonly PeriodValue[]) =>
      describePlacePoint(
        messages,
        lineName,
        activeIndex === null ? findLastKnown(points, restIndex) : points[activeIndex],
        period,
        format,
      );
    return {
      country: readLine(name, place),
      world: world.length > 0 ? readLine(messages.world, world) : null,
      period,
    };
  };

  return (
    <section className="sheet-section chart">
      <h3 className="small-caps">{describeChartTitle(title, unit, periods)}</h3>
      <LineChart
        chart={chart}
        listTicks={listYearTicks}
        valueStyle={indicator.valueStyle}
        unit={unit}
        bridgeText={messages.bridgedYears}
        summary={summary.join(' ')}
        readerLabel={messages.yearShownFor(title)}
        chosenIndex={chosenIndex}
        judged={getJudgedSpan(report)}
        read={read}
      />
    </section>
  );
}
