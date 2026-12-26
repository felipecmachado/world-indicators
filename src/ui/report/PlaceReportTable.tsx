import { memo, type MouseEvent } from 'react';
import { useMessages } from '../../i18n';
import {
  describeGap,
  describeMemberCounts,
  formatPlaceChange,
  formatPlaceFigure,
  getPlaceName,
  getYear,
  isComputedWorld,
  isEstimate,
  markEstimate,
  type ChangeWindow,
  type Indicator,
  type PlaceId,
  type PlaceReport,
  type ReportTheme,
} from '../../indicators';
import { ArrowIcon } from '../icons';
import { HistoryLine } from '../ledger/HistoryLine';
import { buildSparkline } from '../ledger/sparkline';
import { PendingFigure } from '../pending/PendingFigure';
import { VerdictWord } from '../place/VerdictMark';
import { moveGridFocus } from './gridFocus';
import { IndicatorName } from './IndicatorName';
import type { ReportRows } from './reportRows';

export interface PlaceReportTableProps {
  themes: readonly ReportTheme[];
  rows: ReportRows;
  place: PlaceId;
  windowYears: ChangeWindow;
  onOpen: (indicator: Indicator) => void;
}

interface ReportPartProps {
  report: PlaceReport;
}

interface IndicatorRowProps {
  indicator: Indicator;
  report: PlaceReport | null;
  themeSize: number | null;
  isTabStop: boolean;
}

const FIRST_YEAR = '2000';
const COLUMN_COUNT = 8;

function FigureCells({ report }: ReportPartProps) {
  const messages = useMessages();
  const { indicator, figure, change, verdict } = report;
  if (figure === null) {
    return (
      <td className="report-gap" colSpan={3}>
        {describeGap(messages, report)}
      </td>
    );
  }
  const { value, unit } = formatPlaceFigure(messages, indicator, figure.value);
  return (
    <>
      <td className="report-figure">
        {markEstimate(messages, `${value} ${unit}`.trim(), figure.isEstimate)}{' '}
        <small>{figure.period}</small>
      </td>
      {change === null || verdict === null ? (
        <td className="report-gap" colSpan={2}>
          {describeGap(messages, report)}
        </td>
      ) : (
        <>
          <td className="report-change">
            {formatPlaceChange(messages, indicator, change)}{' '}
            <small>
              {markEstimate(
                messages,
                messages.getChangeUnit(indicator.change.valueStyle, change.value),
                isEstimate(change),
              ).trim()}
            </small>
          </td>
          <td className="report-verdict">
            <VerdictWord verdict={verdict} />
          </td>
        </>
      )}
    </>
  );
}

function PlaceHistory({ report: { history } }: ReportPartProps) {
  const last = history.findLast(({ value }) => value !== null);
  return last ? (
    <HistoryLine sparkline={buildSparkline(history)} year={getYear(last.period)} />
  ) : null;
}

function MemberCell({ report }: ReportPartProps) {
  const messages = useMessages();
  const { indicator, members } = report;
  const { improving, steady, worsening, rising, falling, estimates, belowFloor } = members;
  const isJudged = indicator.change.goodDirection !== null;
  const counts = isJudged ? [improving, steady, worsening] : [rising, steady, falling];
  const parts = isJudged ? ['improving', 'steady', 'worsening'] : ['rising', 'steady', 'falling'];
  const texts = describeMemberCounts(messages, indicator, members);
  const description = texts.map(({ text }) => text).join(', ');
  if (counts.every((count) => count === 0)) {
    return belowFloor === 0 ? (
      <span aria-label={messages.noFigure}>–</span>
    ) : (
      <span className="report-members-content" title={description}>
        {texts.find(({ part }) => part === 'belowFloor')?.text}
      </span>
    );
  }
  return (
    <div className="report-members-content" title={description}>
      <div className="members-bar" aria-hidden="true">
        {parts.map(
          (part, index) =>
            counts[index] > 0 && (
              <span key={part} data-part={part} style={{ flexGrow: counts[index] }} />
            ),
        )}
      </div>
      <span aria-hidden="true">
        {counts.join(' · ')}
        {estimates > 0 && ` (${messages.markEstimate(`${estimates}`)})`}
      </span>
      <span className="visually-hidden">{description}</span>
    </div>
  );
}

const IndicatorRow = memo(function IndicatorRow(props: IndicatorRowProps) {
  const { indicator, report, themeSize, isTabStop } = props;
  const messages = useMessages();
  return (
    <tr data-indicator={indicator.id}>
      {themeSize !== null && (
        <th scope="rowgroup" className="report-theme" rowSpan={themeSize}>
          {messages.categories[indicator.category]}
        </th>
      )}
      <th scope="row" className="report-name">
        <button
          type="button"
          tabIndex={isTabStop ? 0 : -1}
          title={messages.report.openOnMap(messages.indicators[indicator.id].name)}
        >
          <IndicatorName
            indicator={indicator}
            isComputedWorld={report !== null && isComputedWorld(report)}
          />
        </button>
      </th>
      {report ? (
        <FigureCells report={report} />
      ) : (
        <>
          <td className="report-figure">
            <PendingFigure />
          </td>
          <td className="report-change" />
          <td className="report-verdict" />
        </>
      )}
      <td className="report-history ledger-history">{report && <PlaceHistory report={report} />}</td>
      <td className="report-members">{report && <MemberCell report={report} />}</td>
      <td className="report-map" aria-hidden="true">
        <span>
          {messages.report.map}
          <ArrowIcon />
        </span>
      </td>
    </tr>
  );
});

export function PlaceReportTable(props: PlaceReportTableProps) {
  const { themes, rows, place, windowYears, onOpen } = props;
  const messages = useMessages();
  const words = messages.report;
  const name = getPlaceName(messages, place);
  const first = themes.at(0)?.indicators.at(0)?.id;

  const openRow = (event: MouseEvent<HTMLTableElement>) => {
    const id =
      event.target instanceof Element &&
      event.target.closest<HTMLElement>('tr[data-indicator]')?.dataset.indicator;
    const indicator = themes.flatMap((theme) => theme.indicators).find((item) => item.id === id);
    if (indicator) onOpen(indicator);
  };

  return (
    <table
      className="report-table place-report"
      aria-label={words.openPlace(place)}
      onClick={openRow}
      onKeyDown={moveGridFocus}
    >
      <thead>
        <tr>
          <th scope="col" className="report-theme">
            {words.theme}
          </th>
          <th scope="col" className="report-name">
            {words.indicator}
          </th>
          <th scope="col" className="report-figure">
            {words.figureNow(name)}
          </th>
          <th scope="col" className="report-change">
            {words.changeOver(windowYears)}
          </th>
          <th scope="col" className="report-verdict">
            {messages.places.verdict}
          </th>
          <th scope="col" className="report-history">
            {messages.sinceYear(FIRST_YEAR)}
          </th>
          <th scope="col" className="report-members">
            {words.countries}
          </th>
          <td className="report-map" />
        </tr>
      </thead>
      {themes.map(({ category, indicators }) => (
        <tbody key={category}>
          <tr className="report-theme-row">
            <th scope="rowgroup" colSpan={COLUMN_COUNT}>
              {messages.categories[category]}
            </th>
          </tr>
          {indicators.map((indicator, index) => (
            <IndicatorRow
              key={indicator.id}
              indicator={indicator}
              report={rows.get(indicator.id)?.at(0) ?? null}
              themeSize={index === 0 ? indicators.length : null}
              isTabStop={indicator.id === first}
            />
          ))}
        </tbody>
      ))}
    </table>
  );
}
