import type { Messages } from '../i18n/messages';
import { isStatusIndicatorId } from './lens';
import type { Period } from './periods';
import { findStatusSpan, type StatusSpan } from './statuses';
import type { Indicator, Series } from './types';

export function describeSince({ statuses }: Messages, { from, startsEarlier }: StatusSpan): string {
  return startsEarlier ? statuses.sinceOrEarlier(from) : statuses.since(from);
}

export function describeSinceYear({ statuses }: Messages, span: StatusSpan): string {
  return span.startsEarlier ? statuses.orEarlier(span.from) : span.from;
}

export function describeStatus(
  messages: Messages,
  indicator: Indicator,
  series: Series,
  iso3: string,
  year: Period,
): string | null {
  const span = findStatusSpan(indicator, series, iso3, year);
  return span && `${messages.statuses.names[span.status]} ${describeSince(messages, span)}`;
}

export function getFigureTitle(messages: Messages, { id }: Indicator): string {
  return isStatusIndicatorId(id)
    ? messages.statuses.shareTitles[id]
    : messages.indicators[id].name;
}
