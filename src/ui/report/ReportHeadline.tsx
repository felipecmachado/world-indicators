import { useMessages } from '../../i18n';
import {
  countFirstStatus,
  formatPlaceChange,
  formatPlaceFigure,
  hasLevelMap,
  hasMarkedEstimates,
  isEstimate,
  isOutput,
  isStatusIndicatorId,
  markEstimate,
  WORLD_PLACE,
} from '../../indicators';
import { PlaceMove } from '../place/PlaceHeadline';
import type { ReportPartProps } from './ReportCells';

const PERCENT_START = /^% /;

export function ReportHeadline({ report }: ReportPartProps) {
  const messages = useMessages();
  const { indicator, placeId, method, figure, change, windowYears } = report;
  const isStatus = isStatusIndicatorId(indicator.id);
  const estimatedCaption = (caption: string) =>
    method === 'source'
      ? messages.estimatedCaption(caption, hasMarkedEstimates(indicator))
      : messages.places.estimatedCaption(caption);
  const unit = messages.indicators[indicator.id].unit.replace(PERCENT_START, '');
  const changeUnit = change && messages.getChangeUnit(indicator.change.valueStyle, change.value);
  const level = figure && formatPlaceFigure(messages, indicator, figure.value).value;
  const caption = figure && (isOutput(indicator) ? figure.period : `${unit}, ${figure.period}`);
  const hasLevel = hasLevelMap(indicator);
  const moved =
    change &&
    markEstimate(
      messages,
      `${formatPlaceChange(messages, indicator, change)} ${changeUnit}`.trim(),
      isEstimate(change),
    );
  return (
    <div className="indicator-headline">
      {isStatusIndicatorId(indicator.id) && figure && (
        <>
          <p className="sheet-value">{countFirstStatus(report)}</p>
          <p className="sheet-caption">
            {`${messages.statuses.countLegal[indicator.id](countFirstStatus(report))}, ${figure.period}`}
          </p>
          <p className="sheet-caption">
            <strong>{level}</strong>{' '}
            {placeId === WORLD_PLACE
              ? messages.statuses.ofWorldPeople
              : `${messages.statuses.ofPeople[indicator.id]} ${messages.inPeriod(figure.period)}`}
          </p>
        </>
      )}
      {!hasLevel && change && (
        <>
          <p className="sheet-value">{moved}</p>
          <p className="sheet-caption">{messages.sincePeriod(change.basePeriod)}</p>
        </>
      )}
      {hasLevel && !isStatus && figure && caption && <p className="sheet-value">{level}</p>}
      {hasLevel && !isStatus && figure && caption && (
        <p className="sheet-caption">{figure.isEstimate ? estimatedCaption(caption) : caption}</p>
      )}
      {hasLevel && change && (
        <p className="sheet-caption">
          <strong>{moved}</strong> {messages.sincePeriod(change.basePeriod)}
        </p>
      )}
      {(windowYears !== null || figure === null) && <PlaceMove report={report} />}
    </div>
  );
}
