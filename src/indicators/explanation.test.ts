import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { WorldTopology } from '../data/types';
import { LANGUAGE_OPTIONS, type Language } from '../i18n/languages';
import { getMessages } from '../i18n/messages';
import { findIndicator, INDICATORS } from './catalogue';
import { explainIndicator, getSeriesFacts, type Explanation, type SeriesFacts } from './explanation';
import { buildIndicatorView } from './indicatorView';
import { createLevelLens } from './lens';
import { getCountryCodes } from './neighbours';
import { parseSeries } from './parseSeries';
import type { Indicator, IndicatorId } from './types';

const JOINER = '\u2060';

type ByLanguage = Record<Language, string>;

function readData<T>(file: string): T {
  return JSON.parse(readFileSync(`public/data/${file}`, 'utf8'));
}

const countryCodes = getCountryCodes(readData<WorldTopology>('world.topo.json'));

function getFacts(indicator: Indicator): SeriesFacts {
  const series = parseSeries(readData(`indicators/${indicator.seriesCode}.json`))!;
  const view = buildIndicatorView(createLevelLens(indicator), series, countryCodes);
  return getSeriesFacts(view);
}

function explain(id: IndicatorId, part: 'reading' | 'origin'): ByLanguage {
  const indicator = findIndicator(id)!;
  const facts = getFacts(indicator);
  const texts = LANGUAGE_OPTIONS.map(({ language }): [Language, Explanation[typeof part]] => [
    language,
    explainIndicator(getMessages(language), indicator, facts)[part],
  ]);
  return Object.fromEntries(texts) as ByLanguage;
}

describe('the notice of a source', () => {
  it.each<IndicatorId>(['temperature', 'temperature-against-average'])('ends the origin of %s', (id) => {
    const origin = explain(id, 'origin');
    expect(origin.en).toMatch(
      / Contains modified Copernicus Climate Change Service information 2026\. Neither the European Commission nor ECMWF is responsible for any use made of it\.$/,
    );
    expect(origin['pt-BR']).toMatch(/ Nem a Comissão Europeia nem o ECMWF são responsáveis pelo uso que se faça delas\.$/);
    expect(origin.es).toMatch(/ Ni la Comisión Europea ni el ECMWF son responsables del uso que se haga de ella\.$/);
  });

  it('says in the translations that the BIS did not make them', () => {
    const origin = explain('real-house-prices', 'origin');
    expect(origin.en).toContain('BIS (2026), Selected residential property prices');
    expect(origin['pt-BR']).toMatch(/ não é uma tradução oficial do BIS\.$/);
    expect(origin.es).toMatch(/ no es una traducción oficial del BIS\.$/);
  });

  it('is absent from the other sources', () => {
    expect(explain('life-expectancy', 'origin').en).not.toContain('Copernicus');
  });
});

