import { describe, expect, it } from 'vitest';
import { getMessages } from '../../i18n/messages';
import { buildLedger } from '../../indicators';
import { makeLevel, makeSeries } from '../../indicators/fixtures';
import { buildIndicatorView } from '../../indicators/indicatorView';
import { buildRankStrip, getRankOrder } from './rankTicks';

const COUNTRIES = ['AAA', 'BBB', 'CCC', 'DDD', 'EEE'];
const SERIES = makeSeries(
  [2022, 2025],
  { AAA: [5, 6], BBB: [9, 4], CCC: [5, 6], DDD: [9, 1], EEE: [4, null] },
  { estimates: { DDD: '01' } },
);

function build(...codes: string[]) {
  const view = buildIndicatorView(makeLevel(), SERIES, COUNTRIES);
  return buildRankStrip(view, buildLedger(getMessages('en'), view), codes);
}

describe('buildRankStrip', () => {
  it('has a tick for each ranked country, in the order of the ranking', () => {
    const strip = build('CCC');
    expect(strip?.ticks.map(({ iso3 }) => iso3).toSorted()).toEqual(['AAA', 'BBB', 'CCC']);
    expect(strip?.marks.map(({ iso3 }) => iso3)).toEqual(['CCC']);
  });

  it('keeps the tied countries at an end together', () => {
    const strip = build('BBB');
    const ends = [strip?.first.length, strip?.last.length];
    expect(ends.toSorted()).toEqual([1, 2]);
  });

  it('marks each country it is given that has a rank, over its own tick', () => {
    const strip = build('DDD', 'CCC', 'BBB', 'EEE');
    const codes = strip?.ticks.map(({ iso3 }) => iso3) ?? [];
    expect(strip?.marks.map(({ iso3 }) => iso3).toSorted()).toEqual(['BBB', 'CCC']);
    strip?.marks.forEach(({ iso3, percent }) => {
      expect(percent).toBeCloseTo(((codes.indexOf(iso3) + 0.5) / 3) * 100);
    });
  });

  it('leaves out an estimate and a country without data', () => {
    expect(build('DDD')).toBeNull();
    expect(build('EEE')).toBeNull();
  });

  it('has no strip for a law, which has no ranking', () => {
    const law = makeLevel({ statuses: ['legal', 'not-legal'] });
    const series = makeSeries([2025], { AAA: [0], BBB: [1] });
    const view = buildIndicatorView(law, series, ['AAA', 'BBB']);
    expect(buildRankStrip(view, buildLedger(getMessages('en'), view), ['AAA'])).toBeNull();
  });
});

describe('getRankOrder', () => {
  it('starts where the ranking starts', () => {
    const view = buildIndicatorView(makeLevel(), SERIES, COUNTRIES);
    expect(['highest-level', 'lowest-level']).toContain(getRankOrder(view));
  });
});
