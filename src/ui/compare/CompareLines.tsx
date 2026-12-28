import { ChartAxes } from '../chart/ChartAxes';
import { ChartLine } from '../chart/ChartLine';
import type { FormatSeriesValue } from '../chart/describeHistory';
import { isDrawn, type DrawnPoint } from '../chart/linePath';
import type { CompareChart, ComparedLine } from './compareScale';
import { LABEL_FONT_SIZE } from './endLabels';

export interface CompareLinesProps {
  chart: CompareChart;
  labels: readonly string[] | null;
  summary: string;
  mainId: string | null;
  isYearMarked: boolean;
  activeIndex: number | null;
  emphasised: string | null;
  formatAxis: FormatSeriesValue;
}

interface EndLabelProps {
  line: ComparedLine;
  chart: CompareChart;
  text: string;
  isBold: boolean;
  isFaded: boolean;
}

const SWATCH_SIZE = 10;
export const SWATCH_SPACE = 15;
const LEADER_GAP = 5;

function EndLabel({ line, chart, text, isBold, isFaded }: EndLabelProps) {
  const { color, end, labelY, isLabelMoved } = line;
  const { area, labelX, labelGap } = chart;
  return (
    <g className="chart-end" data-bold={isBold} data-faded={isFaded}>
      {isLabelMoved && (
        <path
          className="chart-leader"
          d={`M${area.right + LEADER_GAP + 1} ${end.y}L${labelX - LEADER_GAP} ${labelY}`}
        />
      )}
      {color !== null && (
        <rect
          x={labelX}
          y={labelY - SWATCH_SIZE / 2}
          width={SWATCH_SIZE}
          height={SWATCH_SIZE}
          fill={color}
        />
      )}
      <text
        x={color === null ? labelX : labelX + SWATCH_SPACE}
        y={labelY}
        dy="0.32em"
        style={{ fontSize: Math.min(LABEL_FONT_SIZE, labelGap) }}
      >
        {text}
      </text>
    </g>
  );
}

export function CompareLines(props: CompareLinesProps) {
  const { chart, labels, summary, mainId, isYearMarked } = props;
  const { activeIndex, emphasised, formatAxis } = props;
  const { lines, area, gridLines, ticks, band, chosenIndex } = chart;
  const markedIndex = activeIndex ?? (isYearMarked ? chosenIndex : null);
  const isFaded = (iso3: string) => emphasised !== null && emphasised !== iso3;
  const getRank = ({ iso3 }: ComparedLine) =>
    Number(iso3 === mainId) + 2 * Number(iso3 === emphasised);
  const listDots = ({ points, end }: ComparedLine): DrawnPoint[] => {
    const marked = markedIndex === null ? undefined : points.at(markedIndex);
    return marked && isDrawn(marked) ? [end, marked] : [end];
  };

  return (
    <svg className="line-plot" role="img" aria-label={summary}>
      <ChartAxes
        area={area}
        gridLines={gridLines}
        ticks={ticks}
        band={band}
        formatAxis={formatAxis}
      />
      {markedIndex !== null && (
        <path
          className="chart-cursor"
          d={`M${lines[0].points[markedIndex].x} ${area.top}V${area.bottom}`}
        />
      )}
      {lines
        .toSorted((a, b) => getRank(a) - getRank(b))
        .map((line) => (
          <ChartLine
            key={line.iso3}
            points={line.points}
            dots={listDots(line)}
            color={line.color ?? undefined}
            isMain={line.iso3 === mainId}
            isStrong={line.iso3 === mainId || line.iso3 === emphasised}
            isFaded={isFaded(line.iso3)}
            judged={line.judged}
            washBottom={line.iso3 === mainId && emphasised === null ? area.bottom : undefined}
          />
        ))}
      {labels !== null &&
        lines.map((line, index) => (
          <EndLabel
            key={line.iso3}
            line={line}
            chart={chart}
            text={labels[index]}
            isBold={line.iso3 === mainId || line.iso3 === emphasised}
            isFaded={line.iso3 !== mainId && isFaded(line.iso3)}
          />
        ))}
    </svg>
  );
}
