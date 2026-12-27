import { useMessages } from '../../i18n';
import {
  formatPlaceChange,
  formatPlaceFigure,
  isEstimate,
  isOutput,
  markEstimate,
} from '../../indicators';
import { PlaceMove } from '../place/PlaceHeadline';
import type { ReportPartProps } from './ReportCells';

const PERCENT_START = /^% /;

export function ReportHeadline({ report }: ReportPartProps) {
  const messages = useMessages();
  const { indicator, method, figure, change } = report;
  const { estimatedCaption } = method === 'source' ? messages : messages.places;
  const unit = messages.indicators[indicator.id].unit.replace(PERCENT_START, '');
  const changeUnit = change && messages.getChangeUnit(indicator.change.valueStyle, change.value);
  const caption = figure && (isOutput(indicator) ? figure.period : `${unit}, ${figure.period}`);
  return (
    <div className="indicator-headline">
      {figure && caption && (
        <p className="sheet-value">{formatPlaceFigure(messages, indicator, figure.value).value}</p>
      )}
      {figure && caption && (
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
