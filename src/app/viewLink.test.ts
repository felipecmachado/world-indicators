import { describe, expect, it } from 'vitest';
import {
  CHANGE_WINDOWS,
  createChangeLens,
  createLevelLens,
  hasChangeMap,
  hasLevelMap,
  INDICATORS,
  LINE_SETS,
  PLACE_IDS,
  POWER_IDS,
  REPORT_GROUPS,
  isReportFilter,
  type IndicatorId,
  type IndicatorLens,
} from '../indicators';
import { OPENING_REPORT, type ReportChoice } from './reportChoice';
import { OPENING_VIEW, resolveView } from './viewChoice';
import {
  formatReportLink,
  formatViewLink,
  parseReportLink,
  parseViewLink,
  type LinkedView,
} from './viewLink';

const RESERVED = /^(settings|sidebar|customize|upgrade|downloads|comment-)/;

const LENSES: IndicatorLens[] = INDICATORS.flatMap((indicator) => [
  createLevelLens(indicator),
  ...CHANGE_WINDOWS.filter((window) => indicator.change.thresholds[window]).map((window) =>
    createChangeLens(indicator, window),
  ),
]);

type PanelPart = Omit<LinkedView, 'lens' | 'pastYear'>;

interface LinkCase extends LinkedView {
  link: string;
}

const NO_PANEL: PanelPart = {
  iso3: null,
  panel: null,
  isFullPage: false,
  changeWindow: 3,
  compared: [],
  place: null,
};
const TEN = ['BRA', 'ARG', 'MEX', 'CHL', 'PER', 'BOL', 'URY', 'PRY', 'COL', 'ECU'];
const PANELS: PanelPart[] = [
  NO_PANEL,
  { ...NO_PANEL, iso3: 'BRA' },
  { ...NO_PANEL, panel: 'ledger' },
  { ...NO_PANEL, iso3: 'BRA', panel: 'ledger' },
  { ...NO_PANEL, panel: 'compare' },
  { ...NO_PANEL, panel: 'compare', compared: ['BRA'] },
  { ...NO_PANEL, panel: 'compare', compared: TEN },
  { ...NO_PANEL, panel: 'ledger', isFullPage: true },
  { ...NO_PANEL, iso3: 'BRA', panel: 'ledger', isFullPage: true },
  { ...NO_PANEL, panel: 'compare', isFullPage: true },
  { ...NO_PANEL, panel: 'compare', isFullPage: true, compared: TEN },
  { ...NO_PANEL, place: 'world' },
  { ...NO_PANEL, place: 'g20' },
  { ...NO_PANEL, place: 'eu', iso3: 'BRA' },
  { ...NO_PANEL, place: 'africa', panel: 'ledger' },
  { ...NO_PANEL, place: 'oceania', panel: 'ledger', isFullPage: true },
  { ...NO_PANEL, place: 'brics', panel: 'compare', compared: ['BRA', 'IND'] },
  { ...NO_PANEL, place: 'greatpowers' },
  { ...NO_PANEL, place: 'middlepowers', iso3: 'CAN' },
  { ...NO_PANEL, place: 'emergingpowers', panel: 'ledger' },
];

const LINKS: LinkCase[] = LENSES.flatMap((lens) =>
  [null, 2019].flatMap((pastYear) =>
    PANELS.map((panel) => ({
      link: formatViewLink({ lens, pastYear, ...panel }),
      lens,
      pastYear,
      ...panel,
    })),
  ),
);

