import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getDisplayName } from '../data/displayName';
import type { Country, WorldTopology } from '../data/types';
import { LANGUAGE_OPTIONS, type Language } from '../i18n/languages';
import { getMessages } from '../i18n/messages';
import { findIndicator, INDICATORS, SERIES_CODES } from './catalogue';
import { describeLegendHeadline, type HeadlineText } from './headline';
import { buildIndicatorView } from './indicatorView';
import { createChangeLens, createLevelLens, hasChangeMap, hasLevelMap } from './lens';
import { parseSeries } from './parseSeries';
import { createPlaceReader } from './placeReport';
import { WORLD_PLACE, type GroupId } from './places';
import { listPlaceCountries } from './statuses';
import type { ChangeWindow, IndicatorId, IndicatorLens, Series } from './types';

interface Shown {
  id: IndicatorId;
  windowYears?: ChangeWindow;
  year?: string;
  group?: GroupId;
  picked?: readonly string[];
  pressed?: readonly number[];
  language?: Language;
}

type Example = [name: string, shown: Shown, lead: string, detail: string];

const PICKED: readonly string[] = ['BRA', 'ARG', 'AFG'];
const WINDOWS: readonly ChangeWindow[] = [3, 5, 10, 1];

function readData<T>(file: string): T {
  return JSON.parse(readFileSync(`public/data/${file}`, 'utf8'));
}

const countries = readData<WorldTopology>('world.topo.json').objects.countries.geometries.map(
  ({ properties }) => properties as Country,
);
const countryCodes = countries.map(({ iso3 }) => iso3);
const seriesByCode = new Map(
  SERIES_CODES.map((code): [string, Series] => [
    code,
    parseSeries(readData(`indicators/${code}.json`))!,
  ]),
);
const places = createPlaceReader(countries)(seriesByCode)!;

function listLenses(id: IndicatorId): IndicatorLens[] {
  const indicator = findIndicator(id)!;
  const windowYears = WINDOWS.find((years) => indicator.change.thresholds[years]);
  return [
    ...(hasLevelMap(indicator) ? [createLevelLens(indicator)] : []),
    ...(hasChangeMap(indicator) && windowYears ? [createChangeLens(indicator, windowYears)] : []),
  ];
}

function describeShown({
  id,
  windowYears,
  year,
  group,
  picked = [],
  pressed = [],
  language = 'en',
}: Shown): HeadlineText | null {
  const indicator = findIndicator(id)!;
  const lens = windowYears ? createChangeLens(indicator, windowYears) : createLevelLens(indicator);
  const series = seriesByCode.get(indicator.seriesCode)!;
  const view = buildIndicatorView(lens, series, countryCodes, year);
  return describeLegendHeadline(getMessages(language), {
    view,
    group: group ?? null,
    members: group ? listPlaceCountries(indicator, places.places[group], series) : picked,
    pressed,
    report: picked.length > 0 ? null : places.getReport({
      indicator,
      placeId: group ?? WORLD_PLACE,
      windowYears: windowYears ?? 10,
      chosenYear: year ?? null,
    }),
    getName: (iso3) =>
      getDisplayName(language, countries.find((country) => country.iso3 === iso3)!),
  });
}

