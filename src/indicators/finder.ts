import { INDICATORS } from './catalogue';
import { isMainIndicator, SECTIONS } from './collections';
import type { Indicator, IndicatorCategory, IndicatorId, SectionId } from './types';

export interface AllGroup {
  type: 'all';
  id: 'all';
  indicators: readonly Indicator[];
}

export interface MainGroup {
  type: 'main';
  id: 'main';
  indicators: readonly Indicator[];
}

export interface RecentGroup {
  type: 'recent';
  id: 'recent';
  indicators: readonly Indicator[];
}

export interface ThemeGroup {
  type: 'theme';
  id: IndicatorCategory;
  indicators: readonly Indicator[];
}

export type FinderGroup = AllGroup | MainGroup | RecentGroup | ThemeGroup;

export type FinderGroupId = FinderGroup['id'];

export interface FinderSection {
  id: SectionId | null;
  indicators: readonly Indicator[];
}

interface MainSplit {
  main: readonly Indicator[];
  others: readonly Indicator[];
}

const THEMES: readonly IndicatorCategory[] = [
  ...new Set(INDICATORS.map(({ category }) => category)),
];

export function pickIndicators(
  indicators: readonly Indicator[],
  ids: readonly IndicatorId[],
): Indicator[] {
  return ids.flatMap((id) => indicators.find((indicator) => indicator.id === id) ?? []);
}

export function listThemeGroups(indicators: readonly Indicator[]): ThemeGroup[] {
  return THEMES.map((id) => ({
    type: 'theme',
    id,
    indicators: indicators.filter(({ category }) => category === id),
  }));
}

export function listGroups(
  hits: readonly Indicator[],
  recentIds: readonly IndicatorId[],
): FinderGroup[] {
  const recent: RecentGroup[] =
    recentIds.length > 0
      ? [{ type: 'recent', id: 'recent', indicators: pickIndicators(hits, recentIds) }]
      : [];
  return [
    { type: 'all', id: 'all', indicators: hits },
    { type: 'main', id: 'main', indicators: hits.filter(isMainIndicator) },
    ...recent,
    ...listThemeGroups(hits),
  ];
}

function splitMain(indicators: readonly Indicator[]): MainSplit {
  return {
    main: indicators.filter(isMainIndicator),
    others: indicators.filter((indicator) => !isMainIndicator(indicator)),
  };
}

function putMainFirst(indicators: readonly Indicator[]): Indicator[] {
  const { main, others } = splitMain(indicators);
  return [...main, ...others];
}

function orderIndicators(group: FinderGroup): readonly Indicator[] {
  const { type, indicators } = group;
  if (type === 'recent') return indicators;
  return listThemeGroups(indicators).flatMap((theme) => putMainFirst(theme.indicators));
}

export function listSections(group: FinderGroup): FinderSection[] {
  const sections = group.type === 'theme' ? SECTIONS[group.id] : undefined;
  if (!sections) return [{ id: null, indicators: orderIndicators(group) }];
  const { main, others } = splitMain(group.indicators);
  return [
    { id: null, indicators: main },
    ...sections.map(({ id, indicatorIds }) => ({
      id,
      indicators: pickIndicators(others, indicatorIds),
    })),
  ];
}

export function countThemes(indicators: readonly Indicator[]): number {
  return new Set(indicators.map(({ category }) => category)).size;
}

export function stepGroup(
  groups: readonly FinderGroup[],
  id: FinderGroupId,
  step: number,
): FinderGroupId {
  const index = groups.findIndex((group) => group.id === id);
  return groups[(index + step + groups.length) % groups.length].id;
}
