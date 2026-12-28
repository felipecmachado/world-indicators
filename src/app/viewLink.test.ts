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
  type PeerListId,
  type PlaceId,
} from '../indicators';
import type { PageList } from './pageList';
import { OPENING_REPORT, type ReportChoice } from './reportChoice';
import {
  OPENING_VIEW,
  resolveView,
  VIEW_NAMES,
  type ViewChoice,
  type ViewName,
} from './viewChoice';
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

type ViewPart = Omit<LinkedView, 'lens' | 'pastYear'>;

interface LinkCase extends LinkedView {
  link: string;
}

type OldPanel = 'ledger' | 'compare' | null;

interface OldPart {
  place: PlaceId | null;
  iso3: string | null;
  panel: OldPanel;
  compared: readonly string[];
  isFullPage: boolean;
}

const PLAIN: ViewPart = {
  view: 'map',
  iso3: null,
  changeWindow: 3,
  compared: [],
  place: null,
  lineSet: 'regions',
  pageList: null,
};
const TEN = ['BRA', 'ARG', 'MEX', 'CHL', 'PER', 'BOL', 'URY', 'PRY', 'COL', 'ECU'];
const SCOPES: Partial<ViewPart>[] = [
  {},
  { iso3: 'BRA' },
  { place: 'world' },
  { place: 'g20' },
  { place: 'eu', iso3: 'BRA' },
  { place: 'greatpowers' },
  { compared: ['BRA'] },
  { compared: ['BRA', 'IND'], iso3: 'CAN' },
  { compared: TEN },
  { compared: ['PER'], place: 'world' },
];
const VIEWS: ViewPart[] = [
  ...VIEW_NAMES.flatMap((view) => SCOPES.map((scope) => ({ ...PLAIN, ...scope, view }))),
  { ...PLAIN, view: 'time', lineSet: 'blocs' },
  { ...PLAIN, view: 'time', lineSet: 'none', place: 'world' },
  { ...PLAIN, view: 'summary', lineSet: 'powers' },
  { ...PLAIN, view: 'summary', lineSet: 'none', iso3: 'BRA' },
];

const LINKS: LinkCase[] = LENSES.flatMap((lens) =>
  [null, 2019].flatMap((pastYear) =>
    VIEWS.map((view) => ({
      link: formatViewLink({ lens, pastYear, ...view }),
      lens,
      pastYear,
      ...view,
    })),
  ),
);

const NO_PANEL: OldPart = { place: null, iso3: null, panel: null, compared: [], isFullPage: false };
const OLD_PARTS: OldPart[] = [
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
  { ...NO_PANEL, panel: 'compare', compared: TEN, isFullPage: true },
  { ...NO_PANEL, place: 'world' },
  { ...NO_PANEL, place: 'g20' },
  { ...NO_PANEL, place: 'eu', iso3: 'BRA' },
  { ...NO_PANEL, place: 'africa', panel: 'ledger' },
  { ...NO_PANEL, place: 'oceania', panel: 'ledger', isFullPage: true },
  { ...NO_PANEL, place: 'brics', panel: 'compare', compared: ['BRA', 'IND'] },
  { ...NO_PANEL, place: 'middlepowers', iso3: 'CAN' },
  { ...NO_PANEL, place: 'emergingpowers', panel: 'ledger' },
];
const OLD_VIEWS: Record<Exclude<OldPanel, null>, ViewName> = { ledger: 'ranking', compare: 'time' };

function formatOldLink(lens: IndicatorLens, pastYear: number | null, part: OldPart): string {
  const { place, iso3, panel, compared, isFullPage } = part;
  const words = [
    lens.indicator.id,
    lens.windowYears !== null && `change-${lens.windowYears}y`,
    pastYear !== null && `${pastYear}`,
    place,
    iso3?.toLowerCase(),
    panel === 'ledger' && 'ledger',
    ...(panel === 'compare' ? ['vs', ...compared.map((code) => code.toLowerCase())] : []),
    isFullPage && 'full',
  ];
  return words.filter(Boolean).join('-');
}