describe('describeLegendHeadline', () => {
  it.each<Example>([
    [
      'counts a change and its verdicts',
      { id: 'unemployment', windowYears: 3 },
      'Unemployment fell in 121 of 175 countries since 2022.',
      'Clearly better in 72, about the same in 70, worse in 33. 97 of the 175 figures are estimates.',
    ],
    [
      'adds the figure of the group',
      { id: 'unemployment', windowYears: 3, group: 'g20' },
      'Unemployment fell in 12 of the 19 countries of the G20 since 2022.',
      'Clearly better in 9, about the same in 3, worse in 7. As a group: 4.9%, down 0.4 points since 2022. 3 of the 19 figures are estimates.',
    ],
    [
      'names both ends in a past year',
      { id: 'unemployment', windowYears: 3, year: '2022', group: 'g7' },
      'Unemployment fell in 5 of the 7 countries of the G7 from 2019 to 2022.',
      'Clearly better in 3, about the same in 3, worse in 1. As a group: 4.2%, down 0.2 points from 2019 to 2022.',
    ],
    [
      'counts moves without a good direction',
      { id: 'population', windowYears: 3 },
      'The population grew in 173 of 215 countries since 2022.',
      'Clearly up in 160, about the same in 29, down in 26.',
    ],
    [
      'says a tie',
      { id: 'unemployment-quarterly', windowYears: 1, group: 'g7' },
      'Unemployment rose in 3 of the 7 countries of the G7 compared with a year earlier, and fell in as many.',
      'Clearly better in 2, about the same in 3, worse in 2.',
    ],
    [
      'rounds the years of a sparse change',
      { id: 'inequality', windowYears: 3 },
      'The Gini index fell in 59 of 95 countries over about three years.',
      'Clearly better in 55, about the same in 15, worse in 25.',
    ],
    [
      'has the change alone for an index',
      { id: 'real-house-prices', windowYears: 3 },
      'The real price of homes rose in 34 of 57 countries over about three years.',
      'Clearly up in 23, about the same in 16, down in 18.',
    ],
    [
      'counts the countries below the floor',
      { id: 'undernourishment', windowYears: 3 },
      'Undernourishment fell in 55 of 165 countries since 2021.',
      'Clearly better in 49, about the same in 13, worse in 43. 60 were below 2.5% in both years, where a change does not show.',
    ],
    [
      'does not guess a change below the floor',
      { id: 'undernourishment', windowYears: 3, group: 'g7' },
      'Undernourishment was below 2.5% in 2021 and 2024. The source gives no exact figure under that level, so a change would not show.',
      '',
    ],
    [
      'counts the producers of an output',
      { id: 'oil-production', windowYears: 3 },
      'Oil production fell in 57 of 99 producing countries since 2022.',
      'Clearly up in 30, about the same in 15, down in 54.',
    ],
    [
      'starts from the figure of the World',
      { id: 'unemployment' },
      'Unemployment was 5.0% in the World in 2025.',
      'Highest measured: Djibouti, 38.8%. Lowest: Thailand, 0.6%. 92 of the 175 figures are estimates.',
    ],
    [
      'gives the range without a figure for the place',
      { id: 'inequality' },
      'The Gini index was between 23.0 and 54.4 in 126 countries (figures from 2019 to 2025).',
      'Highest: Colombia. Lowest: India.',
    ],
    [
      'says only the highest producer',
      { id: 'oil-production' },
      'Oil production was 84.7 million barrels a day in the World in 2025.',
      'Highest: United States of America, 13.7 million barrels a day.',
    ],
    [
      'counts who grew',
      { id: 'gdp-growth', group: 'g20' },
      'GDP grew in all 19 countries of the G20 in 2025.',
      'The G20: +4.8%. Highest: India, +7.8%. Lowest: Germany, +0.2%.',
    ],
    [
      'counts the side of a balance',
      { id: 'current-account' },
      'The current account was in deficit in 93 of 157 countries in 2025.',
      'The World: +0.3%. Highest: Macao, +39.9%. Lowest: Suriname, −52.7%.',
    ],
    [
      'counts a status',
      { id: 'same-sex-marriage' },
      'Same-sex marriage is legal in 60 of 233 countries and territories.',
      '17.6% of the population of the World lives there.',
    ],
    [
      'says why a status has no share of people',
      { id: 'medical-cannabis' },
      'Medical cannabis is legal by prescription in 49 of 229 countries and territories.',
      'No share for the World: the countries with data hold 81% of the people, and it takes 85%.',
    ],
    [
      'reads one colour of a change',
      { id: 'unemployment', windowYears: 3, pressed: [1] },
      'Unemployment fell by 1 to 2 points in 12 countries since 2022.',
      'Italy, Bosnia and Herzegovina, Croatia, Russia and 8 more. 5 of the 12 figures are estimates.',
    ],
    [
      'reads a colour in a group',
      { id: 'unemployment', windowYears: 3, group: 'g20', pressed: [1] },
      '2 countries of the G20: a fall of 1 to 2 points.',
      'Italy and Russia.',
    ],
    [
      'reads two colours',
      { id: 'unemployment', pressed: [1, 0] },
      '91 countries: below 3%, or 3% to 5%.',
      'Croatia, United Kingdom, Honduras, Switzerland and 87 more. 49 of the 91 figures are estimates.',
    ],
    [
      'reads a colour that no country has',
      { id: 'big-mac-price', windowYears: 3, pressed: [1] },
      '0 countries: a fall of 15 to 30%.',
      '',
    ],
    [
      'says the change of one picked country',
      { id: 'unemployment', windowYears: 3, picked: ['BRA'] },
      'Brazil, −3.4 points since 2022.',
      '',
    ],
    [
      'says the figure of one picked country',
      { id: 'unemployment', picked: ['BRA'] },
      'Brazil, 5.8% in 2025.',
      '',
    ],
    [
      'marks an estimate of one picked country',
      { id: 'unemployment', picked: ['CHN'] },
      'China, 4.7% in 2025, ILO estimate.',
      '',
    ],
    [
      'marks an estimated change of one picked country',
      { id: 'unemployment', windowYears: 3, picked: ['CHN'] },
      'China, −0.3 points since 2022, ILO estimate.',
      '',
    ],
    [
      'says that one picked country has no data',
      { id: 'big-mac-price', picked: ['AFG'] },
      'Afghanistan, no data.',
      '',
    ],
    [
      'counts the picked countries',
      { id: 'unemployment', windowYears: 3, picked: ['BRA', 'ARG', 'MEX'] },
      'Unemployment fell in 2 of the 3 countries since 2022.',
      'Clearly better in 2, worse in 1.',
    ],
    [
      'gives the ends of the picked countries',
      { id: 'unemployment', picked: ['BRA', 'ARG', 'MEX'] },
      'Unemployment was between 2.5% and 7.4% in the 3 countries in 2025.',
      'Highest: Argentina. Lowest: Mexico.',
    ],
    [
      'counts a status among the picked countries',
      { id: 'same-sex-marriage', picked: ['BRA', 'ARG', 'POL'] },
      'Same-sex marriage is legal in 2 of the 3 countries.',
      '',
    ],
    [
      'speaks Portuguese',
      { id: 'unemployment', windowYears: 3, group: 'g20', language: 'pt-BR' },
      'O desemprego caiu em 12 dos 19 países do G20 desde 2022.',
      'Claramente melhor em 9, quase igual em 3, pior em 7. No conjunto: 4,9%, queda de 0,4 ponto desde 2022. 3 dos 19 números são estimativas.',
    ],
    [
      'speaks Spanish',
      { id: 'gdp-growth', group: 'g20', language: 'es' },
      'El PIB creció en los 19 países del G20 en 2025.',
      'G20: +4,8\u00a0%. La más alta: India, +7,8\u00a0%. La más baja: Alemania, +0,2\u00a0%.',
    ],
  ])('%s', (_name, shown, lead, detail) => {
    expect(describeShown(shown)).toEqual({ lead, detail });
  });

  it.each(INDICATORS)('is a whole sentence for $id', ({ id }) => {
    for (const { windowYears } of listLenses(id)) {
      for (const { language } of LANGUAGE_OPTIONS) {
        for (const pressed of [[], [1], [0, 1]]) {
          for (const scope of [{}, { group: 'g7' }, { group: 'africa' }, { picked: PICKED }] as const) {
            const shown = { id, windowYears: windowYears ?? undefined, ...scope, pressed, language };
            const { lead, detail } = describeShown(shown) ?? { lead: '-.', detail: '' };
            expect(lead).toMatch(/^[\p{Lu}\d-].*\.$/u);
            expect(detail).toMatch(/^$|^(eSwatini|[\p{Lu}\d]).*\.$/u);
            expect(`${lead} ${detail}`).not.toMatch(/undefined|null|NaN|\.\.| {2}| ,/);
          }
        }
      }
    }
  });
});
