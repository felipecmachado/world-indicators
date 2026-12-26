import { describe, expect, it } from 'vitest';
import { getMessages } from '../i18n/messages';
import { INDICATORS } from './catalogue';
import { COLLECTIONS, MAX_WITHOUT_SECTIONS, SECTIONS } from './collections';
import { countThemes, listGroups, listSections, stepGroup, type FinderGroup } from './finder';
import { searchIndicators } from './searchIndicators';
import type { Indicator } from './types';

const EN = getMessages('en');
const EVERYTHING = listGroups(INDICATORS, []);

function getIds(indicators: readonly Indicator[]): string[] {
  return indicators.map(({ id }) => id);
}

function find(groups: readonly FinderGroup[], id: string): FinderGroup {
  return groups.find((group) => group.id === id)!;
}

function count(groups: readonly FinderGroup[]): [string, number][] {
  return groups
    .filter(({ indicators }) => indicators.length > 0)
    .map(({ id, indicators }) => [id, indicators.length]);
}

describe('listGroups', () => {
  it('counts every group', () => {
    expect(count(EVERYTHING)).toEqual([
      ['all', 88],
      ['ageing', 6],
      ['cost-of-living', 6],
      ['climate-and-energy', 8],
      ['digital-life', 6],
      ['work', 5],
      ['ai-and-society', 6],
      ['labour', 4],
      ['economy', 16],
      ['trade', 7],
      ['finance', 4],
      ['health', 14],
      ['society', 4],
      ['population', 14],
      ['environment', 7],
      ['energy', 5],
      ['agriculture', 8],
      ['technology', 5],
    ]);
  });

  it('puts the recent ones after all, the last opened first, and leaves them out when empty', () => {
    const groups = listGroups(INDICATORS, ['inflation', 'gdp']);
    expect(groups.map(({ id }) => id).slice(0, 3)).toEqual(['all', 'recent', 'ageing']);
    expect(getIds(find(groups, 'recent').indicators)).toEqual(['inflation', 'gdp']);
    expect(EVERYTHING.some(({ id }) => id === 'recent')).toBe(false);
  });

  it('counts the hits of a search in each group', () => {
    const hits = searchIndicators(EN, 'death');
    expect(getIds(hits).toSorted()).toEqual([
      'child-mortality',
      'death-rate',
      'infant-mortality',
      'maternal-mortality',
      'suicide-rate',
    ]);
    expect(count(listGroups(hits, ['gdp']))).toEqual([
      ['all', 5],
      ['health', 4],
      ['population', 1],
    ]);
    expect(countThemes(hits)).toBe(2);
  });

  it('keeps an indicator in its theme and in its collections', () => {
    const groups = count(listGroups(searchIndicators(EN, 'youth unemployment'), []));
    expect(groups).toEqual([
      ['all', 1],
      ['work', 1],
      ['ai-and-society', 1],
      ['labour', 1],
    ]);
  });
});

describe('collections', () => {
  it.each(COLLECTIONS)('$id lists known indicators once', ({ id, indicatorIds }) => {
    expect(new Set(indicatorIds).size).toBe(indicatorIds.length);
    expect(getIds(find(EVERYTHING, id).indicators)).toEqual(indicatorIds);
  });

  it('does not repeat a name', () => {
    const ids = EVERYTHING.map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('listSections', () => {
  it.each(EVERYTHING)('shows every indicator of $id once', (group) => {
    const listed = listSections(group).flatMap(({ indicators }) => getIds(indicators));
    expect(listed.toSorted()).toEqual(getIds(group.indicators).toSorted());
  });

  it('divides only the themes with more than ten indicators', () => {
    const long = EVERYTHING.filter(
      ({ type, indicators }) => type === 'theme' && indicators.length > MAX_WITHOUT_SECTIONS,
    );
    expect(long.map(({ id }) => id)).toEqual(['economy', 'health', 'population']);
    expect(Object.keys(SECTIONS)).toEqual(['economy', 'health', 'population']);
    expect(listSections(find(EVERYTHING, 'trade')).map(({ id }) => id)).toEqual([null]);
    expect(listSections(find(EVERYTHING, 'health')).map(({ id }) => id && EN.sections[id])).toEqual([
      'Length of life and deaths',
      'Illness and prevention',
      'Food, weight and alcohol',
      'Care and basic services',
    ]);
  });
});

describe('stepGroup', () => {
  it('moves through the groups and around their ends', () => {
    expect(stepGroup(EVERYTHING, 'ai-and-society', 1)).toBe('labour');
    expect(stepGroup(EVERYTHING, 'ageing', -1)).toBe('all');
    expect(stepGroup(EVERYTHING, 'all', -1)).toBe('technology');
    expect(stepGroup(EVERYTHING, 'technology', 1)).toBe('all');
  });
});
