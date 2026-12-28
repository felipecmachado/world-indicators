import { lowerFirst } from '../i18n/lowerFirst';
import type { Messages } from '../i18n/messages';
import type { CountedNoun, CountriesLabel, CountriesPhrase, Direction } from '../i18n/phrases';
import { getHeadline, needsBothPeriods } from './countryView';
import {
  formatChangeSize,
  formatMeasurement,
  formatFloor,
  formatThreshold,
  formatWholeShare,
  formatWithUnit,
  getPeriodLabel,
  withUnit,
} from './format';
import type { IndicatorView } from './indicatorView';
import {
  createLevelLens,
  getOutputKind,
  hasStatuses,
  isBalanceId,
  isGrowth,
  isOutput,
  isQuarterly,
  isSparse,
  isStatusIndicatorId,
} from './lens';
import {
  dropEuroAreaRepeats,
  hidesChange,
  isEstimate,
  isRanked,
  measureLatest,
  producesNone,
  type Measurement,
} from './measurements';
import { MIN_POPULATION_SHARE } from './placeFigures';
import type { PlaceReport } from './placeReport';
import { isRegionId, WORLD_PLACE, type GroupId } from './places';
import { WORLD_CODE } from './series';
import { countChangeYears, judgeMeasurement, type Verdict } from './verdict';
import {
  capitalize,
  describeBandRange,
  describeHeadline,
  getBandMove,
  markEstimate,
} from './wording';

export type GetCountryName = (iso3: string) => string;

export interface HeadlineRequest {
  view: IndicatorView;
  group: GroupId | null;
  members: readonly string[];
  pressed: readonly number[];
  report: PlaceReport | null;
  getName: GetCountryName;
}

export type ColoursRequest = Pick<HeadlineRequest, 'view' | 'group' | 'members' | 'pressed'>;

export interface HeadlineText {
  lead: string;
  detail: string;
}

interface CountryRow {
  iso3: string;
  measurement: Measurement;
}

interface Scope extends HeadlineRequest {
  rows: readonly CountryRow[];
}

type NounScope = Pick<HeadlineRequest, 'view' | 'group' | 'members'>;

interface ShownFigure {
  value: string;
  period: string;
}

type Sentence = string | null;

const NAMES_SHOWN = 4;

function isWorld({ members }: Pick<HeadlineRequest, 'members'>): boolean {
  return members.length === 0;
}

function listRows({ view, members }: HeadlineRequest): CountryRow[] {
  const hasEveryone = isWorld({ members });
  const counted = new Set(
    hasEveryone ? dropEuroAreaRepeats(view.measurements.values()) : view.measurements.values(),
  );
  const inside = hasEveryone ? null : new Set(members);
  return [...view.measurements]
    .filter(([iso3, measurement]) => counted.has(measurement) && (inside?.has(iso3) ?? true))
    .map(([iso3, measurement]) => ({ iso3, measurement }));
}

function getNoun({ view: { lens }, group, members }: NounScope): CountedNoun {
  if (hasStatuses(lens.indicator)) {
    return isWorld({ members }) || (group !== null && isRegionId(group)) ? 'territories' : 'countries';
  }
  return isOutput(lens.indicator) && getOutputKind(lens.indicator) === 'production'
    ? 'producers'
    : 'countries';
}

function toCountries(scope: Scope, count: number, total: number): CountriesPhrase {
  const { group, members } = scope;
  return {
    count,
    total,
    noun: getNoun(scope),
    place: group ?? WORLD_PLACE,
    isWhole: total === members.length,
  };
}

function join(sentences: readonly Sentence[]): string {
  return sentences.filter((sentence) => sentence !== null && sentence !== '').join(' ');
}

function describeEstimates({ headline }: Messages, rows: readonly CountryRow[]): Sentence {
  const count = rows.filter(({ measurement }) => isEstimate(measurement)).length;
  return count === 0 ? null : headline.countEstimates(count, rows.length);
}

function describeSpan(messages: Messages, from: string, to: string, hasBothPeriods: boolean): string {
  return hasBothPeriods ? messages.betweenPeriods(from, to) : messages.sincePeriod(from);
}

function describeWhen(messages: Messages, view: IndicatorView): string {
  const { lens, span } = view;
  if (span.from === null || (lens.windowYears === null && span.from === span.to)) {
    return messages.inPeriod(span.to);
  }
  if (lens.windowYears === null) {
    return messages.headline.figuresBetween(
      getPeriodLabel(messages, span.from),
      getPeriodLabel(messages, span.to),
    );
  }
  if (isQuarterly(lens.indicator)) return messages.headline.sinceYearEarlier;
  return isSparse(lens.indicator)
    ? messages.headline.overAboutYears(lens.windowYears)
    : describeSpan(messages, span.from, span.to, needsBothPeriods(view));
}

