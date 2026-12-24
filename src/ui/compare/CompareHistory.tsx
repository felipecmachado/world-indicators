import { useMemo, useState, type KeyboardEvent, type PointerEvent } from 'react';
import type { ComparedCountry } from '../../app/usePanels';
import { getMapLabel } from '../../data/displayName';
import { useMessages } from '../../i18n';
import {
  formatFigure,
  formatLevel,
  getAxisUnit,
  getHistory,
  getSeriesTitle,
  isQuarterly,
  type IndicatorView,
  type Series,
} from '../../indicators';
import { BridgeKey } from '../chart/BridgeKey';
import { hasBridges } from '../chart/chartScale';
import { describeLine } from '../chart/describeHistory';
import { AXIS_HEIGHT, CHARACTER_WIDTH, CompareLines, LABEL_SPACE } from './CompareLines';
import { CompareReadout } from './CompareReadout';
import {
  buildCompareChart,
  findLineAt,
  findYearIndex,
  type ChartArea,
} from './compareScale';
import type { Emphasise } from './emphasis';
import { useElementSize, type ElementSize } from './useElementSize';
import { describeYearFigures, listYearFigures } from './yearFigures';

export interface CompareHistoryProps {
  view: IndicatorView;
  series: Series;
  compared: readonly ComparedCountry[];
  emphasised: string | null;
  onEmphasise: Emphasise;
}

const AXIS_WIDTH = 56;
const TOP_SPACE = 10;
const MAX_LABEL_SHARE = 0.34;
const MIN_SIZE = 60;

function getArea({ width, height }: ElementSize, names: readonly string[]): ChartArea {
  const longest = Math.max(0, ...names.map((name) => name.length)) * CHARACTER_WIDTH;
  const labelWidth = Math.min(longest, width * MAX_LABEL_SHARE) + LABEL_SPACE;
  return {
    left: AXIS_WIDTH,
    right: width - labelWidth,
    top: TOP_SPACE,
    bottom: height - AXIS_HEIGHT,
  };
}

export function CompareHistory(props: CompareHistoryProps) {
  const { view, series, compared, emphasised, onEmphasise } = props;
  const messages = useMessages();
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const { ref, size } = useElementSize();
  const { indicator } = view.lens;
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
  const title = getSeriesTitle(messages, indicator);
  const area = getArea(size, histories.map(({ name }) => name));
  const chart = buildCompareChart(histories, isQuarterly(indicator) ? null : view.span.to, area);
  if (!chart) {
    return (
      <div className="compare-history">
        <h3 className="small-caps">{title}</h3>
        <p className="compare-hint">{messages.noIndicatorData}</p>
      </div>
    );
  }

  const { lines, periods, highest, chosenIndex } = chart;
  const lastIndex = periods.length - 1;
  const restIndex = chosenIndex ?? lastIndex;
  const activeIndex = hoveredIndex === null ? null : Math.min(hoveredIndex, lastIndex);
  const shownIndex = activeIndex ?? restIndex;
  const unit = getAxisUnit(messages, indicator.valueStyle, highest);
  const heading = [title, unit.name, `${periods[0]}–${periods[lastIndex]}`];
  const summary = lines.map(({ name, points }) =>
    describeLine(messages, name, points, (value) => formatFigure(messages, indicator, value)),
  );
  const figures = listYearFigures(messages, histories, shownIndex, (value) =>
    formatLevel(messages, indicator, value),
  );
  const shownEmphasis = lines.some(({ iso3 }) => iso3 === emphasised) ? emphasised : null;
  const isDrawn = size.width > MIN_SIZE && size.height > MIN_SIZE;

  const readPointer = ({ currentTarget, clientX, clientY }: PointerEvent<HTMLDivElement>) => {
    const box = currentTarget.getBoundingClientRect();
    const [x, y] = [clientX - box.left, clientY - box.top];
    setHoveredIndex(findYearIndex(x, area, periods.length));
    onEmphasise(findLineAt(chart, area, x, y)?.iso3 ?? null);
  };

  const leave = () => {
    setHoveredIndex(null);
    onEmphasise(null);
  };

  const stepLine = (step: number) => {
    const order = lines.toSorted((a, b) => a.labelY - b.labelY).map(({ iso3 }) => iso3);
    const current = order.findIndex((iso3) => iso3 === shownEmphasis);
    const start = current === -1 && step < 0 ? 0 : current;
    onEmphasise(order[(start + step + order.length) % order.length]);
  };

  const showYear = (index: number) => setHoveredIndex(Math.min(lastIndex, Math.max(0, index)));

  const readKey = (event: KeyboardEvent) => {
    const actions: Partial<Record<string, () => void>> = {
      ArrowLeft: () => showYear(shownIndex - 1),
      ArrowRight: () => showYear(shownIndex + 1),
      ArrowUp: () => stepLine(-1),
      ArrowDown: () => stepLine(1),
      Home: () => showYear(0),
      End: () => showYear(lastIndex),
    };
    const action = actions[event.key];
    if (!action) return;
    event.preventDefault();
    action();
  };

  return (
    <div className="compare-history">
      <h3 className="small-caps">{heading.filter((part) => part !== null).join(', ')}</h3>
      <div ref={ref} className="compare-frame">
        {isDrawn && (
          <>
            <CompareLines
              chart={chart}
              area={area}
              width={size.width}
              valueStyle={indicator.valueStyle}
              unit={unit}
              summary={[`${title}.`, ...summary].join(' ')}
              activeIndex={activeIndex}
              emphasised={shownEmphasis}
            />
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
              onBlur={leave}
              onPointerMove={readPointer}
              onPointerDown={readPointer}
              onPointerLeave={leave}
              onKeyDown={readKey}
            />
            {activeIndex !== null && (
              <CompareReadout
                period={periods[activeIndex]}
                figures={figures}
                x={lines[0].points[activeIndex].x}
                area={area}
                width={size.width}
                emphasised={shownEmphasis}
              />
            )}
          </>
        )}
      </div>
      {lines.some(({ points }) => hasBridges(points)) && <BridgeKey text={messages.bridgedYears} />}
    </div>
  );
}
