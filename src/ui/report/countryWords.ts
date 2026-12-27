import type { Messages } from '../../i18n';
import {
  formatFloor,
  formatMemberChange,
  formatPlaceFigure,
  isEstimate,
  markEstimate,
  type ChangeWindow,
  type Indicator,
  type Measurement,
  type MemberReport,
} from '../../indicators';
import { lowerFirst } from '../../i18n/lowerFirst';

export interface CountryPhrase {
  indicator: Indicator;
  windowYears: ChangeWindow;
  name: string;
  member: MemberReport;
}

export function describeCountrySquare(
  messages: Messages,
  { indicator, windowYears, name, member: { change, verdict } }: CountryPhrase,
): string {
  if (!change || !verdict) {
    return `${name}: ${lowerFirst(messages.belowFloor(formatFloor(messages, indicator)))}`;
  }
  const unit = messages.getChangeUnit(indicator.change.valueStyle, change.value);
  const text = `${formatMemberChange(messages, indicator, windowYears, change)} ${unit}`.trim();
  return messages.report.describeCountry(
    name,
    markEstimate(messages, text, isEstimate(change)),
    messages.places.verdicts[verdict],
  );
}

export function describeCountryLevel(
  messages: Messages,
  indicator: Indicator,
  name: string,
  level: Measurement,
): string {
  const { value, unit } = formatPlaceFigure(messages, indicator, level.value);
  const text = markEstimate(messages, `${value} ${unit}`.trim(), isEstimate(level));
  return `${name}: ${text}, ${level.period}`;
}