function hasOwnReport({ view, group, members, report }: Scope): boolean {
  const isPlace = group !== null || isWorld({ members });
  const isSame = report?.indicator.id === view.lens.indicator.id;
  return isPlace && isSame && report.placeId === (group ?? WORLD_PLACE);
}

function getPlaceFigure(scope: Scope): PlaceReport['figure'] {
  return hasOwnReport(scope) && scope.report ? scope.report.figure : null;
}

function describeGroupChange(messages: Messages, scope: Scope): Sentence {
  const { view, group, report } = scope;
  const figure = getPlaceFigure(scope);
  const change = report?.change;
  if (group === null || figure === null || !change || change.basePeriod === null) return null;
  if (hidesChange(change) || (change.output && change.output.state !== 'producing')) return null;
  const { indicator } = view.lens;
  return messages.headline.describeGroupChange({
    value: markEstimate(
      messages,
      formatWithUnit(messages, indicator, figure.value),
      figure.isEstimate,
    ),
    direction: change.value < 0 ? 'fall' : 'rise',
    size: formatChangeSize(messages, change.value, indicator.change.valueStyle),
    when: isSparse(indicator)
      ? messages.headline.overAboutYears(countChangeYears(change))
      : describeSpan(messages, change.basePeriod, change.period, needsBothPeriods(view)),
  });
}

function describeVerdicts(messages: Messages, { view, rows }: Scope): Sentence {
  const { lens, series } = view;
  const verdicts = rows.map(({ iso3, measurement }) =>
    judgeMeasurement(lens, series, iso3, measurement),
  );
  const count = (...wanted: Verdict[]) =>
    verdicts.filter((verdict) => verdict !== null && wanted.includes(verdict)).length;
  const steady = count('steady');
  return lens.indicator.change.goodDirection === null
    ? messages.headline.countMoves({ up: count('rising'), steady, down: count('falling') })
    : messages.headline.countVerdicts({
        better: count('improving', 'slowing'),
        steady,
        worse: count('worsening'),
      });
}

function describeBelowFloor(messages: Messages, { view, rows }: Scope): Sentence {
  const count = rows.filter(({ measurement }) => hidesChange(measurement)).length;
  return count === 0 || count === rows.length
    ? null
    : messages.headline.countBelowFloor(count, formatFloor(messages, view.lens.indicator));
}

function countSides(rows: readonly CountryRow[]): Record<Direction, number> {
  return {
    rise: rows.filter(({ measurement }) => !hidesChange(measurement) && measurement.value > 0).length,
    fall: rows.filter(({ measurement }) => !hidesChange(measurement) && measurement.value < 0).length,
  };
}

function describeSides(messages: Messages, scope: Scope): string {
  const { view, rows } = scope;
  const { indicator, windowYears } = view.lens;
  const { headline } = messages;
  const { rise, fall } = countSides(rows);
  const direction: Direction = fall > rise ? 'fall' : 'rise';
  const countries = toCountries(scope, Math.max(rise, fall), rows.length);
  const when = describeWhen(messages, view);
  const isTie = rise === fall;
  if (windowYears === null && isBalanceId(indicator.id)) {
    return headline.describeBalance({ indicatorId: indicator.id, direction, countries, when, isTie });
  }
  const phrase = { indicatorId: indicator.id, direction, countries, when, isTie };
  if (rise + fall === 0) {
    const { from, to } = view.span;
    const isHidden = rows.some(({ measurement }) => hidesChange(measurement));
    return isHidden && from !== null
      ? messages.describeHiddenChange({
          indicatorId: indicator.id,
          floor: formatFloor(messages, indicator),
          from,
          to,
        })
      : headline.describeNoMove(indicator.id, when);
  }
  return windowYears === null ? headline.describeGrowth(phrase) : headline.describeMove(phrase);
}

function describeChange(messages: Messages, scope: Scope): HeadlineText {
  return {
    lead: describeSides(messages, scope),
    detail: join([
      describeVerdicts(messages, scope),
      describeBelowFloor(messages, scope),
      describeGroupChange(messages, scope),
      describeEstimates(messages, scope.rows),
    ]),
  };
}

function nameRow(messages: Messages, { getName }: Scope, { iso3, measurement }: CountryRow): string {
  return measurement.isEuroArea ? messages.euroArea : getName(iso3);
}

