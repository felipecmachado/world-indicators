import { useMessages } from '../../i18n';
import {
  describeGap,
  describePlaceMove,
  formatPlaceChange,
  formatPlaceFigure,
  hasLevelMap,
  hasMarkedEstimates,
  hasStatuses,
  isEstimate,
  isStatusIndicatorId,
  markEstimate,
  type PlaceReport,
} from '../../indicators';
import '../country/country.css';
import { PendingFigure } from '../pending/PendingFigure';
import { VerdictMark } from './VerdictMark';
import './place.css';

export interface PlaceHeadlineProps {
  report: PlaceReport;
}

export interface PlaceStatusProps {
  hasFailed: boolean;
  onRetry: () => void;
}

export function PlaceHeadline({ report }: PlaceHeadlineProps) {
  const messages = useMessages();
  const { indicator, method, figure, change } = report;
  const text = figure && formatPlaceFigure(messages, indicator, figure.value);
  const unit = isStatusIndicatorId(indicator.id)
    ? messages.statuses.ofPeople[indicator.id]
    : text?.unit;
  const caption = figure && text && `${unit} ${messages.inPeriod(figure.period)}`.trim();
  const estimatedCaption = (caption: string) =>
    method === 'source'
      ? messages.estimatedCaption(caption, hasMarkedEstimates(indicator))
      : messages.places.estimatedCaption(caption);
  const hasLevel = hasLevelMap(indicator);
  const moved =
    change &&
    markEstimate(messages, formatPlaceChange(messages, indicator, change), isEstimate(change));
  return (
    <div>
      {!hasLevel && change && (
        <p className="sheet-headline">
          <span className="sheet-value">{moved}</span>
          <span className="sheet-caption">{messages.sincePeriod(change.basePeriod)}</span>
        </p>
      )}
      {hasLevel && figure && text && caption && (
        <p className="sheet-headline" data-statuses={hasStatuses(indicator)}>
          <span className="sheet-value">{text.value}</span>
          <span className="sheet-caption">
            {figure.isEstimate ? estimatedCaption(caption) : caption}
          </span>
          {change && (
            <span className="place-headline-change">
              <strong>{moved}</strong> {messages.sincePeriod(change.basePeriod)}
            </span>
          )}
        </p>
      )}
      <PlaceMove report={report} />
    </div>
  );
}

export function PlaceMove({ report }: PlaceHeadlineProps) {
  const messages = useMessages();
  const { verdict } = report;
  return (
    <div className="place-sentence">
      {verdict && <VerdictMark verdict={verdict} />}
      <p>
        {verdict && <strong>{messages.places.verdicts[verdict]}:</strong>}{' '}
        {describePlaceMove(messages, report) ?? describeGap(messages, report)}
      </p>
    </div>
  );
}

export function PlaceStatus({ hasFailed, onRetry }: PlaceStatusProps) {
  const messages = useMessages();
  if (!hasFailed) {
    return (
      <p className="sheet-headline" role="status">
        <span className="sheet-value">
          <PendingFigure />
        </span>
      </p>
    );
  }
  return (
    <div role="alert">
      <p className="sheet-no-data">{messages.dataFailed}</p>
      <button type="button" className="place-action" onClick={onRetry}>
        {messages.tryAgain}
      </button>
    </div>
  );
}
