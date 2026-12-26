import { describe, expect, it } from 'vitest';
import { getMessages, type Messages } from '../i18n/messages';
import { findIndicator } from './catalogue';
import { NO_DATA_FILL, NO_OUTPUT_FILL } from './colors';
import { buildComparison } from './comparison';
import { buildCountryView, getRank } from './countryView';
import { makeSeries, NO_SOURCE } from './fixtures';
import {
  formatAxisValue,
  formatMeasurement,
  formatShare,
  formatTick,
  formatValue,
  formatWithUnit,
  getAxisUnit,
} from './format';
import { buildIndicatorView, type IndicatorView } from './indicatorView';
import { buildLedger } from './ledger';
import { createChangeLens, createLevelLens } from './lens';
import type { IndicatorId, OutputId, OutputStyle, Series } from './types';
import { describeCountry } from './wording';

const LANGUAGES = [getMessages('en'), getMessages('pt-BR'), getMessages('es')];
const [EN] = LANGUAGES;
const OIL = findIndicator('oil-production')!;

const COUNTRIES = ['USA', 'BRA', 'BLZ', 'MRT', 'PRT', 'NLD', 'FRA'];
const SERIES = makeSeries([2020, 2025], {
  USA: [11000, 13750],
  BRA: [3000, 3799.6],
  BLZ: [0, 0.787],
  MRT: [5.247, 0],
  PRT: [0, 0],
  NLD: [20, 20],
  FRA: [null, null],
  WLD: [80000, 84500],
});
const LEVEL = buildIndicatorView(createLevelLens(OIL), SERIES, COUNTRIES);
const CHANGE = buildIndicatorView(createChangeLens(OIL, 5), SERIES, COUNTRIES);

function clean(text: string | null): string | null {
  return text?.replaceAll('\u00a0', ' ') ?? null;
}

function describeIn(messages: Messages, view: IndicatorView, iso3: string, name: string) {
  const country = buildCountryView(messages, view, iso3, new Map(), NO_SOURCE);
  return clean(describeCountry(messages, view, country, name));
}

function describeInAll(view: IndicatorView, iso3: string, name: string) {
  return LANGUAGES.map((messages) => describeIn(messages, view, iso3, name));
}

function getHeadline(messages: Messages, view: IndicatorView, iso3: string) {
  const { headline } = buildCountryView(messages, view, iso3, new Map(), NO_SOURCE);
  return [headline?.text, headline?.caption];
}

describe('level of an output', () => {
  it('keeps the amount and works out the share of the world', () => {
    const brazil = LEVEL.measurements.get('BRA');
    expect(brazil?.value).toBe(3799.6);
    expect(brazil?.output?.state).toBe('producing');
    expect(brazil?.output?.worldShare).toBeCloseTo(4.4966, 4);
  });

  it('places the country in a band by its share', () => {
    const counts = LEVEL.bands.map(({ countryCount }) => countryCount);
    expect(counts).toEqual([1, 1, 0, 1, 0, 1]);
    expect(LEVEL.getFill('BRA').color).toBe(LEVEL.bands[3].color);
  });

  it('tells no production from no data, outside the bands', () => {
    expect(LEVEL.getFill('PRT')).toEqual(NO_OUTPUT_FILL);
    expect(LEVEL.getFill('FRA')).toEqual(NO_DATA_FILL);
    expect(LEVEL.bands.map(({ color }) => color)).not.toContain(NO_OUTPUT_FILL.color);
    expect([LEVEL.noOutputCount, LEVEL.withoutData]).toEqual([2, 1]);
  });

  it('has a world total and no world marker', () => {
    expect([LEVEL.worldOutput, LEVEL.world]).toEqual([84500, null]);
  });

  it('ranks the producers only', () => {
    const measurements = [...LEVEL.measurements.values()];
    expect(getRank(measurements, 3799.6)).toEqual({
      fromLowest: 3,
      fromHighest: 2,
      tiedWith: 0,
      total: 4,
    });
  });

  it('has no share in a year without a world total', () => {
    const series = makeSeries([2025], { BRA: [3000], WLD: [null] });
    const view = buildIndicatorView(createLevelLens(OIL), series, ['BRA']);
    expect(view.measurements.size).toBe(0);
  });
});

