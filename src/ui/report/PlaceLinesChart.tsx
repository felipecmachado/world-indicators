import { useMemo, useState } from 'react';
import { useMessages, type Messages } from '../../i18n';
import {
  buildPlaceLines,
  formatAxisValue,
  formatFigure,
  getAxisUnit,
  getPlaceName,
  LINE_SETS,
  markEstimate,
  WORLD_PLACE,
  type Indicator,
  type LineSet,
  type Period,
  type PlaceId,
  type PlaceReport,
} from '../../indicators';
import { BridgeKey } from '../chart/BridgeKey';
import '../chart/chart.css';
import { buildBridgePath, buildLinePath, findMarkedPoints, hasBridges } from '../chart/chartScale';
import { describeLine, type FormatSeriesValue } from '../chart/describeHistory';
import '../compare/compare.css';
import { CompareReadout } from '../compare/CompareReadout';
import {
  buildCompareChart,
  findYearIndex,
  type ChartArea,
  type CompareChart,
  type ComparedHistory,
  type ComparedLine,
} from '../compare/compareScale';
import { useElementSize, type ElementSize } from '../compare/useElementSize';
import { describeYearFigures, listYearFigures } from '../compare/yearFigures';
import { YearReader } from './YearReader';

export interface PlaceLinesChartProps {
  indicator: Indicator;
  reports: readonly PlaceReport[];
  basePeriod: Period | null;
  lineSet: LineSet;
  onChange: (lineSet: LineSet) => void;
}

interface PlotProps {
  chart: CompareChart;
  area: ChartArea;
  summary: string;
  activeIndex: number | null;
  formatAxis: FormatSeriesValue;
  getLabel: (line: ComparedLine) => string;
}

interface PlaceLineProps {
  line: ComparedLine;
  area: ChartArea;
  activeIndex: number | null;
  label: string;
}

const AXIS_WIDTH = 46;
const AXIS_HEIGHT = 24;
const TOP_SPACE = 12;
const LABEL_SPACE = 22;
const CHARACTER_WIDTH = 6.9;
const MAX_LABEL_SHARE = 0.48;
const LEADER_GAP = 5;
const MIN_WIDTH = 160;
const INDEX_CAPTION = '2000 = 100';

function getArea({ width, height }: ElementSize, longestLabel: number): ChartArea {
  const labelWidth = Math.min(longestLabel * CHARACTER_WIDTH, width * MAX_LABEL_SHARE);
  return {
    left: AXIS_WIDTH,
    right: width - labelWidth - LABEL_SPACE,
    top: TOP_SPACE,
    bottom: height - AXIS_HEIGHT,
  };
}

function formatIndex({ locale }: Messages, value: number): string {
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(value);
}

function PlaceLinePath({ line, area, activeIndex, label }: PlaceLineProps) {
  const { iso3, points, end, labelY } = line;
  const isWorld = iso3 === WORLD_PLACE;
  const shown = activeIndex === null ? undefined : points[activeIndex];
  const labelX = area.right + LABEL_SPACE;
  return (
    <g className="place-line" data-world={isWorld}>
      <path className="place-line-bridge" d={buildBridgePath(points)} />
      <path d={buildLinePath(points)} />
      {findMarkedPoints(points).map(({ period, x, y }) => (
        <circle key={period} cx={x} cy={y} r={isWorld ? 2.2 : 1.4} />
      ))}
      <path
        className="place-line-leader"
        d={`M${end.x + LEADER_GAP} ${end.y}L${labelX - LEADER_GAP} ${labelY}`}
      />
      <circle cx={end.x} cy={end.y} r={isWorld ? 4.5 : 3} />
      {shown && shown.y !== null && <circle cx={shown.x} cy={shown.y} r={isWorld ? 4.5 : 3.5} />}
      <text x={labelX} y={labelY} dy="0.32em">
        {label}
      </text>
    </g>
  );
}

function PlaceLinesPlot({ chart, area, summary, activeIndex, formatAxis, getLabel }: PlotProps) {
  const { left, right, top, bottom } = area;
  const { lines, gridLines, years, chosenX } = chart;
  const activeX = activeIndex === null ? undefined : lines[0].points[activeIndex]?.x;
  return (
    <svg role="img" aria-label={summary}>
      {gridLines.map(({ value, y }) => (
        <g key={value}>
          <path className="chart-grid" d={`M${left} ${y}H${right}`} />
          <text x={left - 7} y={y} dy="0.32em" textAnchor="end">
            {formatAxis(value)}
          </text>
        </g>
      ))}
      {years.map(({ period, x }) => (
        <text key={period} x={x} y={bottom + AXIS_HEIGHT - 5} textAnchor="middle">
          {period}
        </text>
      ))}
      {chosenX !== null && <path className="place-lines-base" d={`M${chosenX} 0V${bottom}`} />}
      {activeX !== undefined && (
        <path className="chart-cursor" d={`M${activeX} ${top}V${bottom}`} />
      )}
      {lines
        .toSorted((a, b) => Number(a.iso3 === WORLD_PLACE) - Number(b.iso3 === WORLD_PLACE))
        .map((line) => (
          <PlaceLinePath
            key={line.iso3}
            line={line}
            area={area}
            activeIndex={activeIndex}
            label={getLabel(line)}
          />
        ))}
    </svg>
  );
}

