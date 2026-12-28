import { useMemo, useState } from 'react';
import { useMessages, type Messages } from '../../i18n';
import {
  buildPlaceLines,
  formatAxisValue,
  formatFigure,
  getAxisUnit,
  getJudgedSpan,
  getPlaceName,
  isPlaceId,
  LINE_SETS,
  WORLD_PLACE,
  type GroupId,
  type Indicator,
  type LineSet,
  type Period,
  type PlaceId,
  type PlaceReport,
} from '../../indicators';
import '../chart/chart.css';
import type { FormatSeriesValue } from '../chart/describeHistory';
import { collectLines, type ComparedHistory } from '../compare/compareScale';
import { LinesFrame } from '../compare/LinesFrame';

export interface PlaceLinesChartProps {
  indicator: Indicator;
  reports: readonly PlaceReport[];
  group: GroupId | null;
  lineSet: LineSet;
  chosenYear: Period | null;
  onChange: (lineSet: LineSet) => void;
  onOpen: (place: PlaceId) => void;
}

const MAX_LABEL_SHARE = 0.48;
const INDEX_CAPTION = '2000 = 100';

function formatIndex({ locale }: Messages, value: number): string {
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(value);
}

export function PlaceLinesChart(props: PlaceLinesChartProps) {
  const { indicator, reports, group, lineSet, chosenYear, onChange, onOpen } = props;
  const messages = useMessages();
  const { report: words, places: placeWords } = messages;
  const [emphasised, setEmphasised] = useState<string | null>(null);
  const { isIndexed, lines, notAveraged, missing, startless } = useMemo(
    () => buildPlaceLines(indicator, reports),
    [indicator, reports],
  );
  const compared = useMemo(() => {
    const judged = new Map(reports.map((report) => [report.placeId, getJudgedSpan(report)]));
    const histories = lines.map(({ placeId, history }): ComparedHistory => ({
      iso3: placeId,
      name: getPlaceName(messages, placeId),
      color: null,
      history,
      judged: judged.get(placeId) ?? null,
    }));
    return collectLines(histories, judged.get(WORLD_PLACE)?.span ?? null);
  }, [messages, reports, lines]);
  const listNames = (ids: readonly PlaceId[]) =>
    ids.map((placeId) => getPlaceName(messages, placeId)).join(', ');
  const unitText = isIndexed ? INDEX_CAPTION : messages.indicators[indicator.id].unit;
  const lineTitle = group
    ? messages.bar.worldAnd(getPlaceName(messages, group))
    : words.lineTitles[lineSet];
  const title = `${lineTitle}, ${unitText}`;
  const caption = [
    title,
    ...(notAveraged.length > 0 ? [`${listNames(notAveraged)}: ${words.notAveraged}`] : []),
    ...(missing.length > 0 ? [words.noDataForLines(listNames(missing))] : []),
    ...(startless.length > 0 ? [words.noStartForLines(listNames(startless))] : []),
  ].join('. ');
  const format: FormatSeriesValue = (value) =>
    isIndexed ? formatIndex(messages, value) : formatFigure(messages, indicator, value);
  const unit = getAxisUnit(messages, indicator.valueStyle, compared?.highest ?? 0);
  const formatAxis: FormatSeriesValue = (value) =>
    isIndexed
      ? formatIndex(messages, value)
      : formatAxisValue(messages, value, indicator.valueStyle, unit);
  const buttonWords: Record<LineSet, string> = {
    regions: placeWords.regions,
    blocs: placeWords.blocs,
    powers: placeWords.powers,
    none: getPlaceName(messages, WORLD_PLACE),
  };

  return (
    <div className="place-lines">
      <div className="place-lines-head">
        <p>{caption}</p>
        {group === null && (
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
        )}
      </div>
      {compared && (
        <LinesFrame
          className="place-lines-frame"
          title={title}
          compared={compared}
          chosenYear={chosenYear}
          isYearMarked={chosenYear !== null && compared.window === null}
          mainId={group ?? WORLD_PLACE}
          maxLabelShare={MAX_LABEL_SHARE}
          emphasised={emphasised}
          format={format}
          formatAxis={formatAxis}
          onEmphasise={setEmphasised}
          onOpen={(id) => isPlaceId(id) && onOpen(id)}
        />
      )}
    </div>
  );
}
