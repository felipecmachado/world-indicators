import { describe, expect, it } from 'vitest';
import { makeIndicator, TREND_SCALE } from './fixtures';
import type { Period } from './periods';
import type { GoodDirection, Indicator } from './types';
import { judgeChange, type DatedChange, type Verdict } from './verdict';

function makeChange(
  value: number,
  base = 2020,
  period = 2023,
  flooredPeriods: Period[] = [],
): DatedChange {
  return {
    value,
    output: null,
    period: `${period}`,
    basePeriod: `${base}`,
    estimatedPeriods: [],
    flooredPeriods,
  };
}

function judging(goodDirection: GoodDirection | null): Indicator {
  const { thresholds } = TREND_SCALE;
  return makeIndicator({ change: { valueStyle: 'percent', goodDirection, thresholds: { 3: thresholds } } });
}

function judge(goodDirection: GoodDirection | null, now: number, before: number | null): Verdict | null {
  const previous = before === null ? null : makeChange(before, 2017, 2020);
  return judgeChange(judging(goodDirection), 3, makeChange(now), previous);
}

describe('judgeChange', () => {
  it.each<[GoodDirection | null, number, number | null, Verdict]>([
    ['up', 1, null, 'improving'],
    ['up', -1, null, 'worsening'],
    ['down', -1, null, 'improving'],
    ['down', 1, null, 'worsening'],
    ['up', 0.1, 3, 'steady'],
    ['up', 1, 1.9, 'improving'],
    ['up', 1, 2.1, 'slowing'],
    ['down', -1, -2.1, 'slowing'],
    ['up', 1, -5, 'improving'],
    ['up', -1, -5, 'worsening'],
    [null, 1, 5, 'rising'],
    [null, -1, null, 'falling'],
    [null, -0.1, null, 'steady'],
  ])('reads %s, now %d, before %s as %s', (goodDirection, now, before, verdict) => {
    expect(judge(goodDirection, now, before)).toBe(verdict);
  });

  it('compares the pace of a year when the spans differ', () => {
    const before = makeChange(2.1, 2014, 2020);
    expect(judgeChange(judging('up'), 3, makeChange(1), before)).toBe('improving');
  });

  it('gives no verdict to a change with both ends at the floor', () => {
    const hidden = makeChange(0, 2020, 2023, ['2020', '2023']);
    expect(judgeChange(judging('down'), 3, hidden, makeChange(-3, 2017, 2020))).toBeNull();
    expect(judgeChange(judging(null), 3, hidden, null)).toBeNull();
  });

  it('keeps the direction of a change with one end at the floor', () => {
    expect(judgeChange(judging('down'), 3, makeChange(-1, 2020, 2023, ['2023']), null)).toBe('improving');
    expect(judgeChange(judging('down'), 3, makeChange(1, 2020, 2023, ['2020']), null)).toBe('worsening');
  });

  it('never calls a change slowing when either span touches the floor', () => {
    const before = makeChange(-3, 2017, 2020);
    expect(judgeChange(judging('down'), 3, makeChange(-1), before)).toBe('slowing');
    expect(judgeChange(judging('down'), 3, makeChange(-1, 2020, 2023, ['2023']), before)).toBe('improving');
    const flooredBefore = makeChange(-3, 2017, 2020, ['2017']);
    expect(judgeChange(judging('down'), 3, makeChange(-1), flooredBefore)).toBe('improving');
  });

  it('has nothing to say without a change or in a window that is not offered', () => {
    expect(judgeChange(judging('up'), 3, null, null)).toBeNull();
    expect(judgeChange(judging('up'), 10, makeChange(1), null)).toBeNull();
  });
});