describe('formatViewLink', () => {
  const [unemployment] = INDICATORS;
  const level = createLevelLens(unemployment);
  const change = createChangeLens(unemployment, 3);

  it('leaves out the defaults', () => {
    expect(formatViewLink({ lens: level, pastYear: null, ...PLAIN })).toBe('unemployment');
    expect(formatViewLink({ lens: change, pastYear: 2019, ...PLAIN, iso3: 'BRA' })).toBe(
      'unemployment-change-3y-2019-bra',
    );
  });

  it('names the view after the place and the country, and the picked countries last', () => {
    const linked: LinkedView = { lens: change, pastYear: 2019, ...PLAIN, view: 'ranking' };
    expect(formatViewLink(linked)).toBe('unemployment-change-3y-2019-ranking');
    expect(formatViewLink({ ...linked, place: 'g20', iso3: 'BRA' })).toBe(
      'unemployment-change-3y-2019-g20-bra-ranking',
    );
    expect(formatViewLink({ ...linked, view: 'time', compared: ['BRA', 'ARG'], iso3: 'MEX' })).toBe(
      'unemployment-change-3y-2019-mex-time-picked-bra-arg',
    );
    expect(formatViewLink({ ...linked, view: 'map', compared: ['BRA'] })).toBe(
      'unemployment-change-3y-2019-picked-bra',
    );
  });

  it('names the lines only for the World, where they can be chosen', () => {
    const linked: LinkedView = { lens: change, pastYear: null, ...PLAIN, lineSet: 'blocs' };
    expect(formatViewLink({ ...linked, view: 'time' })).toBe('unemployment-change-3y-time-blocs');
    expect(formatViewLink({ ...linked, view: 'summary' })).toBe(
      'unemployment-change-3y-summary-blocs',
    );
    expect(formatViewLink({ ...linked, view: 'ranking' })).toBe('unemployment-change-3y-ranking');
    expect(formatViewLink({ ...linked, view: 'time', place: 'g7' })).toBe(
      'unemployment-change-3y-g7-time',
    );
    expect(formatViewLink({ ...linked, view: 'time', compared: ['BRA'] })).toBe(
      'unemployment-change-3y-time-picked-bra',
    );
  });

  it('keeps the window of a level where a change is shown beside it', () => {
    const linked: LinkedView = { lens: level, pastYear: null, ...PLAIN, changeWindow: 10 };
    expect(formatViewLink(linked)).toBe('unemployment');
    expect(formatViewLink({ ...linked, place: 'world' })).toBe('unemployment-10y-world');
    const link = formatViewLink({ ...linked, view: 'time', compared: ['BRA'] });
    expect(link).toBe('unemployment-10y-time-picked-bra');
    expect(parseViewLink(link)).toMatchObject({ mode: 'level', windowYears: 10, compared: ['BRA'] });
  });

  it('gives every view its own link', () => {
    expect(new Set(LINKS.map(({ link }) => link)).size).toBe(LINKS.length);
  });
});

