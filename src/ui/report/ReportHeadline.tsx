import { useMessages } from '../../i18n';
import {
  countFirstStatus,
  formatPlaceChange,
  formatPlaceFigure,
  hasMarkedEstimates,
  isEstimate,
  isOutput,
  isStatusIndicatorId,
  markEstimate,
} from '../../indicators';
import { PlaceMove } from '../place/PlaceHeadline';
import type { ReportPartProps } from './ReportCells';

const PERCENT_START = /^% /;

export function ReportHeadline({ report }: ReportPartProps) {
  const messages = useMessages();
  const { indicator, method, figure, change } = report;
  const isStatus = isStatusIndicatorId(indicator.id);
  const estimatedCaption = (caption: string) =>
    method === 'source'
      ? messages.estimatedCaption(caption, hasMarkedEstimates(indicator))
      : messages.places.estimatedCaption(caption);
  const unit = messages.indicators[indicator.id].unit.replace(PERCENT_START, '');
  const changeUnit = change && messages.getChangeUnit(indicator.change.valueStyle, change.value);
  const level = figure && formatPlaceFigure(messages, indicator, figure.value).value;
  const caption = figure && (isOutput(indicator) ? figure.period : `${unit}, ${figure.period}`);
  return (
    <div className="indicator-headline">
      {isStatusIndicatorId(indicator.id) && figure && (
        <>
          <p className="sheet-value">{countFirstStatus(report)}</p>
          <p className="sheet-caption">
            {`${messages.statuses.countLegal[indicator.id](countFirstStatus(report))}, ${figure.period}`}
          </p>
          <p className="sheet-caption">
            <strong>{level}</strong> {messages.statuses.ofWorldPeople}
          </p>
        </>
      )}
      {!isStatus && figure && caption && <p className="sheet-value">{level}</p>}
      {!isStatus && figure && caption && (
        <p className="sheet-caption">{figure.isEstimate ? estimatedCaption(caption) : caption}</p>
      )}
      {change && (
        <p className="sheet-caption">
          <strong>
            {markEstimate(
              messages,
              `${formatPlaceChange(messages, indicator, change)} ${changeUnit}`.trim(),
              isEstimate(change),
            )}
          </strong>{' '}
          {messages.sincePeriod(change.basePeriod)}
        </p>
      )}
      <PlaceMove report={report} />
    </div>
  );
}
