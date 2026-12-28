import { useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react';
import { useMessages } from '../../i18n';
import { getPeriodLabel, isQuarter, type Period } from '../../indicators';
import { BridgeKey } from '../chart/BridgeKey';
import { getGutter } from '../chart/ChartAxes';
import { describeLine, type FormatSeriesValue } from '../chart/describeHistory';
import { listVerdicts } from '../chart/judgedLine';
import { hasBridges } from '../chart/linePath';
import { useTextWidth } from '../chart/useTextWidth';
import { LineSample, VerdictKey } from '../chart/VerdictKey';
import { CompareLines, SWATCH_SPACE } from './CompareLines';
import { CompareReadout } from './CompareReadout';
import {
  buildCompareChart,
  findLineAt,
  findYearIndex,
  type ComparedLines,
} from './compareScale';
import type { Emphasise, OpenLine } from './emphasis';
import { labelEnds } from './endLabels';
import { useElementSize } from './useElementSize';
import { describeYearFigures, listYearFigures } from './yearFigures';
import './compare.css';

export interface LinesFrameProps {
  className: string;
  title: string;
  compared: ComparedLines;
  chosenYear: Period | null;
  isYearMarked: boolean;
  mainId: string | null;
  maxLabelShare: number;
  minNamedWidth?: number;
  emphasised: string | null;
  format: FormatSeriesValue;
  formatAxis: FormatSeriesValue;
  onEmphasise: Emphasise;
  onOpen: OpenLine;
}

const MIN_WIDTH = 160;
const MIN_HEIGHT = 60;
const OPEN_REACH = 14;

export function LinesFrame(props: LinesFrameProps) {
  const { className, title, compared, chosenYear, isYearMarked, mainId, maxLabelShare } = props;
  const { minNamedWidth = 0 } = props;
  const { emphasised, format, formatAxis, onEmphasise, onOpen } = props;
  const messages = useMessages();
  const measure = useTextWidth();
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const { ref, size } = useElementSize();
  const { histories, axis } = compared;
  const swatchSpace = histories.some(({ color }) => color !== null) ? SWATCH_SPACE : 0;
  const areEndsNamed = size.width >= minNamedWidth;
  const labels = labelEnds(
    messages,
    histories,
    format,
    measure,
    size.width * maxLabelShare - swatchSpace,
  );
  const chart = buildCompareChart(compared, chosenYear, {
    size,
    gutter: getGutter(measure, axis.ticks, formatAxis),
    labelWidth: areEndsNamed ? labels.width + swatchSpace : null,
  });
  const { lines, area, periods, chosenIndex } = chart;
  const isQuarterly = isQuarter(periods[0]);
  const lastIndex = periods.length - 1;
  const restIndex = chosenIndex ?? lastIndex;
  const activeIndex = hoveredIndex === null ? null : Math.min(hoveredIndex, lastIndex);
  const shownIndex = activeIndex ?? restIndex;
  const figures = listYearFigures(messages, histories, shownIndex, format);
  const shownEmphasis = lines.some(({ iso3 }) => iso3 === emphasised) ? emphasised : null;
  const summary = histories.map(({ name, history }) =>
    describeLine(messages, name, history, format),
  );

  const readPointer = ({ currentTarget, clientX, clientY }: PointerEvent<HTMLDivElement>) => {
    const box = currentTarget.getBoundingClientRect();
    const [x, y] = [clientX - box.left, clientY - box.top];
    setHoveredIndex(findYearIndex(x, area, periods.length));
    onEmphasise(findLineAt(chart, x, y)?.iso3 ?? null);
  };

  const openLine = ({ currentTarget, clientX, clientY, shiftKey }: MouseEvent<HTMLDivElement>) => {
    const box = currentTarget.getBoundingClientRect();
    const line = findLineAt(chart, clientX - box.left, clientY - box.top, OPEN_REACH);
    if (line) onOpen(line.iso3, shiftKey);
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
      Enter: () => shownEmphasis !== null && onOpen(shownEmphasis, event.shiftKey),
    };
    const action = actions[event.key];
    if (!action) return;
    event.preventDefault();
    action();
  };

  return (
    <>
      <div ref={ref} className={className}>
        {size.width > MIN_WIDTH && size.height > MIN_HEIGHT && (
          <>
            <CompareLines
              chart={chart}
              labels={areEndsNamed ? labels.texts : null}
              summary={[`${title}.`, ...summary].join(' ')}
              mainId={mainId}
              isYearMarked={isYearMarked}
              activeIndex={activeIndex}
              emphasised={shownEmphasis}
              formatAxis={formatAxis}
            />
            <div
              className="chart-reader"
              role="slider"
              tabIndex={0}
              aria-label={
                isQuarterly ? messages.quarterShownFor(title) : messages.yearShownFor(title)
              }
              aria-valuemin={0}
              aria-valuemax={lastIndex}
              aria-valuenow={shownIndex}
              aria-valuetext={`${getPeriodLabel(messages, periods[shownIndex])}: ${describeYearFigures(messages, figures)}`}
              onFocus={() => setHoveredIndex((index) => index ?? restIndex)}
              onBlur={leave}
              onPointerMove={readPointer}
              onPointerDown={readPointer}
              onPointerLeave={leave}
              onClick={openLine}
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
      {!areEndsNamed &&
        histories.map(
          ({ iso3, color, name }) =>
            color === null && (
              <p key={iso3} className="chart-key">
                <span>
                  <LineSample isMain={false} verdict={null} />
                  {name}
                </span>
              </p>
            ),
        )}
      <VerdictKey verdicts={listVerdicts(lines.map(({ judged }) => judged))} />
      {lines.some(({ points }) => hasBridges(points)) && (
        <BridgeKey text={isQuarterly ? messages.bridgedQuarters : messages.bridgedYears} />
      )}
    </>
  );
}
