import { useMessages } from '../../i18n';
import {
  countStatuses,
  describeGap,
  describeMemberCounts,
  formatPlaceChange,
  formatPlaceFigure,
  hasChange,
  hasStatuses,
  isEstimate,
  listLevelBands,
  markEstimate,
  type PlaceReport,
} from '../../indicators';
import { describeLevelCounts } from '../place/LevelCounts';
import { VerdictWord } from '../place/VerdictMark';
import { describeStatusCounts, StatusBar, type StatusBarProps } from '../status/StatusCounts';

const MOVE_COLUMN_COUNT = 2;

export interface ReportPartProps {
  report: PlaceReport;
}

export interface FigureCellsProps extends ReportPartProps {
  hasYear: boolean;
  hasLevel?: boolean;
  hasMove?: boolean;
}

export interface MemberCellProps extends ReportPartProps {
  hasEstimates: boolean;
}

interface CountsCellProps extends StatusBarProps {
  description: string;
}

export function FigureCells(props: FigureCellsProps) {
  const { report, hasYear, hasLevel = true, hasMove = true } = props;
  const messages = useMessages();
  const { indicator, figure, change, verdict } = report;
  if (figure === null) {
    return (
      <td
        className="report-gap"
        colSpan={Number(hasLevel) + (hasMove ? MOVE_COLUMN_COUNT : 0)}
      >
        {describeGap(messages, report)}
      </td>
    );
  }
  const { value, unit } = formatPlaceFigure(messages, indicator, figure.value);
  const figureCell = hasLevel && (
    <td className="report-figure">
      {markEstimate(messages, `${value} ${unit}`.trim(), figure.isEstimate)}
      {hasYear && <small> {figure.period}</small>}
    </td>
  );
  if (!hasMove) return figureCell;
  return (
    <>
      {figureCell}
      {change === null || verdict === null ? (
        <td className="report-gap" colSpan={MOVE_COLUMN_COUNT}>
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

function CountsCell({ counts, missing, description }: CountsCellProps) {
  return (
    <div className="report-members-content" title={description}>
      <StatusBar counts={counts} missing={missing} />
      <span aria-hidden="true">{counts.map(({ count }) => count).join(' · ')}</span>
      <span className="visually-hidden">{description}</span>
    </div>
  );
}

function StatusCell({ report }: ReportPartProps) {
  const messages = useMessages();
  const { indicator, rows, members } = report;
  const counts = countStatuses(indicator, rows.map(({ level }) => level?.value ?? null));
  const description = describeStatusCounts(messages, counts);
  return <CountsCell counts={counts} missing={members.missing} description={description} />;
}

function LevelCell({ report }: ReportPartProps) {
  const messages = useMessages();
  const { indicator, members } = report;
  const bands = listLevelBands(report);
  const description = describeLevelCounts(messages, indicator, bands);
  return <CountsCell counts={bands} missing={members.missing} description={description} />;
}

export function MemberCell({ report, hasEstimates }: MemberCellProps) {
  const messages = useMessages();
  const { indicator, windowYears, members } = report;
  if (hasStatuses(indicator)) return <StatusCell report={report} />;
  if (windowYears === null || !hasChange(indicator)) return <LevelCell report={report} />;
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
