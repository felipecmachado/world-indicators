import { getHistoryCodes, INDICATORS } from './catalogue';
import {
  ESTIMATE_LABEL,
  type ChangeEnds,
  type CountryRank,
  type CountryView,
  type Headline,
} from './countryView';
import { formatMagnitude, formatOrdinal, formatRange } from './format';
import type { IndicatorView } from './indicatorView';
import type { Measurement } from './measurements';
import { isChange, isQuarterly } from './measures';
import { getPeriodLabel, type Period } from './periods';
import type { DirectionWording, DivergingScale, Indicator } from './types';

function capitalize(text: string): string {
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}`;
}

function describeRivals({ estimateCount }: IndicatorView, { total }: CountryRank): string {
  return estimateCount > 0 ? `${total} countries with survey figures` : `${total} countries`;
}

function describeRank(
  view: IndicatorView,
  position: number,
  superlative: string,
  rank: CountryRank,
): string {
  const joint = rank.tiedWith > 0 ? 'joint ' : '';
  const ordinal = position === 1 ? '' : `${formatOrdinal(position)} `;
  return `the ${joint}${ordinal}${superlative} among ${describeRivals(view, rank)}`;
}

function getDirection(scale: DivergingScale, value: number): DirectionWording {
  return value < 0 ? scale.fall : scale.rise;
}

function describeDirectionRank(
  view: IndicatorView,
  scale: DivergingScale,
  value: number,
  rank: CountryRank,
): string {
  const { superlative, lesser } = getDirection(scale, value);
  const position = value < 0 ? rank.fromLowest : rank.fromHighest;
  if (position > rank.total / 2) {
    return `${lesser} than in ${position - 1} of ${describeRivals(view, rank)}`;
  }
  return describeRank(view, position, superlative, rank);
}

function describeEnds({ measure, valueStyle }: Indicator, { from, to }: ChangeEnds): string {
  return isQuarterly(measure)
    ? `${from.text} in ${getPeriodLabel(from.period)} to ${to.text} in ${getPeriodLabel(to.period)}`
    : formatRange(from.value, to.value, valueStyle);
}

function describeSpan({ from, to }: ChangeEnds): string {
  return `${getPeriodLabel(from.period)} and ${getPeriodLabel(to.period)}`;
}

function isSteady({ from, to }: ChangeEnds): boolean {
  return from.text === to.text;
}

function describeChange(
  view: IndicatorView,
  scale: DivergingScale,
  headline: Headline,
  change: ChangeEnds,
  rank: CountryRank,
): string {
  const { to } = change;
  const { subject } = view.indicator;
  if (isSteady(change)) {
    return `${subject} held steady at ${to.text} between ${describeSpan(change)}.`;
  }
  const { verb } = getDirection(scale, headline.value);
  const ranking = describeDirectionRank(view, scale, headline.value, rank);
  return `${subject} ${verb} from ${describeEnds(view.indicator, change)}, ${ranking}.`;
}

function describeGrowth(
  view: IndicatorView,
  scale: DivergingScale,
  { value }: Headline,
  period: Period,
  rank: CountryRank,
): string {
  const { subject, valueStyle } = view.indicator;
  const amount = formatMagnitude(value, valueStyle);
  if (amount === formatMagnitude(0, valueStyle)) return `${subject} barely changed in ${period}.`;
  const { verb } = getDirection(scale, value);
  const ranking = describeDirectionRank(view, scale, value, rank);
  return `${subject} ${verb} ${amount} in ${period}, ${ranking}.`;
}

function describeLevel(
  view: IndicatorView,
  headline: Headline,
  period: Period,
  rank: CountryRank,
): string {
  const isNearTop = rank.fromHighest <= rank.fromLowest;
  const ranking = isNearTop
    ? describeRank(view, rank.fromHighest, 'highest', rank)
    : describeRank(view, rank.fromLowest, 'lowest', rank);
  return `${view.indicator.subject} was ${headline.text} in ${getPeriodLabel(period)}, ${ranking}.`;
}

function describeEstimatedValue(
  { indicator }: IndicatorView,
  headline: Headline,
  change: ChangeEnds | null,
  period: Period,
): string {
  const { subject, scale } = indicator;
  if (scale.type === 'sequential' || !change) {
    return `${subject} is estimated at ${headline.text} in ${period}.`;
  }
  const { to } = change;
  if (isSteady(change)) {
    return `${subject} is estimated to have held steady at ${to.text} between ${describeSpan(change)}.`;
  }
  const { participle } = getDirection(scale, headline.value);
  return `${subject} is estimated to have ${participle} from ${describeEnds(indicator, change)}.`;
}

function describeEstimateReason({ estimatedPeriods }: Measurement): string {
  return estimatedPeriods.length > 1
    ? `${ESTIMATE_LABEL}: there is no national survey figure for these years.`
    : `${ESTIMATE_LABEL}: there is no national survey figure for ${estimatedPeriods[0]}.`;
}

export function describeCountry(view: IndicatorView, country: CountryView): string | null {
  const { headline, measurement, rank, change } = country;
  const { scale } = view.indicator;
  if (!headline || !measurement) return null;
  const { period } = measurement;
  if (!rank) {
    const value = describeEstimatedValue(view, headline, change, period);
    return `${value} ${describeEstimateReason(measurement)}`;
  }
  if (scale.type === 'sequential') return describeLevel(view, headline, period, rank);
  return change
    ? describeChange(view, scale, headline, change, rank)
    : describeGrowth(view, scale, headline, period, rank);
}

export function describeHeadline({ text, caption }: Headline): string {
  return `${text} ${caption}`;
}

export function markEstimate(text: string, isEstimate: boolean): string {
  return isEstimate ? `${text} est.` : text;
}

export function describeUnit({ measure, unit }: Indicator, period: string): string {
  if (isQuarterly(measure)) return `${capitalize(period)}, ${unit}`;
  return isChange(measure) ? `Change ${period}, ${unit}` : `${capitalize(unit)}, ${period}`;
}

export function getSeriesTitle(indicator: Indicator): string {
  const { annual } = getHistoryCodes(indicator);
  const source = INDICATORS.find(
    ({ seriesCode, measure }) => seriesCode === annual && measure.type === 'latest',
  );
  return source?.name ?? indicator.name;
}