function describeExtreme(
  messages: Messages,
  scope: Scope,
  ranked: readonly CountryRow[],
  row: CountryRow,
  hasValue: boolean,
): string {
  const { lens } = scope.view;
  const tied = ranked.filter(({ measurement }) => measurement.value === row.measurement.value);
  const name =
    tied.length === 1
      ? nameRow(messages, scope, row)
      : messages.headline.countCountries(tied.length);
  const text = withUnit(
    messages,
    formatMeasurement(messages, lens, row.measurement),
    row.measurement.value,
    lens.valueStyle,
  );
  return hasValue ? messages.headline.describeCountry(name, text) : name;
}

function sortFromHighest(rows: readonly CountryRow[]): CountryRow[] {
  return [...rows].sort((a, b) => b.measurement.value - a.measurement.value);
}

function describeExtremes(messages: Messages, scope: Scope, hasValues: boolean): Sentence {
  const ranked = sortFromHighest(scope.rows.filter(({ measurement }) => isRanked(measurement)));
  const [highest] = ranked;
  const lowest = ranked.at(-1);
  if (!highest || !lowest || highest.measurement.value === lowest.measurement.value) return null;
  const describe = (row: CountryRow) => describeExtreme(messages, scope, ranked, row, hasValues);
  return messages.headline.describeExtremes({
    highest: describe(highest),
    lowest: isOutput(scope.view.lens.indicator) ? null : describe(lowest),
    isMeasuredOnly: scope.rows.some(({ measurement }) => isEstimate(measurement)),
  });
}

function readWorld({ view }: Scope): Measurement | null {
  const { lens, span, series, world, worldOutput } = view;
  if (world === null && worldOutput === null) return null;
  return measureLatest(createLevelLens(lens.indicator), series, WORLD_CODE, {
    from: span.from ?? span.to,
    to: span.to,
  });
}

function getShownFigure(messages: Messages, scope: Scope): ShownFigure | null {
  const { indicator } = scope.view.lens;
  const world = isWorld(scope) ? readWorld(scope) : null;
  const figure =
    world === null
      ? getPlaceFigure(scope)
      : { value: world.value, period: world.period, isEstimate: isEstimate(world) };
  return (
    figure && {
      value: markEstimate(
        messages,
        formatWithUnit(messages, indicator, figure.value),
        figure.isEstimate,
      ),
      period: getPeriodLabel(messages, figure.period),
    }
  );
}

function describeGrowthLevel(
  messages: Messages,
  scope: Scope,
  figure: ShownFigure | null,
): HeadlineText {
  return {
    lead: describeSides(messages, scope),
    detail: join([
      figure && messages.headline.describePlace(scope.group ?? WORLD_PLACE, figure.value),
      describeExtremes(messages, scope, true),
      describeEstimates(messages, scope.rows),
    ]),
  };
}

function describeRange(messages: Messages, scope: Scope): Sentence {
  const { lens } = scope.view;
  const ranked = sortFromHighest(scope.rows.filter(({ measurement }) => isRanked(measurement)));
  const [highest] = ranked;
  const lowest = ranked.at(-1);
  if (!highest || !lowest) return null;
  const { indicator, valueStyle } = lens;
  const format = ({ measurement }: CountryRow) => formatMeasurement(messages, lens, measurement);
  return messages.headline.describeRange({
    indicatorId: indicator.id,
    low: format(lowest),
    high: withUnit(messages, format(highest), highest.measurement.value, valueStyle),
    countries: toCountries(scope, ranked.length, ranked.length),
    when: describeWhen(messages, scope.view),
  });
}

function describeLevel(messages: Messages, scope: Scope): HeadlineText | null {
  const { view, group } = scope;
  const { indicator } = view.lens;
  const figure = getShownFigure(messages, scope);
  if (isGrowth(indicator)) return describeGrowthLevel(messages, scope, figure);
  const lead = figure
    ? messages.headline.describeLevel({
        indicatorId: indicator.id,
        place: group ?? WORLD_PLACE,
        ...figure,
      })
    : describeRange(messages, scope);
  return lead === null
    ? null
    : {
        lead,
        detail: join([
          describeExtremes(messages, scope, figure !== null),
          describeEstimates(messages, scope.rows),
        ]),
      };
}

function describeStatusShare(messages: Messages, scope: Scope): Sentence {
  const { report, group, view } = scope;
  if (!report || !hasOwnReport(scope)) return null;
  const place = group ?? WORLD_PLACE;
  const { headline } = messages;
  const { figure, gap, coverage } = report;
  if (figure !== null) {
    return headline.describePeopleShare(
      place,
      formatWithUnit(messages, view.lens.indicator, figure.value),
    );
  }
  return gap === 'not-enough-data'
    ? headline.describeNoShare(
        place,
        formatWholeShare(messages, coverage.share),
        formatWholeShare(messages, MIN_POPULATION_SHARE),
      )
    : null;
}