describe('formatViewLink', () => {
  it('leaves out the defaults', () => {
    const [unemployment] = INDICATORS;
    const level = createLevelLens(unemployment);
    const change = createChangeLens(unemployment, 3);
    expect(formatViewLink({ lens: level, pastYear: null, ...NO_PANEL })).toBe('unemployment');
    expect(formatViewLink({ lens: change, pastYear: 2019, ...NO_PANEL, iso3: 'BRA' })).toBe(
      'unemployment-change-3y-2019-bra',
    );
  });

  it('names the open panel after the view', () => {
    const lens = createChangeLens(INDICATORS[0], 3);
    const view: LinkedView = { lens, pastYear: null, ...NO_PANEL };
    expect(formatViewLink({ ...view, panel: 'ledger' })).toBe('unemployment-change-3y-ledger');
    expect(formatViewLink({ ...view, panel: 'compare', compared: ['BRA', 'ARG', 'MEX'] })).toBe(
      'unemployment-change-3y-vs-bra-arg-mex',
    );
  });

  it('ends with a word of its own when the panel fills the page', () => {
    const view: LinkedView = {
      lens: createLevelLens(INDICATORS[0]),
      pastYear: null,
      ...NO_PANEL,
      isFullPage: true,
    };
    expect(formatViewLink({ ...view, iso3: 'BRA', panel: 'ledger' })).toBe(
      'unemployment-bra-ledger-full',
    );
    expect(formatViewLink({ ...view, panel: 'compare', compared: ['BRA', 'ARG'] })).toBe(
      'unemployment-vs-bra-arg-full',
    );
  });

  it('keeps the window of the change column when a level is compared', () => {
    const view: LinkedView = {
      lens: createLevelLens(INDICATORS[0]),
      pastYear: null,
      ...NO_PANEL,
      changeWindow: 10,
    };
    const link = formatViewLink({ ...view, panel: 'compare', compared: ['BRA'] });
    expect(link).toBe('unemployment-10y-vs-bra');
    expect(parseViewLink(link)).toMatchObject({ mode: 'level', windowYears: 10, compared: ['BRA'] });
    expect(formatViewLink(view)).toBe('unemployment');
  });

  it('names the place before the country and the panel', () => {
    const view: LinkedView = {
      lens: createChangeLens(INDICATORS[0], 5),
      pastYear: 2019,
      ...NO_PANEL,
      place: 'g20',
    };
    expect(formatViewLink(view)).toBe('unemployment-change-5y-2019-g20');
    expect(formatViewLink({ ...view, iso3: 'BRA' })).toBe('unemployment-change-5y-2019-g20-bra');
    expect(formatViewLink({ ...view, panel: 'ledger' })).toBe(
      'unemployment-change-5y-2019-g20-ledger',
    );
  });

  it('keeps the window of a place on a level', () => {
    const view: LinkedView = {
      lens: createLevelLens(INDICATORS[0]),
      pastYear: null,
      ...NO_PANEL,
      place: 'world',
    };
    expect(formatViewLink(view)).toBe('unemployment-world');
    expect(formatViewLink({ ...view, changeWindow: 10 })).toBe('unemployment-10y-world');
    expect(parseViewLink('unemployment-10y-world')).toMatchObject({
      mode: 'level',
      windowYears: 10,
      place: 'world',
      isPlaceOpen: true,
    });
  });

  it('gives every view its own link', () => {
    expect(new Set(LINKS.map(({ link }) => link)).size).toBe(LINKS.length);
  });
});

