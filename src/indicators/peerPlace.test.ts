import { describe, expect, it } from 'vitest';
import { LANGUAGE_OPTIONS, type Language } from '../i18n/languages';
import { getMessages } from '../i18n/messages';
import { findIndicator } from './catalogue';
import { makeSeries } from './fixtures';
import { buildIndicatorView } from './indicatorView';
import { createChangeLens, createLevelLens } from './lens';
import { describePeerPlace } from './peerPlace';
import { WORLD_CODE } from './series';
import type { IndicatorId, SeriesValue } from './types';

type Rows = Record<string, SeriesValue[]>;
type Sentences = Record<Language, string | null>;

const YEARS = [2022, 2023, 2024, 2025];
const NAMES = new Map([['CCC', 'Argentina']]);

function describeAll(id: IndicatorId, isChange: boolean, rows: Rows, estimated: string[] = []): Sentences {
  const indicator = findIndicator(id)!;
  const lens = isChange ? createChangeLens(indicator, 3) : createLevelLens(indicator);
  const estimates = Object.fromEntries(estimated.map((iso3) => [iso3, '1111']));
  const countries = Object.keys(rows).filter((code) => code !== WORLD_CODE);
  const view = buildIndicatorView(lens, makeSeries(YEARS, rows, { estimates }), countries);
  const [iso3, ...peers] = countries.filter((code) => code !== 'XXX');
  const sentences = LANGUAGE_OPTIONS.map(({ language }) => [
    language,
    describePeerPlace(getMessages(language), {
      view,
      iso3,
      peers,
      nameCountry: (code) => NAMES.get(code) ?? code,
    }),
  ]);
  return Object.fromEntries(sentences);
}

const to = (from: number, end: number) => [from, from, from, end];

describe('describePeerPlace', () => {
  it('gives the place among the peers and names the only one that went the other way', () => {
    const rows = { AAA: to(9, 6), BBB: to(9, 8), CCC: to(6, 7), DDD: to(5, 4.5), XXX: to(20, 9) };
    expect(describeAll('unemployment', true, rows)).toEqual({
      en: 'The largest fall among the 4 countries compared below. Only one went the other way: Argentina.',
      'pt-BR':
        'A maior queda entre os 4 países comparados abaixo. Só um foi na direção contrária: Argentina.',
      es: 'La mayor caída entre los 4 países comparados abajo. Solo uno fue en la dirección contraria: Argentina.',
    });
  });

  it('says when no peer moved the same way', () => {
    const rows = { AAA: to(5, 6), BBB: to(9, 8), CCC: to(6, 5) };
    expect(describeAll('unemployment', true, rows)).toEqual({
      en: 'The only one where it rose among the 3 countries compared below.',
      'pt-BR': 'O único com alta entre os 3 países comparados abaixo.',
      es: 'El único con aumento entre los 3 países comparados abajo.',
    });
  });

  it('counts the ranked countries alone when one has an estimate', () => {
    const rows = { AAA: to(5, 6), BBB: to(5, 8), CCC: to(5, 6), DDD: to(5, 2) };
    expect(describeAll('unemployment', false, rows, ['DDD'])).toEqual({
      en: 'The joint lowest among 3 of the 4 countries compared below.',
      'pt-BR': 'O mais baixo entre 3 dos 4 países comparados abaixo, em empate com outro país.',
      es: 'El más bajo entre 3 de los 4 países comparados abajo, en empate con otro país.',
    });
  });

  it('ranks a total from the largest', () => {
    const rows = { AAA: to(5e6, 6e6), BBB: to(5e6, 8e6), CCC: to(5e6, 7e6), WLD: to(8e9, 8e9) };
    expect(describeAll('population', false, rows)).toEqual({
      en: 'The 3rd largest among the 3 countries compared below.',
      'pt-BR': 'A 3ª maior entre os 3 países comparados abaixo.',
      es: 'La 3.ª mayor entre los 3 países comparados abajo.',
    });
  });

  it.each<[string, IndicatorId, boolean, Rows, string[]]>([
    ['fewer than three have a rank', 'unemployment', true, { AAA: to(9, 6), BBB: to(9, 8), CCC: to(6, 7) }, ['CCC']],
    ['the country has an estimate', 'unemployment', true, { AAA: to(9, 6), BBB: to(9, 8), CCC: to(6, 7), DDD: to(3, 4) }, ['AAA']],
    ['the country held steady', 'unemployment', true, { AAA: to(6, 6), BBB: to(9, 8), CCC: to(6, 7) }, []],
    ['it is a law', 'cannabis', false, { AAA: to(0, 0), BBB: to(0, 1), CCC: to(1, 1) }, []],
  ])('says nothing when %s', (_, id, isChange, rows, estimated) => {
    expect(describeAll(id, isChange, rows, estimated).en).toBeNull();
  });
});
