import type { Messages } from '../i18n/messages';
import type { CoveragePhrase, Direction, PlaceBefore, PlacePace } from '../i18n/phrases';
import {
  formatChange,
  formatChangeSize,
  formatLevel,
  formatMeasurement,
  formatSource,
  formatWholeShare,
  formatWithUnit,
} from './format';
import { createChangeLens, getOutputKind, isGrowth, isOutput, isSparse } from './lens';
import type { Measurement } from './measurements';
import { MIN_POPULATION_SHARE, type PlaceCoverage } from './placeFigures';
import type { MemberCounts } from './placeMembers';
import type { PlaceReport, VerdictGap } from './placeReport';
import { isPowerId, isRegionId, WORLD_PLACE, type PlaceId } from './places';
import type { ChangeWindow, Indicator } from './types';
import { countChangeYears, getPace, isInMiddleBand, type DatedChange } from './verdict';

export interface FigureText {
  value: string;
  unit: string;
}

const SLOWER_RATIO = 0.9;
const FASTER_RATIO = 1.1;

export function getPlaceName({ places }: Messages, placeId: PlaceId): string {
  return places.names[placeId];
}

export function formatPlaceFigure(
  messages: Messages,
  indicator: Indicator,
  value: number,
): FigureText {
  const { units } = messages;
  if (indicator.valueStyle !== 'years') {
    const text = formatLevel(messages, indicator, value);
    const unit = isGrowth(indicator) ? '' : messages.getValueUnit(indicator.valueStyle, value);
    return { value: text, unit };
  }
  const full = formatWithUnit(messages, indicator, value);
  const hasUnit = full.endsWith(units.years);
  return hasUnit
    ? { value: full.slice(0, -units.years.length), unit: units.years.trim() }
    : { value: full, unit: '' };
}

export function formatPlaceChange(
  messages: Messages,
  indicator: Indicator,
  { value, output }: Pick<Measurement, 'value' | 'output'>,
): string {
  if (output && output.state !== 'producing') {
    return messages.outputStates[getOutputKind(indicator)][output.state];
  }
  return formatChange(messages, value, indicator.change.valueStyle);
}

export function formatMemberChange(
  messages: Messages,
  indicator: Indicator,
  windowYears: ChangeWindow,
  change: Measurement,
): string {
  return formatMeasurement(messages, createChangeLens(indicator, windowYears), change);
}

export function describePlaceSpan(
  messages: Messages,
  { indicator, windowYears, change, members }: PlaceReport,
): string {
  if (isSparse(indicator) && windowYears !== null) return messages.places.overYears(windowYears);
  const base = change?.basePeriod ?? getBaseYear(members.year, windowYears);
  return base === null ? '' : messages.sincePeriod(base);
}

function getBaseYear(year: string | null, windowYears: ChangeWindow | null): string | null {
  return year === null || windowYears === null ? null : `${Number(year) - windowYears}`;
}

function getDirection(value: number): Direction {
  return value < 0 ? 'fall' : 'rise';
}

function comparePace(now: DatedChange, before: DatedChange): PlacePace {
  const ratio = getPace(now) / getPace(before);
  if (ratio < SLOWER_RATIO) return 'slower';
  return ratio > FASTER_RATIO ? 'faster' : 'similar';
}

function describeBefore(messages: Messages, report: PlaceReport, now: DatedChange): PlaceBefore | null {
  const { indicator, windowYears, before, verdict } = report;
  const { valueStyle, thresholds } = indicator.change;
  const bands = windowYears === null ? undefined : thresholds[windowYears];
  if (before === null || !bands || (before.output && before.output.state !== 'producing')) {
    return null;
  }
  const direction = getDirection(before.value);
  const size = formatChangeSize(messages, before.value, valueStyle);
  const phrase = { direction, size: size ?? '', years: countChangeYears(before) };
  if (size === null || isInMiddleBand(before.value, bands)) return { ...phrase, kind: 'steady' };
  if (verdict === 'steady' || direction !== getDirection(now.value)) {
    return { ...phrase, kind: 'turned' };
  }
  return { ...phrase, kind: comparePace(now, before) };
}

