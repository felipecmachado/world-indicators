import { useMessages } from '../../i18n';
import type { ChangeWindow, JudgedVerdict, PlaceId, PlaceReport } from '../../indicators';
import { VerdictWord } from '../place/VerdictMark';
import { describeTally } from './reportTally';

export interface ReportSummaryProps {
  reports: readonly PlaceReport[];
  place: PlaceId;
  windowYears: ChangeWindow;
}

const BAR_ORDER: readonly JudgedVerdict[] = ['improving', 'slowing', 'steady', 'worsening'];

export function ReportSummary({ reports, place, windowYears }: ReportSummaryProps) {
  const messages = useMessages();
  const { judged, others, counts } = describeTally(messages, reports, place, windowYears);
  return (
    <div className="report-summary">
      <div className="report-tally">
        {judged && (
          <p className="report-headline">
            {judged.before}
            <strong>{judged.strong}</strong>
            {judged.after}
          </p>
        )}
        {others !== '' && <p className="report-others">{others}</p>}
      </div>
      {judged && (
        <div className="report-verdicts" aria-hidden="true">
          <div className="report-bar">
            {BAR_ORDER.map(
              (verdict) =>
                counts[verdict] > 0 && (
                  <span key={verdict} data-verdict={verdict} style={{ flexGrow: counts[verdict] }}>
                    {counts[verdict]}
                  </span>
                ),
            )}
          </div>
          <div className="report-bar-key">
            {BAR_ORDER.map((verdict) => (
              <VerdictWord key={verdict} verdict={verdict} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