export function PlaceLinesChart(props: PlaceLinesChartProps) {
  const { indicator, reports, basePeriod, lineSet, onChange } = props;
  const messages = useMessages();
  const { report: words, places: placeWords } = messages;
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const { ref, size } = useElementSize();
  const { isIndexed, lines, notAveraged, missing, startless } = useMemo(
    () => buildPlaceLines(indicator, reports),
    [indicator, reports],
  );
  const histories = useMemo(
    () =>
      lines.map(({ placeId, history }): ComparedHistory => ({
        iso3: placeId,
        name: getPlaceName(messages, placeId),
        color: placeId === WORLD_PLACE ? 'var(--ink)' : 'var(--world-line)',
        history,
      })),
    [messages, lines],
  );
  const listNames = (ids: readonly PlaceId[]) =>
    ids.map((placeId) => getPlaceName(messages, placeId)).join(', ');
  const unitText = isIndexed ? INDEX_CAPTION : messages.indicators[indicator.id].unit;
  const title = `${words.lineTitles[lineSet]}, ${unitText}`;
  const caption = [
    title,
    ...(notAveraged.length > 0 ? [`${listNames(notAveraged)}: ${words.notAveraged}`] : []),
    ...(missing.length > 0 ? [words.noDataForLines(listNames(missing))] : []),
    ...(startless.length > 0 ? [words.noStartForLines(listNames(startless))] : []),
  ].join('. ');
  const format: FormatSeriesValue = (value) =>
    isIndexed ? formatIndex(messages, value) : formatFigure(messages, indicator, value);
  const getLabel = ({ name, points }: ComparedLine) => {
    const last = points.findLast(({ value }) => value !== null);
    return last && last.value !== null
      ? `${name} ${markEstimate(messages, format(last.value), last.isEstimate)}`
      : name;
  };
  const measure = (area: ChartArea) => buildCompareChart(histories, basePeriod, area);
  const labels = measure(getArea(size, 0))?.lines.map((line) => getLabel(line).length) ?? [];
  const area = getArea(size, Math.max(0, ...labels));
  const chart = measure(area);
  const lastIndex = (chart?.periods.length ?? 1) - 1;
  const activeIndex = hoveredIndex === null ? null : Math.min(hoveredIndex, lastIndex);
  const shownIndex = activeIndex ?? lastIndex;
  const figures = chart ? listYearFigures(messages, histories, shownIndex, format) : [];
  const unit = getAxisUnit(messages, indicator.valueStyle, chart?.highest ?? 0);
  const formatAxis: FormatSeriesValue = (value) =>
    isIndexed
      ? formatIndex(messages, value)
      : formatAxisValue(messages, value, indicator.valueStyle, unit);
  const buttonWords: Record<LineSet, string> = {
    regions: placeWords.regions,
    blocs: placeWords.blocs,
    powers: placeWords.powers,
    none: words.noLines,
  };

  return (
    <div className="place-lines">
      <div className="place-lines-head">
        <p>{caption}</p>
        <div className="chart-switch" role="group" aria-label={words.chooseLines}>
          {LINE_SETS.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={option === lineSet}
              onClick={() => onChange(option)}
            >
              {buttonWords[option]}
            </button>
          ))}
        </div>
      </div>
      <div ref={ref} className="place-lines-frame">
        {chart && size.width > MIN_WIDTH && (
          <>
            <PlaceLinesPlot
              chart={chart}
              area={area}
              summary={[
                `${title}.`,
                ...chart.lines.map(({ name, points }) =>
                  describeLine(messages, name, points, format),
                ),
              ].join(' ')}
              activeIndex={activeIndex}
              formatAxis={formatAxis}
              getLabel={getLabel}
            />
            <YearReader
              label={messages.yearShownFor(title)}
              text={`${chart.periods[shownIndex]}: ${describeYearFigures(messages, figures)}`}
              activeIndex={activeIndex}
              restIndex={lastIndex}
              lastIndex={lastIndex}
              findIndex={(x) => findYearIndex(x, area, chart.periods.length)}
              onActivate={setHoveredIndex}
            />
            {activeIndex !== null && (
              <CompareReadout
                period={chart.periods[activeIndex]}
                figures={figures}
                x={chart.lines[0].points[activeIndex].x}
                area={area}
                width={size.width}
                emphasised={WORLD_PLACE}
              />
            )}
          </>
        )}
      </div>
      {chart?.lines.some(({ points }) => hasBridges(points)) && (
        <BridgeKey text={messages.bridgedYears} />
      )}
    </div>
  );
}