function describeStatus(messages: Messages, scope: Scope): HeadlineText | null {
  const { view, rows } = scope;
  const { id } = view.lens.indicator;
  if (!isStatusIndicatorId(id)) return null;
  const first = rows.filter(({ measurement }) => measurement.value === 0).length;
  return {
    lead: messages.headline.describeStatus(
      id,
      toCountries(scope, first, rows.length),
      view.isLatest ? null : view.span.to,
    ),
    detail: join([describeStatusShare(messages, scope)]),
  };
}

export function describeBandName(messages: Messages, { lens, bands }: IndicatorView, index: number): string {
  const status = lens.indicator.statuses?.[index];
  if (status) return lowerFirst(messages.statuses.names[status]);
  const { from, to } = bands[index];
  if (lens.windowYears !== null || lens.valueStyle !== 'percent') {
    return describeBandRange(messages, lens, from, to);
  }
  const format = (threshold: number | null) =>
    threshold === null
      ? null
      : `${formatThreshold(messages, lens, threshold)}${messages.units.percent}`;
  return messages.describeRange(format(from), format(to));
}

function sortPicked(messages: Messages, scope: Scope, rows: readonly CountryRow[]): CountryRow[] {
  const { lens } = scope.view;
  const { compare } = new Intl.Collator(messages.locale);
  const order = ({ measurement }: CountryRow) =>
    lens.windowYears === null ? measurement.value : Math.abs(measurement.value);
  return [...rows].sort((a, b) => {
    const byEstimate = Number(isEstimate(a.measurement)) - Number(isEstimate(b.measurement));
    const byName = compare(nameRow(messages, scope, a), nameRow(messages, scope, b));
    if (hasStatuses(lens.indicator)) return byName;
    return byEstimate || Math.sign(order(b) - order(a)) || byName;
  });
}

function describeBands(messages: Messages, scope: Scope): HeadlineText {
  const { view, group, pressed } = scope;
  const { headline } = messages;
  const { indicator, windowYears } = view.lens;
  const rows = sortPicked(
    messages,
    scope,
    scope.rows.filter(({ iso3 }) => {
      const band = view.getBandIndex(iso3);
      return band !== null && pressed.includes(band);
    }),
  );
  const names = rows.slice(0, NAMES_SHOWN).map((row) => nameRow(messages, scope, row));
  const [first] = pressed;
  const { from, to } = view.bands[first];
  const isOneMove =
    group === null && windowYears !== null && pressed.length === 1 && rows.length > 0;
  const lead = isOneMove
    ? headline.describeBandMove({
        indicatorId: indicator.id,
        ...getBandMove(messages, view.lens, from, to),
        count: rows.length,
        when: describeWhen(messages, view),
      })
    : headline.describeBands({
        count: rows.length,
        noun: getNoun(scope),
        place: group ?? WORLD_PLACE,
        names: [...pressed].sort((a, b) => a - b).map((index) => describeBandName(messages, view, index)),
      });
  return {
    lead,
    detail: join([
      names.length === 0
        ? null
        : capitalize(headline.listCountries(names, rows.length - names.length)),
      describeEstimates(messages, rows),
    ]),
  };
}

export function describeColours(
  messages: Messages,
  { view, group, members, pressed }: ColoursRequest,
  count: number,
): CountriesLabel {
  const noun = getNoun({ view, group, members });
  return messages.bar.inColours({
    countries: messages.headline.countPlaceCountries({ count, noun, place: group ?? WORLD_PLACE }),
    count,
    names: [...pressed].sort((a, b) => a - b).map((index) => describeBandName(messages, view, index)),
  });
}

function describeOneCountry(
  messages: Messages,
  { view, getName }: HeadlineRequest,
  iso3: string,
): HeadlineText {
  const headline = getHeadline(messages, view, iso3);
  const text = headline ? describeHeadline(headline) : lowerFirst(messages.noData);
  return { lead: `${messages.headline.describeCountry(getName(iso3), text)}.`, detail: '' };
}

export function describeLegendHeadline(
  messages: Messages,
  request: HeadlineRequest,
): HeadlineText | null {
  const { view, group, members, pressed } = request;
  const { lens } = view;
  if (group === null && members.length === 1 && pressed.length === 0) {
    return describeOneCountry(messages, request, members[0]);
  }
  const scope: Scope = {
    ...request,
    rows: listRows(request).filter(
      ({ measurement }) => !isOutput(lens.indicator) || !producesNone(measurement),
    ),
  };
  if (scope.rows.length === 0) return null;
  if (pressed.length > 0) return describeBands(messages, scope);
  if (hasStatuses(lens.indicator)) return describeStatus(messages, scope);
  return lens.windowYears === null ? describeLevel(messages, scope) : describeChange(messages, scope);
}