export function describePlaceMove(messages: Messages, report: PlaceReport): string | null {
  const { indicator, change, verdict } = report;
  if (change === null || verdict === null) return null;
  const { value, output } = change;
  const turn = output && output.state !== 'producing' && output.state !== 'none' ? output.state : null;
  return messages.describePlaceMove({
    indicatorId: indicator.id,
    direction: getDirection(value),
    isSteady: verdict === 'steady',
    size: formatChangeSize(messages, value, indicator.change.valueStyle),
    turn,
    years: countChangeYears(change),
    before: describeBefore(messages, report, change),
  });
}

export function describeGap(messages: Messages, report: PlaceReport): string | null {
  const { places } = messages;
  const { gap, method, figure, outdated, coverage } = report;
  const needed = formatWholeShare(messages, MIN_POPULATION_SHARE);
  const texts: Record<VerdictGap, () => string> = {
    'not-averaged': () => places.notAveraged,
    'no-recent-figure': () => places.noRecentFigure(outdated?.period ?? ''),
    'window-not-offered': () => places.windowNotOffered,
    'no-output': () => places.noOutput,
    'not-enough-data': () => {
      if (method === 'source') return messages.noChangeData;
      return figure === null
        ? places.notEnoughData(formatWholeShare(messages, coverage.share), needed)
        : places.notEnoughForChange(needed);
    },
  };
  return gap === null ? null : texts[gap]();
}

export function describeMemberCounts(
  { places: { counts } }: Messages,
  { goodDirection }: Indicator['change'],
  members: MemberCounts,
): string[] {
  const { improving, slowing, steady, worsening, rising, falling, noOutput, missing } = members;
  const verdicts =
    goodDirection === null
      ? [counts.rising(rising), counts.steady(steady), counts.falling(falling)]
      : [counts.improving(improving, slowing), counts.steady(steady), counts.worsening(worsening)];
  return [
    ...verdicts,
    ...(noOutput > 0 ? [counts.noOutput(noOutput)] : []),
    ...(missing > 0 ? [counts.missing(missing)] : []),
  ];
}

function toPhrase(
  messages: Messages,
  placeId: PlaceId,
  { count, of, share }: PlaceCoverage,
): CoveragePhrase {
  return {
    count,
    of,
    share: formatWholeShare(messages, share),
    hasMembers: !isPowerId(placeId),
  };
}

function describeMethod(messages: Messages, report: PlaceReport): string | null {
  const { places } = messages;
  const { placeId, method, figure, coverage } = report;
  if (method === 'not-averaged' || figure === null) return null;
  if (method === 'source') return places.worldFromSource;
  const phrase = toPhrase(messages, placeId, coverage);
  return placeId === WORLD_PLACE && !isOutput(report.indicator)
    ? places.worldComputed(phrase)
    : places[method](phrase);
}

export function describePlaceBasis(messages: Messages, report: PlaceReport): string {
  const { places } = messages;
  const { indicator, series, placeId, method } = report;
  const { timing } = indicator;
  const isComputed = method !== 'source' && method !== 'not-averaged';
  const isPower = isPowerId(placeId);
  const isBloc = placeId !== WORLD_PLACE && !isPower && !isRegionId(placeId);
  return [
    describeMethod(messages, report),
    isComputed && timing.type === 'sparse' && places.latestWithin(timing.spanYears),
    isComputed && isBloc && places.todaysMembers,
    isComputed && isPower && places.sameCountries,
    isPower && places.powerOrigins[placeId],
    messages.describeSource(`${formatSource(messages, series)}.`),
  ]
    .filter(Boolean)
    .join(' ');
}