describe('parseViewLink', () => {
  it.each(INDICATORS)('restores every link of $id', (indicator) => {
    const windows = CHANGE_WINDOWS.filter((window) => indicator.change.thresholds[window]);
    const links = LINKS.filter(({ lens }) => lens.indicator === indicator);
    expect(links).toHaveLength((1 + windows.length) * 2 * PANELS.length);
    for (const linked of links) {
      const { link, lens, pastYear, iso3, panel, isFullPage, compared, place } = linked;
      const choice = parseViewLink(link);
      const resolved = resolveView(choice, { years: { first: 2000, last: 2025 }, windows });
      const isShown = lens.windowYears === null ? hasLevelMap(indicator) : hasChangeMap(indicator);
      const other = hasLevelMap(indicator)
        ? createLevelLens(indicator)
        : createChangeLens(indicator, OPENING_VIEW.windowYears);
      expect(resolved.lens, link).toEqual(isShown ? lens : other);
      expect(choice, link).toMatchObject({
        year: pastYear,
        iso3,
        panel,
        isFullPage,
        compared,
        place: place ?? 'world',
        isPlaceOpen: place !== null && panel !== 'compare',
      });
      expect(link).toMatch(/^[a-z0-9-]+$/);
      expect(link).not.toMatch(RESERVED);
    }
  });

  it('opens the level of an indicator without a change map when a link asks for its change', () => {
    const choice = parseViewLink('temperature-against-average-change-5y');
    const coverage = { years: { first: 2000, last: 2025 }, windows: CHANGE_WINDOWS };
    expect(choice).toMatchObject({ mode: 'change', windowYears: 5 });
    expect(resolveView(choice, coverage)).toMatchObject({
      lens: { indicator: { id: 'temperature-against-average' }, windowYears: null },
      changeWindow: 5,
    });
  });

  it('opens the first view without a link or with an unknown indicator', () => {
    expect(parseViewLink('')).toEqual(OPENING_VIEW);
    expect(parseViewLink('nonsense')).toEqual(OPENING_VIEW);
    expect(parseViewLink('%F0%9F%92%A5/x=1')).toEqual(OPENING_VIEW);
    expect(parseViewLink('nonsense-5y-2010-bra')).toEqual({
      ...OPENING_VIEW,
      windowYears: 5,
      year: 2010,
      iso3: 'BRA',
    });
  });

  it('ignores the parts it does not know', () => {
    expect(parseViewLink('poverty-chnge-7y-1850-brazil')).toMatchObject({
      indicator: { id: 'poverty' },
      mode: 'level',
      year: null,
      iso3: null,
    });
    expect(parseViewLink('povertys-bra').indicator).toBe(OPENING_VIEW.indicator);
  });

  it.each<[string, string, string | null]>([
    ['youth-unemployment', 'youth-unemployment', null],
    ['gdp-bra', 'gdp', 'BRA'],
    ['gdp-per', 'gdp', 'PER'],
    ['gdp-growth-bra', 'gdp-growth', 'BRA'],
    ['gdp-per-capita-ppp-change-5y-per', 'gdp-per-capita-ppp', 'PER'],
    ['women-in-labour-force-change-3y-swe', 'women-in-labour-force', 'SWE'],
    ['women-in-parliament-2019-rwa', 'women-in-parliament', 'RWA'],
    ['aged-65-and-over-and', 'aged-65-and-over', 'AND'],
    ['co2-per-person-per', 'co2-per-person', 'PER'],
    ['infant-mortality-change-10y', 'infant-mortality', null],
    ['health-spending-change-5y-fra', 'health-spending', 'FRA'],
    ['internet-users-usa', 'internet-users', 'USA'],
    ['oil-production-2004', 'oil-production', null],
    ['oil-production-change-5y-bra', 'oil-production', 'BRA'],
    ['coal-production-change-10y-2015-pol', 'coal-production', 'POL'],
    ['gas-production-ledger', 'gas-production', null],
    ['electricity-per-person-per', 'electricity-per-person', 'PER'],
    ['population-growth-change-3y-jpn', 'population-growth', 'JPN'],
    ['wheat-production-2010', 'wheat-production', null],
    ['rice-production-change-3y-ind', 'rice-production', 'IND'],
    ['soybean-production-bra', 'soybean-production', 'BRA'],
    ['coffee-production-ledger', 'coffee-production', null],
    ['beef-production-change-10y-2015-ury', 'beef-production', 'URY'],
    ['population-bra', 'population', 'BRA'],
    ['population-density-change-5y-sgp', 'population-density', 'SGP'],
    ['aged-0-to-14-ner', 'aged-0-to-14', 'NER'],
    ['aged-0-to-14-change-10y-2015-ner', 'aged-0-to-14', 'NER'],
    ['out-of-pocket-health-spending-2019-per', 'out-of-pocket-health-spending', 'PER'],
    ['net-migration-change-1y-ukr', 'net-migration', 'UKR'],
    ['co2-emissions-change-5y-chn', 'co2-emissions', 'CHN'],
    ['co2-emissions-per', 'co2-emissions', 'PER'],
    ['greenhouse-gases-per-person-per', 'greenhouse-gases-per-person', 'PER'],
    ['electricity-access-change-10y-ken', 'electricity-access', 'KEN'],
    ['agricultural-land-and', 'agricultural-land', 'AND'],
    ['working-age-population-2010-jpn', 'working-age-population', 'JPN'],
    ['old-age-dependency-change-10y-2015-jpn', 'old-age-dependency', 'JPN'],
    ['mobile-subscriptions-vs-bra', 'mobile-subscriptions', null],
    ['big-mac-price', 'big-mac-price', null],
    ['big-mac-price-mac', 'big-mac-price', 'MAC'],
    ['big-mac-price-change-5y-2015-per', 'big-mac-price', 'PER'],
    ['big-macs-per-gdp-per-person', 'big-macs-per-gdp-per-person', null],
    ['big-macs-per-gdp-per-person-per', 'big-macs-per-gdp-per-person', 'PER'],
    ['big-macs-per-gdp-per-person-change-10y-ledger', 'big-macs-per-gdp-per-person', null],
  ])('tells the name of the indicator from the country in %s', (link, id, iso3) => {
    expect(parseViewLink(link)).toMatchObject({ indicator: { id }, iso3 });
  });

  it('reads the panel after the view', () => {
    expect(parseViewLink('unemployment-change-5y-2019-bra-vs-arg-chl-panel-ranking')).toMatchObject({
      windowYears: 5,
      year: 2019,
      iso3: null,
      panel: 'compare',
      compared: ['BRA', 'ARG', 'CHL'],
    });
    expect(parseViewLink('poverty-bra-panel-ranking')).toMatchObject({ iso3: 'BRA', panel: null });
  });

  it('compares each country once and at most ten', () => {
    const link = `poverty-vs-bra-brazil-${TEN.join('-').toLowerCase()}-ven-full`;
    expect(parseViewLink(link)).toMatchObject({ compared: TEN, isFullPage: true });
  });

  it('fills the page only with an open panel', () => {
    expect(parseViewLink('poverty-full')).toMatchObject({ panel: null, isFullPage: false });
    expect(parseViewLink('poverty-vs-bra-panel-full')).toMatchObject({
      compared: ['BRA'],
      isFullPage: false,
    });
  });
});