describe('change of an output', () => {
  it('compares the amounts in percent', () => {
    expect(CHANGE.measurements.get('USA')?.value).toBe(25);
    expect(CHANGE.measurements.get('NLD')?.value).toBe(0);
    expect(CHANGE.measurements.get('NLD')?.output?.state).toBe('producing');
  });

  it('puts a country that started or stopped in the outermost bands', () => {
    expect(CHANGE.measurements.get('BLZ')?.output?.state).toBe('started');
    expect(CHANGE.measurements.get('MRT')?.output?.state).toBe('stopped');
    expect(CHANGE.getFill('BLZ').color).toBe(CHANGE.bands.at(-1)?.color);
    expect(CHANGE.getFill('MRT').color).toBe(CHANGE.bands[0].color);
  });

  it('shows none for a country without output in both years', () => {
    expect(CHANGE.getFill('PRT')).toEqual(NO_OUTPUT_FILL);
    expect(CHANGE.noOutputCount).toBe(1);
  });
});

describe('sentences about an output', () => {
  it('gives the amount, the share and the rank', () => {
    expect(describeInAll(LEVEL, 'BRA', 'Brazil')).toEqual([
      'Brazil produced 3.8 million barrels of oil a day in 2025, 4.5% of world output, the 2nd largest producer.',
      'A produção de petróleo foi de 3,8 milhões de barris por dia em 2025, 4,5% da produção mundial, a 2ª maior entre 4 países produtores.',
      'La producción de petróleo fue de 3,8 millones de barriles al día en 2025, el 4,5 % de la producción mundial, la 2.ª mayor entre 4 países productores.',
    ]);
    expect(describeIn(EN, LEVEL, 'USA', 'United States of America')).toBe(
      'The United States of America produced 13.8 million barrels of oil a day in 2025, 16.3% of world output, the largest producer.',
    );
    expect(describeIn(EN, LEVEL, 'BLZ', 'Belize')).toBe(
      'Belize produced 787 barrels of oil a day in 2025, less than 0.1% of world output, the 4th largest producer.',
    );
  });

  it('says that a country produced none', () => {
    expect(describeInAll(LEVEL, 'PRT', 'Portugal')).toEqual([
      'Portugal produced no oil in 2025.',
      'Não houve produção de petróleo em 2025.',
      'No hubo producción de petróleo en 2025.',
    ]);
    expect(describeIn(EN, CHANGE, 'PRT', 'Portugal')).toBe(
      'Portugal produced no oil in 2020 or 2025.',
    );
  });

  it('gives both ends of a change', () => {
    expect(describeInAll(CHANGE, 'BRA', 'Brazil')).toEqual([
      'Oil production rose 26.7%, from 3.0 million to 3.8 million barrels a day, the largest rise among 4 producing countries.',
      'A produção de petróleo subiu 26,7%, de 3,0 milhões para 3,8 milhões de barris por dia, a maior alta entre 4 países produtores.',
      'La producción de petróleo subió un 26,7 %, de 3,0 millones a 3,8 millones de barriles al día, el mayor aumento entre 4 países productores.',
    ]);
  });

  it('says that a country started or stopped', () => {
    expect(describeIn(EN, CHANGE, 'BLZ', 'Belize')).toBe(
      'Belize produced no oil in 2020 and 787 barrels a day in 2025.',
    );
    expect(describeIn(EN, CHANGE, 'MRT', 'Mauritania')).toBe(
      'Mauritania produced 5,247 barrels of oil a day in 2020 and none in 2025.',
    );
    expect(describeInAll(CHANGE, 'BLZ', 'Belize').slice(1)).toEqual([
      'Não houve produção de petróleo em 2020; em 2025, foi de 787 barris por dia.',
      'No hubo producción de petróleo en 2020; en 2025, fue de 787 barriles al día.',
    ]);
    expect(describeInAll(CHANGE, 'MRT', 'Mauritania').slice(1)).toEqual([
      'A produção de petróleo foi de 5.247 barris por dia em 2020; em 2025, não houve produção.',
      'La producción de petróleo fue de 5247 barriles al día en 2020; en 2025, no hubo producción.',
    ]);
  });

  it.each<[OutputId, string[], string[]]>([
    [
      'wheat-production',
      [
        'Brazil produced 7.5 million tonnes of wheat in 2024, 7.5% of world output, the largest producer.',
        'A produção de trigo foi de 7,5 milhões de toneladas em 2024, 7,5% da produção mundial, a maior entre 1 países produtores.',
        'La producción de trigo fue de 7,5 millones de toneladas en 2024, el 7,5 % de la producción mundial, la mayor entre 1 países productores.',
      ],
      [
        'Portugal produced no wheat in 2024.',
        'Não houve produção de trigo em 2024.',
        'No hubo producción de trigo en 2024.',
      ],
    ],
    [
      'coffee-production',
      [
        'Brazil produced 7.5 million tonnes of green coffee beans in 2024, 7.5% of world output, the largest producer.',
        'A produção de café verde foi de 7,5 milhões de toneladas em 2024, 7,5% da produção mundial, a maior entre 1 países produtores.',
        'La producción de café verde fue de 7,5 millones de toneladas en 2024, el 7,5 % de la producción mundial, la mayor entre 1 países productores.',
      ],
      [
        'Portugal produced no coffee in 2024.',
        'Não houve produção de café verde em 2024.',
        'No hubo producción de café verde en 2024.',
      ],
    ],
    [
      'beef-production',
      [
        'Brazil produced 7.5 million tonnes of beef and buffalo meat in 2024, 7.5% of world output, the largest producer.',
        'A produção de carne bovina e de búfalo foi de 7,5 milhões de toneladas em 2024, 7,5% da produção mundial, a maior entre 1 países produtores.',
        'La producción de carne de vacuno y de búfalo fue de 7,5 millones de toneladas en 2024, el 7,5 % de la producción mundial, la mayor entre 1 países productores.',
      ],
      [
        'Portugal produced no beef or buffalo meat in 2024.',
        'Não houve produção de carne bovina e de búfalo em 2024.',
        'No hubo producción de carne de vacuno y de búfalo en 2024.',
      ],
    ],
  ])('names the product of %s', (id, produced, none) => {
    const series = makeSeries([2024], { BRA: [7_500_000], PRT: [0], WLD: [100_000_000] });
    const view = buildIndicatorView(createLevelLens(findIndicator(id)!), series, ['BRA', 'PRT']);
    expect(describeInAll(view, 'BRA', 'Brazil')).toEqual(produced);
    expect(describeInAll(view, 'PRT', 'Portugal')).toEqual(none);
  });

  it('heads the sheet with the amount or the state', () => {
    expect(getHeadline(EN, LEVEL, 'BRA')).toEqual(['3.8 million', 'barrels a day in 2025']);
    expect(getHeadline(LANGUAGES[1], LEVEL, 'BRA')).toEqual([
      '3,8 milhões',
      'de barris por dia em 2025',
    ]);
    expect(getHeadline(EN, LEVEL, 'PRT')).toEqual(['None', 'in 2025']);
    expect(getHeadline(EN, CHANGE, 'BLZ')).toEqual(['Started', 'producing between 2020 and 2025']);
    expect(getHeadline(EN, CHANGE, 'MRT')).toEqual(['Stopped', 'producing between 2020 and 2025']);
  });
});

