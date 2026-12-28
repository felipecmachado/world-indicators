import type { CountriesByCode } from '../../app/atlasData';
import { getDisplayName } from '../../data/displayName';
import type { Messages } from '../../i18n';
import {
  countStatuses,
  createLevelLens,
  describeBandRange,
  formatFloor,
  formatMemberChange,
  formatPlaceFigure,
  hasChange,
  hasGoodDirection,
  hasStatuses,
  isEstimate,
  listCountryClusters,
  listLevelBands,
  markEstimate,
  type CountryClusterId,
  type MemberReport,
  type MembersReport,
} from '../../indicators';
import { describeCountryLevel, describeCountrySquare } from './countryWords';
import type { SquareCluster, VerdictSquare } from './VerdictSquares';

export interface CountrySquare extends VerdictSquare {
  name: string;
  value: string;
}

export interface CountryCluster extends SquareCluster {
  label: string;
  squares: readonly CountrySquare[];
}

type DescribeMember = (member: MemberReport, name: string) => Omit<CountrySquare, 'id' | 'name'>;

type BuildSquares = (
  members: readonly MemberReport[],
  describe: DescribeMember,
) => CountrySquare[];

function createBuilder({ language }: Messages, countries: CountriesByCode): BuildSquares {
  return (members, describe) =>
    members.flatMap((member) => {
      const country = countries.get(member.iso3);
      if (!country) return [];
      const name = getDisplayName(language, country);
      return [{ id: member.iso3, name, ...describe(member, name) }];
    });
}

function buildVerdictClusters(
  messages: Messages,
  report: MembersReport,
  build: BuildSquares,
): CountryCluster[] {
  const { indicator, windowYears } = report;
  const floor = messages.belowFloor(formatFloor(messages, indicator));
  const getLabel = (id: CountryClusterId) =>
    id === 'belowFloor' ? floor : messages.places.verdicts[id];
  if (windowYears === null) return [];
  return listCountryClusters(report).map(({ id, members }) => ({
    verdict: id === 'belowFloor' ? null : id,
    isJudged: id === 'belowFloor' || hasGoodDirection(indicator),
    label: getLabel(id),
    squares: build(members, (member, name) => {
      const { change, verdict } = member;
      return {
        text: describeCountrySquare(messages, { indicator, windowYears, name, member }),
        value:
          change && verdict
            ? markEstimate(
                messages,
                formatMemberChange(messages, indicator, windowYears, change),
                isEstimate(change),
              )
            : '',
      };
    }),
  }));
}

function buildStatusClusters(
  messages: Messages,
  { indicator, rows }: MembersReport,
  build: BuildSquares,
): CountryCluster[] {
  const { compare } = new Intl.Collator(messages.locale);
  const counts = countStatuses(indicator, rows.map(({ level }) => level?.value ?? null));
  return counts
    .map(({ status, color }, position): CountryCluster => {
      const label = messages.statuses.names[status];
      const members = rows.filter(({ level }) => level?.value === position);
      return {
        verdict: null,
        isJudged: true,
        color,
        label,
        squares: build(members, (_, name) => ({ text: `${name}: ${label}`, value: '' })).toSorted(
          (a, b) => compare(a.name, b.name),
        ),
      };
    })
    .filter(({ squares }) => squares.length > 0);
}

function buildLevelClusters(
  messages: Messages,
  report: MembersReport,
  build: BuildSquares,
): CountryCluster[] {
  const { indicator } = report;
  const lens = createLevelLens(indicator);
  return listLevelBands(report)
    .filter(({ count }) => count > 0)
    .map(({ color, from, to, members }) => ({
      verdict: null,
      isJudged: true,
      color,
      label: describeBandRange(messages, lens, from, to),
      isLabelHidden: true,
      squares: build(members, ({ level }, name) => ({
        text: level ? describeCountryLevel(messages, indicator, name, level) : name,
        value: level
          ? markEstimate(
              messages,
              formatPlaceFigure(messages, indicator, level.value).value,
              isEstimate(level),
            )
          : '',
      })),
    }));
}

export function buildCountryClusters(
  messages: Messages,
  report: MembersReport,
  countries: CountriesByCode,
): CountryCluster[] {
  const { indicator, windowYears } = report;
  const build = createBuilder(messages, countries);
  if (hasStatuses(indicator)) return buildStatusClusters(messages, report, build);
  return windowYears !== null && hasChange(indicator)
    ? buildVerdictClusters(messages, report, build)
    : buildLevelClusters(messages, report, build);
}
