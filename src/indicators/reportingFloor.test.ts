import { describe, expect, it } from 'vitest';
import { getMessages } from '../i18n/messages';
import { findIndicator } from './catalogue';
import { NO_OUTPUT_FILL } from './colors';
import { buildCountryView } from './countryView';
import { makeSeries, NO_SOURCE } from './fixtures';
import { formatMeasurement } from './format';
import { buildIndicatorView, type IndicatorView } from './indicatorView';
import { buildLedger } from './ledger';
import { createChangeLens, createLevelLens } from './lens';
import { describeCountry } from './wording';

const LANGUAGES = [getMessages('en'), getMessages('pt-BR'), getMessages('es')];
const [EN] = LANGUAGES;
const HUNGER = findIndicator('undernourishment')!;
const COUNTRIES = ['BRA', 'GEO', 'PER', 'IND', 'KEN'];
const SERIES = makeSeries([2019, 2024], {
  BRA: [2.5, 2.5],
  GEO: [2.5, 4.1],
  PER: [6.3, 2.5],
  IND: [13, 12],
  KEN: [30, 36.8],
});
const LEVEL = buildIndicatorView(createLevelLens(HUNGER), SERIES, COUNTRIES);
const CHANGE = buildIndicatorView(createChangeLens(HUNGER, 5), SERIES, COUNTRIES);

function clean(text: string | null): string | null {
  return text?.replaceAll('\u00a0', ' ') ?? null;
}

function describeInAll(view: IndicatorView, iso3: string) {
  return LANGUAGES.map((messages) => {
    const country = buildCountryView(messages, view, iso3, new Map(), NO_SOURCE);
    return clean(describeCountry(messages, view, country, iso3));
  });
}

function formatInAll(view: IndicatorView, iso3: string) {
  const measurement = view.measurements.get(iso3)!;
  return LANGUAGES.map((messages) => clean(formatMeasurement(messages, view.lens, measurement)));
}

describe('a level below what the source reports', () => {
  it('falls in the first band and reads as below the floor', () => {
    expect(LEVEL.bands.map(({ countryCount }) => countryCount)).toEqual([2, 1, 0, 1, 0, 1]);
    expect(LEVEL.getFill('BRA').color).toBe(LEVEL.bands[0].color);
    expect(formatInAll(LEVEL, 'BRA')).toEqual(['<2.5%', '<2,5%', '<2,5 %']);
  });

  it('says how many countries are there instead of a rank', () => {
    expect(describeInAll(LEVEL, 'BRA')).toEqual([
      'Undernourishment was below 2.5% in 2024. The source gives no exact figure under that level, where 2 of 5 countries are.',
      'A subalimentação ficou abaixo de 2,5% em 2024. A fonte não dá o número exato abaixo desse nível, onde estão 2 de 5 países.',
      'La subalimentación estuvo por debajo del 2,5 % en 2024. La fuente no da la cifra exacta por debajo de ese nivel, donde están 2 de 5 países.',
    ]);
  });
});

describe('a change that touches the reporting floor', () => {
  it('keeps a country below it in both years out of the bands', () => {
    expect(CHANGE.belowFloorCount).toBe(1);
    expect(CHANGE.getFill('BRA')).toEqual(NO_OUTPUT_FILL);
    const inBands = CHANGE.bands.reduce((sum, { countryCount }) => sum + countryCount, 0);
    expect(inBands).toBe(4);
    expect(formatInAll(CHANGE, 'BRA')).toEqual(['<2.5%', '<2,5%', '<2,5 %']);
  });

  it('gives the least a country that crossed it can have moved', () => {
    expect(formatInAll(CHANGE, 'GEO')).toEqual(['>+1.6', '>+1,6', '>+1,6']);
    expect(formatInAll(CHANGE, 'PER')).toEqual(['<−3.8', '<−3,8', '<−3,8']);
  });

  it('never says that nothing changed', () => {
    expect(describeInAll(CHANGE, 'BRA')).toEqual([
      'Undernourishment was below 2.5% in 2019 and 2024. The source gives no exact figure under that level, so a change would not show.',
      'A subalimentação ficou abaixo de 2,5% em 2019 e em 2024. A fonte não dá o número exato abaixo desse nível; por isso, uma variação não apareceria.',
      'La subalimentación estuvo por debajo del 2,5 % en 2019 y en 2024. La fuente no da la cifra exacta por debajo de ese nivel, por lo que una variación no se vería.',
    ]);
    expect(describeInAll(CHANGE, 'GEO')).toEqual([
      'Undernourishment rose from below 2.5% to 4.1%. The source gives no exact figure under 2.5%, so the full size of the change is not known.',
      'A subalimentação subiu de menos de 2,5% para 4,1%. A fonte não dá o número exato abaixo de 2,5%; por isso, não se sabe o tamanho total da variação.',
      'La subalimentación subió de menos del 2,5 % al 4,1 %. La fuente no da la cifra exacta por debajo del 2,5 %, por lo que no se conoce el tamaño total de la variación.',
    ]);
  });

  it('ranks only the countries above it in both years', () => {
    const rows = buildLedger(EN, CHANGE).map(({ iso3, rank, group }) => [iso3, rank, group]);
    expect(rows.filter(([, , group]) => group === 'ranked')).toEqual([
      ['IND', 1, 'ranked'],
      ['KEN', 2, 'ranked'],
    ]);
    expect(rows.filter(([, , group]) => group === 'floored')).toHaveLength(3);
  });
});
