import type { Messages } from '../i18n/messages';
import { isStatusIndicatorId } from './lens';
import type { Period } from './periods';
import { findStatusSpan, type StatusSpan } from './statuses';
import type { Indicator, Series, StatusId } from './types';

const NO_PROGRAMME: StatusId = 'no-programme';

export function describeSince({ statuses }: Messages, span: StatusSpan): string {
  const { status, from, startsEarlier, isStartUnconfirmed } = span;
  if (status === NO_PROGRAMME) return '';
  if (isStartUnconfirmed) return statuses.startNotConfirmed;
  return startsEarlier ? statuses.sinceOrEarlier(from) : statuses.since(from);
}

export function describeSinceYear({ statuses }: Messages, span: StatusSpan): string {
  if (span.status === NO_PROGRAMME) return '';
  if (span.isStartUnconfirmed) return statuses.notConfirmed;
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
  return span && `${messages.statuses.names[span.status]} ${describeSince(messages, span)}`.trim();
}

export function getFigureTitle(messages: Messages, { id }: Indicator): string {
  return isStatusIndicatorId(id)
    ? messages.statuses.shareTitles[id]
    : messages.indicators[id].name;
}