describe('the words for the lists of powers', () => {
  it.each(POWER_IDS)('open %s on the map', (place) => {
    expect(parseViewLink(`life-expectancy-level-${place}`)).toMatchObject({
      indicator: { id: 'life-expectancy' },
      mode: 'level',
      iso3: null,
      place,
      isPlaceOpen: true,
    });
  });

  it('are in no indicator and no filter of the report', () => {
    const words = [...INDICATORS, ...REPORT_GROUPS].flatMap(({ id }) => id.split('-'));
    expect(POWER_IDS.filter((place) => words.includes(place))).toEqual([]);
  });
});

describe('the links of the report', () => {
  const FILTERS = REPORT_GROUPS.map(({ id }) => id).filter(isReportFilter);
  const formatLink = (report: ReportChoice) => formatReportLink(report, INDICATORS[0]);
  const REPORTS: ReportChoice[] = CHANGE_WINDOWS.flatMap((windowYears) =>
    FILTERS.flatMap((filter) => [
      { ...OPENING_REPORT, view: 'groups' as const, windowYears, filter },
      ...PLACE_IDS.map((place) => ({ ...OPENING_REPORT, place, windowYears, filter })),
    ]),
  );

  it.each<[string, Partial<ReportChoice>]>([
    ['report-world-10y', {}],
    ['report-g20-3y', { place: 'g20', windowYears: 3 }],
    ['report-eu-5y-climate-and-energy', { place: 'eu', windowYears: 5, filter: 'climate-and-energy' }],
    ['report-greatpowers-10y', { place: 'greatpowers' }],
    ['report-middlepowers-3y', { place: 'middlepowers', windowYears: 3 }],
    ['report-emergingpowers-10y-work', { place: 'emergingpowers', filter: 'work' }],
    ['groups-10y-full', { view: 'groups' }],
    ['groups-1y-cost-of-living-full', { view: 'groups', windowYears: 1, filter: 'cost-of-living' }],
  ])('writes and reads %s', (link, choice) => {
    const report = { ...OPENING_REPORT, ...choice };
    expect(formatReportLink(report, INDICATORS[0])).toBe(link);
    expect(parseReportLink(link)).toEqual(report);
  });

  it('comes back the same for every place, window and filter', () => {
    expect(REPORTS.map(formatLink).map(parseReportLink)).toEqual(REPORTS);
  });

  it('has one address for each report, safe to share', () => {
    const links = REPORTS.map(formatLink);
    expect(new Set(links).size).toBe(REPORTS.length);
    expect(links.filter((link) => !/^[a-z0-9-]+$/.test(link) || RESERVED.test(link))).toEqual([]);
  });

  it('fills in what a shorter link leaves out', () => {
    expect(parseReportLink('report')).toEqual(OPENING_REPORT);
    expect(parseReportLink('REPORT-Africa-7y-nothing')).toEqual({ ...OPENING_REPORT, place: 'africa' });
    expect(parseReportLink('groups')).toEqual({ ...OPENING_REPORT, view: 'groups' });
    expect(parseReportLink('groups-greatpowers-10y-full')).toEqual({
      ...OPENING_REPORT,
      view: 'groups',
    });
  });

  it.each<[string, IndicatorId, Partial<ReportChoice>]>([
    ['everywhere-unemployment-10y', 'unemployment', {}],
    ['everywhere-gdp-per-capita-3y-powers', 'gdp-per-capita', { windowYears: 3, lineSet: 'powers' }],
    ['everywhere-inequality-10y-none', 'inequality', { lineSet: 'none' }],
  ])('writes and reads %s, with its indicator', (link, id, choice) => {
    const report: ReportChoice = { ...OPENING_REPORT, view: 'indicator', ...choice };
    const { indicator } = parseViewLink(link);
    expect(indicator.id).toBe(id);
    expect(formatReportLink(report, indicator)).toBe(link);
    expect(parseReportLink(link)).toEqual(report);
  });

  it('comes back the same for every indicator, window and set of lines', () => {
    const report: ReportChoice = { ...OPENING_REPORT, view: 'indicator' };
    const links = INDICATORS.flatMap((indicator) =>
      CHANGE_WINDOWS.flatMap((windowYears) =>
        LINE_SETS.map((lineSet) => formatReportLink({ ...report, windowYears, lineSet }, indicator)),
      ),
    );
    const reopened = links.map((link) =>
      formatReportLink(parseReportLink(link) as ReportChoice, parseViewLink(link).indicator),
    );
    expect(reopened).toEqual(links);
    expect(links.filter((link) => !/^[a-z0-9-]+$/.test(link) || RESERVED.test(link))).toEqual([]);
    expect(parseReportLink('everywhere-nothing')).toEqual(report);
  });

  it('is told apart from the links of the map', () => {
    expect(INDICATORS.map(({ id }) => parseReportLink(id)).filter(Boolean)).toEqual([]);
    expect(parseReportLink('')).toBeNull();
    expect(parseViewLink('report-g20-3y')).toBe(OPENING_VIEW);
  });
});
