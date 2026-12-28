import { useState } from 'react';
import { useMessages, type Messages } from '../../i18n';
import type { YearTally } from '../../indicators';
import '../chart/chart.css';
import { ChartAxes } from '../chart/ChartAxes';
import { findNearestIndex, type ChartArea } from '../chart/chartScale';
import { buildBridgePath, buildLinePath, findMarkedPoints } from '../chart/linePath';
import { YearReader } from '../chart/YearReader';
import { useElementSize } from '../compare/useElementSize';
import { ReportTip } from './ReportTip';
import {
  getShareY,
  listShareTicks,
  placeShares,
  toPercent,
} from './shareScale';

export interface ShareChartProps {
  title: string;
  years: readonly YearTally[] | null;
}

interface SharePlotProps {
  title: string;
  years: readonly YearTally[];
  area: ChartArea;
}

const GRID_PERCENTS = [0, 25, 50, 75, 100];
const AXIS_WIDTH = 36;
const FIGURE_WIDTH = 65;
const FIGURE_GAP = 10;
const TOP_SPACE = 8;
const AXIS_HEIGHT = 23;
const LABEL_RISE = 6;
const MIN_WIDTH = 160;

function describeTally(messages: Messages, { share, year, ...counts }: YearTally): string {
  if (share === null) return messages.report.tooFewToJudge(year ?? messages.report.now);
  return messages.report.describeYear({ ...counts, year, share: toPercent(share) });
}

function SharePlot({ title, years, area }: SharePlotProps) {
  const messages = useMessages();
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const words = messages.report;
  const { percent } = messages.units;
  const { right, top, bottom } = area;
  const points = placeShares(years, area);
  const lastIndex = points.length - 1;
  const now = points[lastIndex];
  const nowPercent = toPercent(now.tally.share ?? 0);
  const activeIndex = hoveredIndex === null ? null : Math.min(hoveredIndex, lastIndex);
  const active = activeIndex === null ? null : points[activeIndex];
  const shown = active ?? now;
  const line = buildLinePath(points);

  return (
    <>
      <svg
        className="line-plot"
        role="img"
        aria-label={words.describeShares({
          from: points[0].tally.year,
          first: toPercent(points[0].tally.share ?? 0),
          last: nowPercent,
        })}
      >
        <ChartAxes
          area={area}
          gridLines={GRID_PERCENTS.map((value) => ({ value, y: getShareY(value, area) }))}
          ticks={listShareTicks(points)}
          band={null}
          formatAxis={(value) => `${value}${percent}`}
        />
        <text
          className="share-now"
          x={right}
          y={bottom + AXIS_HEIGHT - LABEL_RISE}
          textAnchor="middle"
        >
          {words.now}
        </text>
        {active && <path className="chart-cursor" d={`M${active.x} ${top}V${bottom}`} />}
        <path className="share-bridge" d={buildBridgePath(points)} />
        <path className="share-edge" d={line} />
        <path className="share-line" d={line} />
        {findMarkedPoints(points).map(({ x, y }) => (
          <circle key={x} className="share-dot" cx={x} cy={y} r="3" />
        ))}
        {[now, shown].map(
          ({ x, y }, index) =>
            y !== null && <circle key={index} className="share-dot" cx={x} cy={y} r="5" />,
        )}
        {now.y !== null && (
          <text className="share-figure" x={right + FIGURE_GAP} y={now.y} dy="0.33em">
            {`${nowPercent}${percent}`}
          </text>
        )}
      </svg>
      <YearReader
        label={messages.yearShownFor(title)}
        text={describeTally(messages, shown.tally)}
        activeIndex={activeIndex}
        restIndex={lastIndex}
        lastIndex={lastIndex}
        findIndex={(x) => findNearestIndex(x, area, points.length)}
        onActivate={setHoveredIndex}
      />
      {active && <ReportTip text={describeTally(messages, active.tally)} x={active.x} />}
    </>
  );
}

export function ShareChart({ title, years }: ShareChartProps) {
  const { ref, size } = useElementSize();
  const area: ChartArea = {
    left: AXIS_WIDTH,
    right: size.width - FIGURE_WIDTH,
    top: TOP_SPACE,
    bottom: size.height - AXIS_HEIGHT,
  };
  return (
    <>
      <p>{title}</p>
      <div ref={ref} className="share-frame">
        {years !== null && years.length > 0 && size.width > MIN_WIDTH && (
          <SharePlot title={title} years={years} area={area} />
        )}
      </div>
    </>
  );
}