describe('totals that are not a production', () => {
  const COUNTRY_CODES = ['BRA', 'ARM', 'GAB', 'JAM'];
  const gdp = makeSeries([2020, 2025], {
    BRA: [2.2e12, 2.28e12],
    ARM: [12.6e9, 26e9],
    GAB: [15.6e9, 20.9e9],
    JAM: [13.8e9, 22e9],
    WLD: [86.5e12, 118.6e12],
  });
  const passengers = makeSeries([2020, 2025], {
    BRA: [80_000_000, 95_600_000],
    ARM: [0, 269_000],
    GAB: [42_700, 0],
    JAM: [0, 0],
    WLD: [4e9, 4e9],
  });
  const viewLevel = (id: IndicatorId, series: Series) =>
    buildIndicatorView(createLevelLens(findIndicator(id)!), series, COUNTRY_CODES);
  const viewChange = (id: IndicatorId, series: Series) =>
    buildIndicatorView(createChangeLens(findIndicator(id)!, 5), series, COUNTRY_CODES);

  it('gives the GDP, its share of the world and the rank among all countries', () => {
    expect(describeInAll(viewLevel('gdp', gdp), 'BRA', 'Brazil')).toEqual([
      'GDP was US$2.28 trillion in 2025, 1.9% of world GDP, the largest among 4 countries.',
      'O PIB foi de US$ 2,28 trilhões em 2025, 1,9% do PIB mundial, o maior entre 4 países.',
      'El PIB fue de US$ 2,28 billones en 2025, el 1,9 % del PIB mundial, el mayor entre 4 países.',
    ]);
    expect(describeInAll(viewChange('gdp', gdp), 'BRA', 'Brazil')).toEqual([
      'GDP rose 3.6%, from US$2.20 trillion to US$2.28 trillion, a smaller rise than in 3 of 4 countries.',
      'O PIB subiu 3,6%, de US$ 2,20 trilhões para US$ 2,28 trilhões, alta menor que a de 3 dos 4 países.',
      'El PIB subió un 3,6 %, de US$ 2,20 billones a US$ 2,28 billones, un aumento menor que el de 3 de los 4 países.',
    ]);
  });

  it('names the airlines of the country', () => {
    const level = viewLevel('air-passengers', passengers);
    expect(describeInAll(level, 'BRA', 'Brazil')).toEqual([
      "Traffic on the country's airlines was 95.6 million passengers in 2025, 2.4% of the world total, the largest among 2 countries.",
      'O tráfego das companhias aéreas do país foi de 95,6 milhões de passageiros em 2025, 2,4% do total mundial, o maior entre 2 países.',
      'El tráfico de las aerolíneas del país fue de 95,6 millones de pasajeros en 2025, el 2,4 % del total mundial, el mayor entre 2 países.',
    ]);
    expect(describeInAll(level, 'JAM', 'Jamaica')).toEqual([
      "Traffic on the country's airlines was zero in 2025.",
      'O tráfego das companhias aéreas do país foi zero em 2025.',
      'El tráfico de las aerolíneas del país fue cero en 2025.',
    ]);
  });

  it('gives the population, its share of the world and how much it grew', () => {
    const people = makeSeries([2020, 2025], {
      BRA: [208_660_842, 212_812_405],
      ARM: [2_961_500, 2_952_000],
      GAB: [2_292_000, 2_593_000],
      JAM: [2_820_000, 2_837_000],
      WLD: [7.86e9, 8.22e9],
    });
    expect(describeInAll(viewLevel('population', people), 'BRA', 'Brazil')).toEqual([
      'The population was 212.8 million people in 2025, 2.6% of the world population, the largest among 4 countries.',
      'A população foi de 212,8 milhões de pessoas em 2025, 2,6% da população mundial, a maior entre 4 países.',
      'La población fue de 212,8 millones de personas en 2025, el 2,6 % de la población mundial, la mayor entre 4 países.',
    ]);
    expect(describeInAll(viewChange('population', people), 'BRA', 'Brazil')).toEqual([
      'The population grew 2.0%, from 208.7 million to 212.8 million people, the 2nd fastest growth among 4 countries.',
      'A população cresceu 2,0%, de 208,7 milhões para 212,8 milhões de pessoas, o 2º maior crescimento entre 4 países.',
      'La población creció un 2,0 %, de 208,7 millones a 212,8 millones de personas, el 2.º mayor crecimiento entre 4 países.',
    ]);
  });

  it('says that a total left zero, fell to zero or stayed there', () => {
    const change = viewChange('air-passengers', passengers);
    expect(describeInAll(change, 'ARM', 'Armenia')).toEqual([
      "Traffic on the country's airlines was zero in 2020 and 269 thousand passengers in 2025.",
      'O tráfego das companhias aéreas do país foi zero em 2020; em 2025, foi de 269 mil passageiros.',
      'El tráfico de las aerolíneas del país fue cero en 2020; en 2025, fue de 269 mil pasajeros.',
    ]);
    expect(describeInAll(change, 'GAB', 'Gabon')).toEqual([
      "Traffic on the country's airlines was 43 thousand passengers in 2020 and zero in 2025.",
      'O tráfego das companhias aéreas do país foi de 43 mil passageiros em 2020; em 2025, foi zero.',
      'El tráfico de las aerolíneas del país fue de 43 mil pasajeros en 2020; en 2025, fue cero.',
    ]);
    expect(LANGUAGES.map((messages) => getHeadline(messages, change, 'ARM'))).toEqual([
      ['From zero', 'between 2020 and 2025'],
      ['Saiu de zero', 'entre 2020 e 2025'],
      ['Salió de cero', 'entre 2020 y 2025'],
    ]);
    expect(LANGUAGES.map((messages) => getHeadline(messages, change, 'JAM'))).toEqual([
      ['Zero', 'in 2020 and 2025'],
      ['Zero', 'em 2020 e em 2025'],
      ['Cero', 'en 2020 y en 2025'],
    ]);
  });
});

