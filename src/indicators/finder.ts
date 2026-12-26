import { INDICATORS } from './catalogue';
import { COLLECTIONS, SECTIONS } from './collections';
import type { CollectionId, Indicator, IndicatorCategory, IndicatorId, SectionId } from './types';

export interface AllGroup {
  type: 'all';
  id: 'all';
  indicators: readonly Indicator[];
}

export interface RecentGroup {
  type: 'recent';
  id: 'recent';
  indicators: readonly Indicator[];
}

export interface CollectionGroup {
  type: 'collection';
  id: CollectionId;
  indicators: readonly Indicator[];
}

export interface ThemeGroup {
  type: 'theme';
  id: IndicatorCategory;
  indicators: readonly Indicator[];
}

export type FinderGroup = AllGroup | RecentGroup | CollectionGroup | ThemeGroup;

export type FinderGroupId = FinderGroup['id'];

export interface FinderSection {
  id: SectionId | null;
  indicators: readonly Indicator[];
}

const THEMES: readonly IndicatorCategory[] = [
  ...new Set(INDICATORS.map(({ category }) => category)),
];

function pick(indicators: readonly Indicator[], ids: readonly IndicatorId[]): Indicator[] {
  return ids.flatMap((id) => indicators.find((indicator) => indicator.id === id) ?? []);
}

export function listGroups(
  hits: readonly Indicator[],
  recentIds: readonly IndicatorId[],
): FinderGroup[] {
  const recent: RecentGroup[] =
    recentIds.length > 0 ? [{ type: 'recent', id: 'recent', indicators: pick(hits, recentIds) }] : [];
  return [
    { type: 'all', id: 'all', indicators: hits },
    ...recent,
    ...COLLECTIONS.map(
      ({ id, indicatorIds }): CollectionGroup => ({
        type: 'collection',
        id,
        indicators: pick(hits, indicatorIds),
      }),
    ),
    ...THEMES.map(
      (id): ThemeGroup => ({
        type: 'theme',
        id,
        indicators: hits.filter(({ category }) => category === id),
      }),
    ),
  ];
}

export function listSections(group: FinderGroup): FinderSection[] {
  const sections = group.type === 'theme' ? SECTIONS[group.id] : undefined;
  if (!sections) return [{ id: null, indicators: group.indicators }];
  return sections.map(({ id, indicatorIds }) => ({
    id,
    indicators: pick(group.indicators, indicatorIds),
  }));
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