describe('how to read it', () => {
  it.each<[IndicatorId, ByLanguage]>([
    [
      'life-expectancy',
      {
        en: 'Higher is better. On a change, green is a rise and orange is a fall. On the figure of a year, a darker colour is a higher figure.',
        'pt-BR':
          'Maior é melhor. Em uma variação, verde é alta e laranja é queda. No número de um ano, uma cor mais escura é um número maior.',
        es: 'Mayor es mejor. En una variación, el verde es una subida y el naranja es una bajada. En la cifra de un año, un color más oscuro es una cifra mayor.',
      },
    ],
    [
      'unemployment',
      {
        en: 'Lower is better. On a change, green is a fall and orange is a rise. On the figure of a year, a darker colour is a higher figure.',
        'pt-BR':
          'Menor é melhor. Em uma variação, verde é queda e laranja é alta. No número de um ano, uma cor mais escura é um número maior.',
        es: 'Menor es mejor. En una variación, el verde es una bajada y el naranja es una subida. En la cifra de un año, un color más oscuro es una cifra mayor.',
      },
    ],
    [
      'fertility',
      {
        en: 'Neither side is better. On a change, ochre is a rise and blue is a fall. On the figure of a year, a darker colour is a higher figure.',
        'pt-BR':
          'Nenhum dos lados é melhor. Em uma variação, ocre é alta e azul é queda. No número de um ano, uma cor mais escura é um número maior.',
        es: 'Ninguno de los lados es mejor. En una variación, el ocre es una subida y el azul es una bajada. En la cifra de un año, un color más oscuro es una cifra mayor.',
      },
    ],
    [
      'oil-production',
      {
        en: 'Neither side is better. On a change, ochre is a rise and blue is a fall, in %. On the figure of a year, the colour is the share of world output: the darker, the larger the share.',
        'pt-BR':
          'Nenhum dos lados é melhor. Em uma variação, ocre é alta e azul é queda, em %. No número de um ano, a cor é a parcela da produção mundial: quanto mais escura, maior a parcela.',
        es: 'Ninguno de los lados es mejor. En una variación, el ocre es una subida y el azul es una bajada, en %. En la cifra de un año, el color es la cuota de la producción mundial: cuanto más oscuro, mayor la cuota.',
      },
    ],
    [
      'gdp',
      {
        en: 'Neither side is better. On a change, ochre is a rise and blue is a fall, in %. On the figure of a year, the colour is the share of the world total: the darker, the larger the share.',
        'pt-BR':
          'Nenhum dos lados é melhor. Em uma variação, ocre é alta e azul é queda, em %. No número de um ano, a cor é a parcela do total mundial: quanto mais escura, maior a parcela.',
        es: 'Ninguno de los lados es mejor. En una variación, el ocre es una subida y el azul es una bajada, en %. En la cifra de un año, el color es la cuota del total mundial: cuanto más oscuro, mayor la cuota.',
      },
    ],
    [
      'temperature-against-average',
      {
        en: 'Neither side is better. The colours have two sides: blue (colder) and ochre (warmer).',
        'pt-BR': 'Nenhum dos lados é melhor. As cores têm dois lados: azul (mais frio) e ocre (mais quente).',
        es: 'Ninguno de los lados es mejor. Los colores tienen dos lados: azul (más frío) y ocre (más cálido).',
      },
    ],
    [
      'real-house-prices',
      {
        en: 'Neither side is better. Ochre is a rise and blue is a fall, in %. There is no map of the figure itself: every country is at 100 in the same year, so the index cannot say which one is higher.',
        'pt-BR':
          'Nenhum dos lados é melhor. Ocre é alta e azul é queda, em %. Não há mapa do número em si: todos os países estão em 100 no mesmo ano, e o índice não diz qual deles é maior.',
        es: 'Ninguno de los lados es mejor. El ocre es una subida y el azul es una bajada, en %. No hay mapa de la cifra en sí: todos los países están en 100 en el mismo año, y el índice no dice cuál es mayor.',
      },
    ],
    [
      'house-prices-to-income',
      {
        en: "Lower is better. A fall means that homes got cheaper against incomes. Calling that better is this app's reading, not the OECD's. Green is a fall and orange is a rise, in %. There is no map of the figure itself: every country is at 100 in the same year, so the index cannot say which one is higher.",
        'pt-BR':
          'Menor é melhor. Uma queda quer dizer que os imóveis ficaram mais baratos frente à renda. Chamar isso de melhor é uma leitura deste app, não da OCDE. Verde é queda e laranja é alta, em %. Não há mapa do número em si: todos os países estão em 100 no mesmo ano, e o índice não diz qual deles é maior.',
        es: 'Menor es mejor. Una bajada quiere decir que la vivienda se abarató frente a los ingresos. Llamar a eso mejor es una lectura de esta app, no de la OCDE. El verde es una bajada y el naranja es una subida, en %. No hay mapa de la cifra en sí: todos los países están en 100 en el mismo año, y el índice no dice cuál es mayor.',
      },
    ],
    [
      'public-employees',
      {
        en: 'Neither side is better. A darker colour is a higher figure.',
        'pt-BR': 'Nenhum dos lados é melhor. Uma cor mais escura é um número maior.',
        es: 'Ninguno de los lados es mejor. Un color más oscuro es una cifra mayor.',
      },
    ],
    [
      'current-account',
      {
        en: 'Neither side is better. On a change, ochre is a rise and blue is a fall. On the figure of a year, the colours have two sides: blue (deficit) and ochre (surplus).',
        'pt-BR':
          'Nenhum dos lados é melhor. Em uma variação, ocre é alta e azul é queda. No número de um ano, as cores têm dois lados: azul (déficit) e ocre (superávit).',
        es: 'Ninguno de los lados es mejor. En una variación, el ocre es una subida y el azul es una bajada. En la cifra de un año, los colores tienen dos lados: azul (déficit) y ocre (superávit).',
      },
    ],
    [
      'net-migration',
      {
        en: 'Neither side is better. On a change, ochre is a rise and blue is a fall. On the figure of a year, the colours have two sides: blue (more leaving) and ochre (more arriving).',
        'pt-BR':
          'Nenhum dos lados é melhor. Em uma variação, ocre é alta e azul é queda. No número de um ano, as cores têm dois lados: azul (mais saídas) e ocre (mais chegadas).',
        es: 'Ninguno de los lados es mejor. En una variación, el ocre es una subida y el azul es una bajada. En la cifra de un año, los colores tienen dos lados: azul (más salidas) y ocre (más llegadas).',
      },
    ],
    [
      'gdp-growth',
      {
        en: 'Higher is better. On a change, green is a rise and orange is a fall. On the figure of a year, the colours have two sides: orange (shrinking) and green (growing).',
        'pt-BR':
          'Maior é melhor. Em uma variação, verde é alta e laranja é queda. No número de um ano, as cores têm dois lados: laranja (em retração) e verde (em crescimento).',
        es: 'Mayor es mejor. En una variación, el verde es una subida y el naranja es una bajada. En la cifra de un año, los colores tienen dos lados: naranja (en contracción) y verde (en crecimiento).',
      },
    ],
    [
      'undernourishment',
      {
        en: 'Lower is better. On a change, green is a fall and orange is a rise. On the figure of a year, a darker colour is a higher figure. Countries below 2.5% show <2.5%, because the source gives no exact figure there. On a change, those below it in both years have a pale colour of their own.',
        'pt-BR':
          'Menor é melhor. Em uma variação, verde é queda e laranja é alta. No número de um ano, uma cor mais escura é um número maior. Países abaixo de 2,5% aparecem como <2,5%, porque a fonte não dá o número exato. Em uma variação, os que estão abaixo nos dois anos têm uma cor clara própria.',
        es: 'Menor es mejor. En una variación, el verde es una bajada y el naranja es una subida. En la cifra de un año, un color más oscuro es una cifra mayor. Los países por debajo del 2,5 % aparecen como <2,5 %, porque la fuente no da la cifra exacta. En una variación, los que están por debajo en ambos años tienen un color claro propio.',
      },
    ],
  ])('%s', (id, texts) => {
    expect(explain(id, 'reading')).toEqual(texts);
  });
});

