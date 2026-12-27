import { describe, expect, it } from 'vitest';
import { getMessages } from '../i18n/messages';
import { makeLevel, makeSeries, makeTrend } from './fixtures';
import { buildIndicatorView } from './indicatorView';
import { buildLedger, describeLedgerPeriod } from './ledger';
import type { IndicatorLens } from './types';

const EN = getMessages('en');
const COUNTRIES = ['AAA', 'BBB', 'CCC', 'DDD', 'EEE'];
const SERIES = makeSeries(
  [2022, 2025],
  { AAA: [5, 6], BBB: [9, 4], CCC: [5, 6], DDD: [9, 1], EEE: [4, null] },
  { estimates: { DDD: '01' } },
);
const RISING_IS_GOOD = {
  change: { valueStyle: 'percent', goodDirection: 'up', thresholds: { 3: [-1, 0, 1, 2] } },
} as const;

function build(lens: IndicatorLens) {
  return buildLedger(EN, buildIndicatorView(lens, SERIES, COUNTRIES));
}

describe('buildLedger', () => {
  it('ranks from the good end, shares ties and leaves out countries without data', () => {
    const ranks = build(makeLevel()).map(({ iso3, rank }) => [iso3, rank]);
    expect(ranks).toEqual([
      ['BBB', 1],
      ['AAA', 2],
      ['CCC', 2],
      ['DDD', null],
    ]);
  });

  it('ranks from the highest when rising is good', () => {
    expect(build(makeLevel(RISING_IS_GOOD))[0].iso3).toBe('AAA');
  });

  it('gives both ends of a change', () => {
    const [first] = build(makeTrend());
    expect([first.from?.text, first.to?.text, first.text]).toEqual(['9.0%', '4.0%', '−5.0']);
  });

  it('leaves out the ends of an index, which only its change can rank', () => {
    const [first] = build(makeTrend({ isChangeOnly: true }));
    expect([first.iso3, first.from, first.to, first.text]).toEqual(['BBB', null, null, '−5.0']);
  });
});

describe('describeLedgerPeriod', () => {
  it('names the years shown', () => {
    expect(describeLedgerPeriod(EN, buildIndicatorView(makeLevel(), SERIES, COUNTRIES))).toBe('2025');
    expect(describeLedgerPeriod(EN, buildIndicatorView(makeTrend(), SERIES, COUNTRIES))).toBe(
      '2022 → 2025',
    );
  });
});
