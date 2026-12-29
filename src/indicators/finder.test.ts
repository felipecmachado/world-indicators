import { describe, expect, it } from 'vitest';
import { getMessages } from '../i18n/messages';
import { findIndicator, INDICATORS } from './catalogue';
import { isMainIndicator, MAIN_INDICATOR_IDS, MAX_WITHOUT_SECTIONS, SECTIONS } from './collections';
import {
  countThemes,
  listGroups,
  listSections,
  listThemeGroups,
  stepGroup,
  type FinderGroup,
} from './finder';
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
      ['all', 106],
      ['main', 14],
      ['labour', 6],
      ['economy', 21],
      ['trade', 7],
      ['finance', 4],
      ['health', 17],
      ['society', 5],
      ['population', 15],
      ['environment', 10],
      ['energy', 5],
      ['agriculture', 8],
      ['technology', 5],
      ['laws', 3],
    ]);
  });

  it('puts the recent ones after all, the last opened first, and leaves them out when empty', () => {
    const groups = listGroups(INDICATORS, ['inflation', 'gdp']);
    expect(groups.map(({ id }) => id).slice(0, 4)).toEqual(['all', 'main', 'recent', 'labour']);
    expect(getIds(find(groups, 'recent').indicators)).toEqual(['inflation', 'gdp']);
    expect(EVERYTHING.some(({ id }) => id === 'recent')).toBe(false);
  });

  it('counts the hits of a search in each group', () => {
    const hits = searchIndicators(EN, 'death');
    expect(getIds(hits).toSorted()).toEqual([
      'cancer-death-rate',
      'child-mortality',
      'death-rate',
      'infant-mortality',
      'maternal-mortality',
      'suicide-rate',
    ]);
    expect(count(listGroups(hits, ['gdp']))).toEqual([
      ['all', 6],
      ['main', 1],
      ['health', 5],
      ['population', 1],
    ]);
    expect(countThemes(hits)).toBe(2);
  });

  it('lists the themes alone after the recent ones', () => {
    const types = listGroups(INDICATORS, ['gdp']).map(({ type }) => type);
    expect(types).toEqual(['all', 'main', 'recent', ...Array<string>(12).fill('theme')]);
  });
});

describe('the main indicators', () => {
  it('are in the catalogue, once each', () => {
    expect(MAIN_INDICATOR_IDS.filter((id) => !findIndicator(id))).toEqual([]);
    expect(new Set(MAIN_INDICATOR_IDS).size).toBe(MAIN_INDICATOR_IDS.length);
    expect(INDICATORS.filter(isMainIndicator)).toHaveLength(14);
  });

  it.each(EVERYTHING)('come first in each theme of $id', (group) => {
    const listed = listSections(group).flatMap(({ indicators }) => indicators);
    for (const theme of listThemeGroups(listed)) {
      const marks = theme.indicators.map(isMainIndicator);
      expect(marks, theme.id).toEqual(marks.toSorted((a, b) => Number(b) - Number(a)));
    }
    const themes = listed.map(({ category }) => category);
    expect(themes.filter((theme, index) => theme !== themes[index - 1])).toEqual([
      ...new Set(themes),
    ]);
  });

  it('have a group of their own, in the order of the themes', () => {
    const [{ id, indicators }] = listSections(find(EVERYTHING, 'main'));
    expect(id).toBeNull();
    expect(getIds(indicators).toSorted()).toEqual([...MAIN_INDICATOR_IDS].toSorted());
    expect(getIds(indicators).slice(0, 2)).toEqual(['unemployment', 'gdp']);
  });

  it('do not reorder the recent ones', () => {
    const recent = find(listGroups(INDICATORS, ['savings', 'gdp']), 'recent');
    expect(getIds(listSections(recent)[0].indicators)).toEqual(['savings', 'gdp']);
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
      null,
      'Length of life and deaths',
      'Illness and prevention',
      'Food, weight and alcohol',
      'Care and basic services',
    ]);
  });
});

describe('stepGroup', () => {
  it('moves through the groups and around their ends', () => {
    expect(stepGroup(EVERYTHING, 'labour', 1)).toBe('economy');
    expect(stepGroup(EVERYTHING, 'labour', -1)).toBe('main');
    expect(stepGroup(EVERYTHING, 'all', -1)).toBe('laws');
    expect(stepGroup(EVERYTHING, 'laws', 1)).toBe('all');
  });
});
