import type { PlaceId } from '../../indicators/places';
import type { JudgedVerdict, UnjudgedVerdict } from '../../indicators/verdict';
import type { EmphasisedText, ReportWords } from '../phrases';
import { countYearsEn } from '../places/en';
import { appendCounts, joinCounts } from './appendCounts';

const PLACES: Record<PlaceId, string> = {
  world: 'the World',
  g7: 'the G7',
  g20: 'the G20',
  eu: 'the EU',
  brics: 'the BRICS',
  greatpowers: 'the great powers',
  middlepowers: 'the middle powers',
  emergingpowers: 'the emerging powers',
  americas: 'the Americas',
  africa: 'Africa',
  asia: 'Asia',
  europe: 'Europe',
  oceania: 'Oceania',
};

const VERDICTS: Record<JudgedVerdict | UnjudgedVerdict, string> = {
  improving: 'improving',
  slowing: 'slowing',
  steady: 'steady',
  worsening: 'worsening',
  rising: 'rising',
  falling: 'falling',
};

function countVerdict(count: number, verdict: JudgedVerdict | UnjudgedVerdict): string {
  return `${count} ${count === 1 ? 'is' : 'are'} ${VERDICTS[verdict]}`;
}

function countImproving(count: number, total: number): string {
  if (count === 0) return 'none is improving';
  if (count < total) return countVerdict(count, 'improving');
  return total === 2 ? 'both are improving' : 'all are improving';
}

export const REPORT_EN: ReportWords = {
  title: 'World report',
  menuHint: 'Every indicator, for one place or all groups',
  views: { place: 'One place', groups: 'All groups' },
  viewHints: { place: 'Every indicator for one place', groups: 'Every indicator, every group' },
  chooseView: 'What the report compares',
  show: 'Show',
  theme: 'Theme',
  indicator: 'Indicator',
  map: 'Map',
  openPlace: (place) => `Every indicator for ${PLACES[place]}`,
  openOnMap: (indicator) => `${indicator}: open on the map`,
  figureNow: (placeName) => `${placeName} now`,
  changeOver: (years) => `Change over ${countYearsEn(years)}`,
  countries: 'Countries improving · steady · worsening, or rising · steady · falling',
  loading: (ready, total) => `Loading ${ready} of ${total} indicators`,
  describeJudged: ({ place, years, tally }): EmphasisedText | null => {
    const { improving, slowing, worsening, steady } = tally;
    const total = improving + slowing + worsening + steady;
    const where = `in ${place === 'world' ? 'the world' : PLACES[place]} over ${countYearsEn(years)}.`;
    if (total === 0) return null;
    if (total === 1) {
      const verdict = (['improving', 'slowing', 'worsening', 'steady'] as const).find(
        (name) => tally[name] === 1,
      );
      return {
        before: 'The one indicator with a good direction ',
        strong: `is ${VERDICTS[verdict ?? 'steady']}`,
        after: ` ${where}`,
      };
    }
    const rest = (['slowing', 'worsening', 'steady'] as const)
      .filter((verdict) => tally[verdict] > 0)
      .map((verdict) => countVerdict(tally[verdict], verdict));
    return {
      before: `Of the ${total} indicators with a good direction, `,
      strong: countImproving(improving, total),
      after: `${appendCounts(rest, 'and')} ${where}`,
    };
  },
  describeUnjudged: ({ tally, hasJudged }) => {
    const verdicts = (['rising', 'falling', 'steady'] as const).filter((name) => tally[name] > 0);
    const total = tally.rising + tally.falling + tally.steady;
    const [first, ...rest] = verdicts;
    if (first === undefined) return null;
    if (total === 1) {
      return hasJudged
        ? `The other one has no good direction and is not counted: it is ${VERDICTS[first]}.`
        : `The one indicator here has no good direction, so it is not judged: it is ${VERDICTS[first]}.`;
    }
    const counts = joinCounts(
      [
        countVerdict(tally[first], first),
        ...rest.map((verdict) => `${tally[verdict]} ${VERDICTS[verdict]}`),
      ],
      'and',
    );
    return hasJudged
      ? `The other ${total} have no good direction and are not counted: ${counts}.`
      : `The ${total} indicators here have no good direction, so they are not judged: ${counts}.`;
  },
  describeGaps: ({ missing, atZero, belowFloor, notOffered, notAveraged, years }) => {
    const counts = [
      missing > 0 && `${missing} ${missing === 1 ? 'has' : 'have'} not enough data`,
      atZero > 0 && `${atZero} ${atZero === 1 ? 'was' : 'were'} at zero in both years`,
      belowFloor > 0 &&
        `${belowFloor} ${belowFloor === 1 ? 'was' : 'were'} below the lowest level the source reports in both years`,
      notOffered > 0 &&
        `${notOffered} ${notOffered === 1 ? 'has' : 'have'} no change to judge over ${countYearsEn(years)}`,
      notAveraged > 0 && `${notAveraged} ${notAveraged === 1 ? 'is' : 'are'} not averaged`,
    ].filter((count) => count !== false);
    return counts.length === 0 ? null : `${joinCounts(counts, 'and')}.`;
  },
  clickRow: 'Click a row to open the map on that indicator.',
  clickCell:
    'Click a cell to open the map on that indicator and place, and a place name to open its report.',
  computedWorld:
    '† The source gives no world figure, so the app computes it from the figures of the countries.',
  computedGroups: 'The app computes the figures of the groups from the figures of their countries.',
  quarterlyLeftOut:
    'Quarterly unemployment is left out: fewer countries report it, and it has only a one-year change.',
  better: 'Better',
  worse: 'Worse',
  moved: 'Moved, no good direction',
  notEnoughData: 'Not enough data',
  noChange: 'No change to judge',
  figuresNote: (years) => `Figures: change over ${countYearsEn(years)}, in the unit beside the name`,
  underNames: 'Under each name: indicators getting better, slowing included, and getting worse',
  notAveraged: 'not averaged',
  windowNotOffered: (years) => `no change over ${countYearsEn(years)}`,
  describeCell: ({ indicator, place, figure, period, change, basePeriod, verdict }) =>
    `${indicator}, ${place}: ${figure} in ${period}, ${change} since ${basePeriod}, ${verdict.toLowerCase()}`,
};