describe('where it comes from', () => {
  it.each<[IndicatorId, ByLanguage]>([
    [
      'unemployment',
      {
        en: 'ILO modelled estimates. One figure a year, 2000 to 2025. The latest map has figures for 175 countries. The source last updated them in December 2026.',
        'pt-BR':
          'Estimativas modeladas da OIT. Um número por ano, de 2000 a 2025. O mapa mais recente tem números de 175 países. A fonte os atualizou pela última vez em dezembro de 2026.',
        es: 'Estimaciones modeladas de la OIT. Una cifra al año, de 2000 a 2025. El mapa más reciente tiene cifras de 175 países. La fuente las actualizó por última vez en diciembre de 2026.',
      },
    ],
    [
      'overweight',
      {
        en: 'WHO Global Health Observatory, via World Bank. One figure a year, 2000 to 2022. The latest map has figures for 196 countries. The source last updated them in July 2026.',
        'pt-BR':
          'Global Health Observatory da OMS, via Banco Mundial. Um número por ano, de 2000 a 2022. O mapa mais recente tem números de 196 países. A fonte os atualizou pela última vez em julho de 2026.',
        es: 'Global Health Observatory de la OMS, vía Banco Mundial. Una cifra al año, de 2000 a 2022. El mapa más reciente tiene cifras de 196 países. La fuente las actualizó por última vez en julio de 2026.',
      },
    ],
    [
      'homicide-rate',
      {
        en: 'UN Office on Drugs and Crime (UNODC), via World Bank. Figures since 2000, but not every year in every country. The latest map has figures for 136 countries, from 2020 to 2023. The source last updated them in December 2026.',
        'pt-BR':
          'Escritório da ONU sobre Drogas e Crime (UNODC), via Banco Mundial. Números desde 2000, mas não todo ano em todos os países. O mapa mais recente tem números de 136 países, de 2020 a 2023. A fonte os atualizou pela última vez em dezembro de 2026.',
        es: 'Oficina de la ONU contra la Droga y el Delito (UNODC), vía Banco Mundial. Cifras desde 2000, pero no todos los años en todos los países. El mapa más reciente tiene cifras de 136 países, de 2020 a 2023. La fuente las actualizó por última vez en diciembre de 2026.',
      },
    ],
    [
      'electric-car-sales',
      {
        en: 'Ember (2026), Monthly EV sales, ember-energy.org. Figures since 2005, but not every year in every country. The latest map has figures for 59 countries, in 2025. The source last updated them in December 2026.',
        'pt-BR':
          'Ember (2026), Monthly EV sales, ember-energy.org. Números desde 2005, mas não todo ano em todos os países. O mapa mais recente tem números de 59 países, em 2025. A fonte os atualizou pela última vez em dezembro de 2026.',
        es: 'Ember (2026), Monthly EV sales, ember-energy.org. Cifras desde 2005, pero no todos los años en todos los países. El mapa más reciente tiene cifras de 59 países, en 2025. La fuente las actualizó por última vez en diciembre de 2026.',
      },
    ],
    [
      'unemployment-quarterly',
      {
        en: `ILOSTAT, national quarterly figures. One figure a quarter, from 2015-${JOINER}Q1. The latest map has figures for 83 countries, from 2025-${JOINER}Q4 to 2026-${JOINER}Q3. The source last updated them in December 2026.`,
        'pt-BR':
          `ILOSTAT (OIT), dados trimestrais nacionais. Um número por trimestre, desde 2015-${JOINER}T1. O mapa mais recente tem números de 83 países, de 2025-${JOINER}T4 a 2026-${JOINER}T3. A fonte os atualizou pela última vez em dezembro de 2026.`,
        es: `ILOSTAT (OIT), datos trimestrales nacionales. Una cifra por trimestre, desde 2015-${JOINER}T1. El mapa más reciente tiene cifras de 83 países, de 2025-${JOINER}T4 a 2026-${JOINER}T3. La fuente las actualizó por última vez en diciembre de 2026.`,
      },
    ],
    [
      'big-mac-price',
      {
        en: 'The Economist, Big Mac index, CC BY 4.0. Figures since 2000, but not every year in every country. The latest map has figures for 54 countries, from 2024 to 2025, with the euro area counted once. The source last updated them in July 2025.',
        'pt-BR':
          'The Economist, índice Big Mac, CC BY 4.0. Números desde 2000, mas não todo ano em todos os países. O mapa mais recente tem números de 54 países, de 2024 a 2025, com a zona do euro contada uma vez. A fonte os atualizou pela última vez em julho de 2025.',
        es: 'The Economist, índice Big Mac, CC BY 4.0. Cifras desde 2000, pero no todos los años en todos los países. El mapa más reciente tiene cifras de 54 países, de 2024 a 2025, con la zona del euro contada una vez. La fuente las actualizó por última vez en julio de 2025.',
      },
    ],
  ])('%s', (id, texts) => {
    expect(explain(id, 'origin')).toEqual(texts);
  });

  it.each(INDICATORS)('is complete for $id', (indicator) => {
    const facts = getFacts(indicator);
    for (const { language } of LANGUAGE_OPTIONS) {
      const { origin } = explainIndicator(getMessages(language), indicator, facts);
      expect(origin).toMatch(/^\p{Lu}.*\.$/u);
      expect(origin).not.toMatch(/undefined|null|NaN|\.\.|  /);
      expect(origin).toContain(`${facts.countryCount} `);
    }
  });

  it('waits for the file and gives the other parts meanwhile', () => {
    const { origin, reading, measures } = explainIndicator(
      getMessages('en'),
      findIndicator('gdp')!,
      null,
    );
    expect(origin).toBeNull();
    expect([reading, measures].every((text) => text.length > 0)).toBe(true);
  });
});