describe('ledger of an output', () => {
  it('ranks by amount with the share, and closes with the countries that produce none', () => {
    const rows = buildLedger(EN, LEVEL).map(({ iso3, rank, text, worldShare, group }) => [
      iso3,
      rank,
      text,
      worldShare,
      group,
    ]);
    expect(rows).toEqual([
      ['USA', 1, '13.8 million', '16.3%', 'ranked'],
      ['BRA', 2, '3.8 million', '4.5%', 'ranked'],
      ['NLD', 3, '20 thousand', '<0.1%', 'ranked'],
      ['BLZ', 4, '787', '<0.1%', 'ranked'],
      ['MRT', null, 'None', null, 'none'],
      ['PRT', null, 'None', null, 'none'],
    ]);
  });

  it('keeps a start out of the ranks of a change', () => {
    const groups = buildLedger(EN, CHANGE).map(({ iso3, rank, group }) => [iso3, rank, group]);
    expect(groups).toEqual([
      ['BRA', 1, 'ranked'],
      ['USA', 2, 'ranked'],
      ['NLD', 3, 'ranked'],
      ['MRT', 4, 'ranked'],
      ['BLZ', null, 'started'],
      ['PRT', null, 'none'],
    ]);
  });
});

describe('amounts', () => {
  it.each<[IndicatorId, number, string[]]>([
    [
      'oil-production',
      3799.6,
      ['3.8 million barrels a day', '3,8 milhões de barris por dia', '3,8 millones de barriles al día'],
    ],
    [
      'oil-production',
      1200,
      ['1.2 million barrels a day', '1,2 milhão de barris por dia', '1,2 millones de barriles al día'],
    ],
    [
      'oil-production',
      44.2,
      ['44 thousand barrels a day', '44 mil barris por dia', '44 mil barriles al día'],
    ],
    ['oil-production', 0.787, ['787 barrels a day', '787 barris por dia', '787 barriles al día']],
    [
      'gas-production',
      1113.4,
      ['1,113 billion m³', '1.113 bilhões de m³', '1113 mil millones de m³'],
    ],
    ['gas-production', 25.83, ['25.8 billion m³', '25,8 bilhões de m³', '25,8 mil millones de m³']],
    ['gas-production', 0.055, ['55 million m³', '55 milhões de m³', '55 millones de m³']],
    ['gas-production', 0.000072, ['72 thousand m³', '72 mil m³', '72 mil m³']],
    [
      'coal-production',
      4_780_000,
      ['4,780 million tonnes', '4.780 milhões de toneladas', '4780 millones de toneladas'],
    ],
    [
      'coal-production',
      5_640,
      ['5.6 million tonnes', '5,6 milhões de toneladas', '5,6 millones de toneladas'],
    ],
    ['coal-production', 310, ['310 thousand tonnes', '310 mil toneladas', '310 mil toneladas']],
    [
      'wheat-production',
      140_100_000,
      ['140 million tonnes', '140 milhões de toneladas', '140 millones de toneladas'],
    ],
    [
      'coffee-production',
      1_200_000,
      ['1.2 million tonnes', '1,2 milhão de toneladas', '1,2 millones de toneladas'],
    ],
    ['rice-production', 310_000, ['310 thousand tonnes', '310 mil toneladas', '310 mil toneladas']],
    ['soybean-production', 2906, ['2,906 tonnes', '2.906 toneladas', '2906 toneladas']],
    ['beef-production', 1.82, ['1.8 tonnes', '1,8 toneladas', '1,8 toneladas']],
    ['gdp', 30.7697e12, ['US$30.8 trillion', 'US$ 30,8 trilhões', 'US$ 30,8 billones']],
    ['gdp', 1.234e12, ['US$1.23 trillion', 'US$ 1,23 trilhão', 'US$ 1,23 billones']],
    ['gdp', 121.4e9, ['US$121 billion', 'US$ 121 bilhões', 'US$ 121 mil millones']],
    ['gdp', 1.2e9, ['US$1.2 billion', 'US$ 1,2 bilhão', 'US$ 1,2 mil millones']],
    ['gdp', 13_964_732, ['US$14 million', 'US$ 14 milhões', 'US$ 14 millones']],
    [
      'air-passengers',
      4_269_000_000,
      ['4.3 billion passengers', '4,3 bilhões de passageiros', '4,3 mil millones de pasajeros'],
    ],
    ['air-passengers', 3510, ['3,510 passengers', '3.510 passageiros', '3510 pasajeros']],
    [
      'gdp-per-capita-ppp',
      25_770.4,
      ['Int$25,770', 'Int$ 25.770', 'Int$ 25.770'],
    ],
    ['electricity-per-person', 3489.2, ['3,489 kWh', '3.489 kWh', '3489 kWh']],
  ])('formats %s of %d in each language', (id, value, texts) => {
    const indicator = findIndicator(id)!;
    const formatted = LANGUAGES.map((messages) =>
      clean(formatWithUnit(messages, indicator, value)),
    );
    expect(formatted).toEqual(texts);
  });

  it('never shows a producer as zero', () => {
    const smallest: [OutputStyle, number][] = [
      ['barrels-a-day', 0.001],
      ['cubic-metres', 0.000001],
      ['coal-tonnes', 0.001],
    ];
    for (const [style, value] of smallest) {
      expect(formatValue(EN, value, style)).toMatch(/^1( thousand)?$/);
    }
    expect(formatValue(EN, 0.12, 'farm-tonnes')).toBe('0.1');
  });

  it('gives a share too small to show as a limit', () => {
    const format = (share: number) =>
      LANGUAGES.map((messages) => clean(formatShare(messages, share)));
    expect(format(4.4966)).toEqual(['4.5%', '4,5%', '4,5 %']);
    expect(format(0.004)).toEqual(['<0.1%', '<0,1%', '<0,1 %']);
  });

  it('shows shares on the scale', () => {
    expect([0.01, 10].map((share) => formatTick(EN, LEVEL.lens, share))).toEqual(['0.01%', '10%']);
    expect(formatTick(EN, CHANGE.lens, 40)).toBe('+40');
  });

  it.each<[OutputStyle, number, number, string[], string[]]>([
    [
      'cubic-metres',
      1113,
      1000,
      ['billion m³', 'bilhões de m³', 'mil millones de m³'],
      ['1,000', '1.000', '1000'],
    ],
    [
      'cubic-metres',
      1.2,
      0.5,
      ['billion m³', 'bilhões de m³', 'mil millones de m³'],
      ['0.5', '0,5', '0,5'],
    ],
    [
      'barrels-a-day',
      13_200,
      5000,
      ['million barrels a day', 'milhões de barris por dia', 'millones de barriles al día'],
      ['5', '5', '5'],
    ],
    [
      'coal-tonnes',
      420,
      250,
      ['thousand tonnes', 'mil toneladas', 'mil toneladas'],
      ['250', '250', '250'],
    ],
    [
      'farm-tonnes',
      140_100_000,
      50_000_000,
      ['million tonnes', 'milhões de toneladas', 'millones de toneladas'],
      ['50', '50', '50'],
    ],
    [
      'us-dollars',
      30.8e12,
      10e12,
      ['US$ trillion', 'US$ trilhões', 'US$ billones'],
      ['10', '10', '10'],
    ],
    [
      'passengers',
      95_600_000,
      50_000_000,
      ['million passengers', 'milhões de passageiros', 'millones de pasajeros'],
      ['50', '50', '50'],
    ],
    [
      'people',
      1_460_000_000,
      500_000_000,
      ['billion people', 'bilhões de pessoas', 'millones de personas'],
      ['0.5', '0,5', '500'],
    ],
    ['coal-tonnes', 0, 0, ['tonnes', 'toneladas', 'toneladas'], ['0', '0', '0']],
  ])('names one unit for an axis of %s up to %d', (style, highest, value, names, texts) => {
    const units = LANGUAGES.map((messages) => getAxisUnit(messages, style, highest));
    expect(units.map(({ name }) => name)).toEqual(names);
    expect(
      LANGUAGES.map((messages, index) => formatAxisValue(messages, value, style, units[index])),
    ).toEqual(texts);
  });

  it('leaves the other axes as they are', () => {
    expect(getAxisUnit(EN, 'percent', 40)).toEqual({ divisor: 1, name: null });
  });

  it('names the states in each language', () => {
    const none = LEVEL.measurements.get('PRT')!;
    expect(LANGUAGES.map((messages) => formatMeasurement(messages, LEVEL.lens, none))).toEqual([
      'None',
      'Sem produção',
      'Sin producción',
    ]);
  });
});

describe('comparison of an output', () => {
  it('shows the amounts with their unit in the label', () => {
    const [level, change] = buildComparison(EN, {
      view: LEVEL,
      codes: ['BRA', 'PRT'],
      changeWindow: 5,
      countryCodes: COUNTRIES,
      source: NO_SOURCE,
    });
    expect(level.label).toBe('Oil production, barrels a day, 2025');
    expect(level.cells.map((cell) => cell?.text)).toEqual(['3.8 million', 'None']);
    expect(change.cells.map((cell) => cell?.text)).toEqual(['+26.7%', 'None']);
  });
});