describe('parseViewLink', () => {
  it.each(INDICATORS)('restores every link of $id', (indicator) => {
    const windows = CHANGE_WINDOWS.filter((window) => indicator.change.thresholds[window]);
    const links = LINKS.filter(({ lens }) => lens.indicator === indicator);
    expect(links).toHaveLength((1 + windows.length) * 2 * VIEWS.length);
    for (const linked of links) {
      const { link, lens, pastYear, view, iso3, compared, place, lineSet } = linked;
      const choice = parseViewLink(link);
      const resolved = resolveView(choice, { years: { first: 2000, last: 2025 }, windows });
      const isShown = lens.windowYears === null ? hasLevelMap(indicator) : hasChangeMap(indicator);
      const other = hasLevelMap(indicator)
        ? createLevelLens(indicator)
        : createChangeLens(indicator, OPENING_VIEW.windowYears);
      expect(resolved.lens, link).toEqual(isShown ? lens : other);
      expect(choice, link).toMatchObject({
        year: pastYear,
        view,
        iso3,
        compared,
        lineSet,
        place: place ?? 'world',
        isPlaceOpen: place === 'world' || (place !== null && view === 'map'),
      });
      expect(link).toMatch(/^[a-z0-9-]+$/);
      expect(link).not.toMatch(RESERVED);
    }
  });

  it.each(INDICATORS)('opens every link of $id from before the four views', (indicator) => {
    for (const lens of LENSES.filter((other) => other.indicator === indicator)) {
      for (const part of OLD_PARTS) {
        const link = formatOldLink(lens, 2019, part);
        const { place, iso3, panel, compared } = part;
        expect(parseViewLink(link), link).toMatchObject({
          indicator: { id: indicator.id },
          mode: lens.windowYears === null ? 'level' : 'change',
          windowYears: lens.windowYears ?? 3,
          year: 2019,
          view: panel === null ? 'map' : OLD_VIEWS[panel],
          iso3,
          compared,
          place: compared.length > 0 ? 'world' : (place ?? 'world'),
        });
      }
    }
  });

  it.each<[string, Partial<ViewChoice>]>([
    ['unemployment-ledger', { view: 'ranking', iso3: null }],
    ['unemployment-bra-ledger-full', { view: 'ranking', iso3: 'BRA' }],
    ['unemployment-g20-ledger', { view: 'ranking', place: 'g20', isPlaceOpen: false }],
    ['unemployment-vs-bra-arg', { view: 'time', compared: ['BRA', 'ARG'] }],
    ['unemployment-vs-bra-arg-full', { view: 'time', compared: ['BRA', 'ARG'] }],
    ['unemployment-bra-vs-arg', { view: 'time', iso3: null, compared: ['BRA', 'ARG'] }],
    ['unemployment-g7-vs', { view: 'time', place: 'g7', compared: [] }],
    ['unemployment-g7-vs-bra', { view: 'time', place: 'world', compared: ['BRA'] }],
    ['unemployment-world-bra', { view: 'map', iso3: 'BRA', isPlaceOpen: true }],
    ['everywhere-poverty-5y-powers', { view: 'summary', windowYears: 5, lineSet: 'powers' }],
    ['everywhere-poverty', { view: 'summary', windowYears: 10, lineSet: 'regions' }],
    ['report-g20-3y-work', { view: 'summary', place: 'g20', windowYears: 3, isPlaceOpen: false }],
    ['report-world-10y', { view: 'summary', place: 'world', windowYears: 10 }],
    ['groups-1y-cost-of-living-full', { view: 'summary', place: 'world', windowYears: 1 }],
  ])('opens the old link %s in the view that replaces it', (link, expected) => {
    expect(parseViewLink(link)).toMatchObject(expected);
  });

  it('opens the old reports on their indicator, and the others on the first one', () => {
    expect(parseViewLink('everywhere-poverty-5y')).toMatchObject({
      indicator: { id: 'poverty' },
      mode: 'change',
    });
    expect(parseViewLink('report-g20-3y').indicator).toBe(OPENING_VIEW.indicator);
    expect(parseViewLink('groups-3y-full').indicator).toBe(OPENING_VIEW.indicator);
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

  it('ignores what comes after the word that ended the old links', () => {
    expect(parseViewLink('unemployment-change-5y-2019-bra-vs-arg-chl-panel-ranking')).toMatchObject({
      windowYears: 5,
      year: 2019,
      iso3: null,
      view: 'time',
      compared: ['BRA', 'ARG', 'CHL'],
    });
    expect(parseViewLink('poverty-bra-panel-ranking')).toMatchObject({ iso3: 'BRA', view: 'map' });
  });

  it('compares each country once and at most ten', () => {
    const link = `poverty-vs-bra-brazil-${TEN.join('-').toLowerCase()}-ven-full`;
    expect(parseViewLink(link)).toMatchObject({ compared: TEN });
    expect(parseViewLink(link.replace('vs', 'time-picked'))).toMatchObject({ compared: TEN });
  });

  it('shows the picked countries instead of a group', () => {
    expect(parseViewLink('poverty-g20-summary-picked-bra')).toMatchObject({
      view: 'summary',
      place: 'world',
      compared: ['BRA'],
    });
  });
});

describe('the list of peers of the page', () => {
  const [unemployment] = INDICATORS;
  const PAGE: LinkedView = {
    lens: createChangeLens(unemployment, 3),
    pastYear: null,
    ...PLAIN,
    view: 'summary',
    compared: ['BRA'],
  };
  const LISTS: PeerListId[] = [
    'peers',
    'neighbours',
    'similar',
    'continent',
    'g20',
    'g7',
    'eu',
    'brics',
    'greatpowers',
    'middlepowers',
    'emergingpowers',
  ];
  const START = 'unemployment-change-3y-summary-picked-bra';
  const formatList = (pageList: PageList) => formatViewLink({ ...PAGE, pageList });

  it.each<[string, Omit<PageList, 'iso3'>]>([
    ['peers-similar', { list: 'similar', edited: null }],
    ['peers-ing20', { list: 'g20', edited: null }],
    ['peers-arg-zaf', { list: 'peers', edited: ['BRA', 'ARG', 'ZAF'] }],
    ['peers-similar-mex-zaf', { list: 'similar', edited: ['BRA', 'MEX', 'ZAF'] }],
    ['peers-empty', { list: 'peers', edited: ['BRA'] }],
  ])('writes and reads %s', (words, part) => {
    const pageList: PageList = { iso3: 'BRA', ...part };
    expect(formatList(pageList)).toBe(`${START}-${words}`);
    expect(parseViewLink(`${START}-${words}`)).toMatchObject({ compared: ['BRA'], pageList });
  });

  it('adds nothing for the peers of the app, the list of every link copied before', () => {
    expect(formatList({ iso3: 'BRA', list: 'peers', edited: null })).toBe(START);
    expect(parseViewLink(START).pageList).toBeNull();
  });

  it('is written only on the page of its country', () => {
    const pageList: PageList = { iso3: 'BRA', list: 'similar', edited: null };
    expect(formatViewLink({ ...PAGE, pageList, view: 'time' })).not.toContain('peers');
    expect(formatViewLink({ ...PAGE, pageList, compared: ['BRA', 'ARG'] })).not.toContain('peers');
    expect(formatViewLink({ ...PAGE, pageList, compared: ['ARG'] })).not.toContain('peers');
  });

  it('comes back the same for every list, edited or not', () => {
    const lists = LISTS.flatMap((list): PageList[] => [
      { iso3: 'BRA', list, edited: null },
      { iso3: 'BRA', list, edited: TEN },
    ]);
    const links = lists.map(formatList);
    const reopened = links.map((link) => parseViewLink(link).pageList);
    expect(reopened).toEqual([null, ...lists.slice(1)]);
    expect(new Set(links).size).toBe(lists.length);
    expect(links.filter((link) => !/^[a-z0-9-]+$/.test(link))).toEqual([]);
  });

  it('closes the gap of a country taken out', () => {
    const link = formatList({ iso3: 'BRA', list: 'peers', edited: ['BRA', null, 'MEX', null] });
    expect(link).toBe(`${START}-peers-mex`);
    expect(parseViewLink(link).pageList?.edited).toEqual(['BRA', 'MEX']);
  });

  it('ignores the words it does not know, and the names of the groups in “where”', () => {
    expect(parseViewLink(`${START}-peers`).pageList).toBeNull();
    expect(parseViewLink(`${START}-peers-closest`).pageList).toBeNull();
    expect(parseViewLink(`${START}-peers-g20`)).toMatchObject({ place: 'world', pageList: null });
    expect(parseViewLink(`${START}-peers-closest-arg`).pageList?.edited).toEqual(['BRA', 'ARG']);
    expect(parseViewLink(START.replace('bra', 'bra-arg-peers-similar'))).toMatchObject({
      compared: ['BRA', 'ARG'],
      pageList: null,
    });
  });

  it('holds each country once, and ten with the country of the page', () => {
    const link = `${START}-peers-arg-bra-arg-${TEN.slice(2).join('-').toLowerCase()}-ven`;
    expect(parseViewLink(link).pageList?.edited).toEqual(TEN);
  });
});

describe('the words of the views', () => {
  it('are in no indicator, no place and no filter of the old report', () => {
    const words = [...INDICATORS, ...REPORT_GROUPS].flatMap(({ id }) => id.split('-'));
    const named = [...VIEW_NAMES, ...LINE_SETS, 'picked', 'peers', 'ledger', 'vs'];
    expect(named.filter((word) => words.includes(word))).toEqual([]);
    expect(PLACE_IDS.filter((place) => named.includes(place))).toEqual([]);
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
  });
});
