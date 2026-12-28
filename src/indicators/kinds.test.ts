import { describe, expect, it } from 'vitest';
import { LANGUAGE_OPTIONS } from '../i18n/languages';
import { getMessages } from '../i18n/messages';
import { INDICATORS } from './catalogue';
import { makeIndicator } from './fixtures';
import { KEY_MARKS, listKinds } from './kinds';
import type { IndicatorId, KindMark } from './types';

const ESTIMATE_WORDS = /estimates|estimativas|estimaciones/;
const NAMED_WITHOUT_THE_WORD: readonly IndicatorId[] = [
  'measles-immunisation',
  'drinking-water',
  'sanitation',
];

function find(id: IndicatorId) {
  return INDICATORS.find((indicator) => indicator.id === id)!;
}

describe('listKinds', () => {
  it.each<[IndicatorId, KindMark[]]>([
    ['life-expectancy', ['higher-better']],
    ['unemployment', ['lower-better', 'some-estimates']],
    ['unemployment-quarterly', ['lower-better', 'quarterly']],
    ['fertility', []],
    ['oil-production', ['world-share']],
    ['gdp', ['world-share']],
    ['inequality', ['lower-better', 'sparse']],
    ['central-government-debt', ['sparse']],
    ['undernourishment', ['lower-better', 'estimates']],
    ['net-migration', ['estimates']],
    ['gdp-growth', ['higher-better']],
  ])('reads the marks of %s from the catalogue', (id, marks) => {
    expect(listKinds(find(id))).toEqual(marks);
  });

  it('marks nothing that the catalogue does not say', () => {
    const { change } = makeIndicator();
    expect(listKinds(makeIndicator({ change: { ...change, goodDirection: null } }))).toEqual([]);
  });

  it('gives the same good side to the change and to a level with two sides', () => {
    for (const { scale, change } of INDICATORS) {
      if (scale.type === 'diverging') expect(scale.goodDirection).toBe(change.goodDirection);
    }
  });

  it('explains every mark in the key, where every kind of estimates shares one', () => {
    const used = new Set(INDICATORS.flatMap(listKinds));
    expect([...used].filter((mark) => !KEY_MARKS.includes(mark))).toEqual([
      'some-estimates',
      'marked-estimates',
    ]);
    expect(KEY_MARKS.filter((mark) => !used.has(mark))).toEqual([]);
  });
});

describe('estimates in the catalogue', () => {
  it.each(LANGUAGE_OPTIONS)('agree with the unit lines in $name', ({ language }) => {
    const { indicators } = getMessages(language);
    const named = INDICATORS.filter(({ id }) => ESTIMATE_WORDS.test(indicators[id].unit));
    const marked = INDICATORS.filter(
      ({ id, estimates }) => estimates === 'all' && !NAMED_WITHOUT_THE_WORD.includes(id),
    );
    expect(named.map(({ id }) => id)).toEqual(marked.map(({ id }) => id));
  });
});
