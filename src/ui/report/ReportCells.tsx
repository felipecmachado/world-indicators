import { useMessages } from '../../i18n';
import {
  countStatuses,
  describeGap,
  describeMemberCounts,
  formatPlaceChange,
  formatPlaceFigure,
  hasStatuses,
  isEstimate,
  markEstimate,
  type PlaceReport,
} from '../../indicators';
import { VerdictWord } from '../place/VerdictMark';
import { describeStatusCounts, StatusBar } from '../status/StatusCounts';

export interface ReportPartProps {
  report: PlaceReport;
}

export interface FigureCellsProps extends ReportPartProps {
  hasYear: boolean;
}

export interface MemberCellProps extends ReportPartProps {
  hasEstimates: boolean;
}

export function FigureCells({ report, hasYear }: FigureCellsProps) {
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
        {markEstimate(messages, `${value} ${unit}`.trim(), figure.isEstimate)}
        {hasYear && <small> {figure.period}</small>}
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

function StatusCell({ report }: ReportPartProps) {
  const messages = useMessages();
  const { indicator, rows, members } = report;
  const counts = countStatuses(indicator, rows.map(({ level }) => level?.value ?? null));
  const description = describeStatusCounts(messages, counts);
  return (
    <div className="report-members-content" title={description}>
      <StatusBar counts={counts} missing={members.missing} />
      <span aria-hidden="true">{counts.map(({ count }) => count).join(' · ')}</span>
      <span className="visually-hidden">{description}</span>
    </div>
  );
}

export function MemberCell({ report, hasEstimates }: MemberCellProps) {
  const messages = useMessages();
  const { indicator, members } = report;
  if (hasStatuses(indicator)) return <StatusCell report={report} />;
  const { improving, steady, worsening, rising, falling, estimates, belowFloor } = members;
  const isJudged = indicator.change.goodDirection !== null;
  const counts = isJudged ? [improving, steady, worsening] : [rising, steady, falling];
  const parts = isJudged ? ['improving', 'steady', 'worsening'] : ['rising', 'steady', 'falling'];
  const texts = describeMemberCounts(messages, indicator, members).filter(
    ({ part }) => hasEstimates || part !== 'estimates',
  );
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
        {hasEstimates && estimates > 0 && ` (${messages.markEstimate(`${estimates}`)})`}
      </span>
      <span className="visually-hidden">{description}</span>
    </div>
  );
}
