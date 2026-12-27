import { describe, expect, it } from 'vitest';
import { getMessages } from '../../i18n/messages';
import type { PeriodValue, SeriesValue } from '../../indicators';
import {
  buildChart,
  findNearestIndex,
  getValueRange,
  listQuarterTicks,
  listYearTicks,
  pickValueAxis,
  placePoints,
  placeSpan,
  plotHistory,
  type AxisTick,
  type Chart,
  type ChartArea,
} from './chartScale';
import {
  describeAnnualPoint,
  describeLine,
  describePlacePoint,
  describeQuarter,
} from './describeHistory';

const EN = getMessages('en');

function makeHistory(values: SeriesValue[], firstYear = 2000): PeriodValue[] {
  return values.map((value, index) => ({
    period: `${firstYear + index}`,
    value,
    isEstimate: false,
  }));
}

const AREA: ChartArea = { left: 40, right: 240, top: 10, bottom: 110 };

function place({ axis, periods }: Chart, entries: PeriodValue[]): [number, number | null][] {
  return placePoints(entries, axis, AREA, periods.length).map(({ x, y }) => [x, y]);
}

describe('pickValueAxis', () => {
  it.each<[[number, number], number, number, number[]]>([
    [[3.5, 9.9], 2, 10, [2, 4, 6, 8, 10]],
    [[93, 475], 50, 500, [100, 200, 300, 400, 500]],
    [[18, 328], 0, 350, [0, 100, 200, 300]],
    [[4.9, 13.7], 0, 15, [0, 5, 10, 15]],
    [[-0.3, 1.6], -0.5, 1.75, [-0.5, 0, 0.5, 1, 1.5]],
    [[3.02, 3.11], 3.02, 3.11, [3.02, 3.04, 3.06, 3.08, 3.1]],
    [[0, 100], 0, 100, [0, 25, 50, 75, 100]],
  ])('puts three or four round steps around %j', (range, low, high, ticks) => {
    expect(pickValueAxis(range)).toEqual({ low, high, ticks });
  });

  it('holds every range', () => {
    for (let min = -50; min < 60; min += 7.3) {
      for (let size = 0.004; size < 1e7; size *= 1.7) {
        const { low, high, ticks } = pickValueAxis([min, min + size]);
        expect(low).toBeLessThanOrEqual(min + size * 1e-6);
        expect(high).toBeGreaterThanOrEqual(min + size * (1 - 1e-6));
        expect([4, 5]).toContain(ticks.length);
      }
    }
  });
});

describe('getValueRange', () => {
  it('ignores gaps and widens a flat series', () => {
    expect(getValueRange([null, 2, 7])).toEqual([2, 7]);
    expect(getValueRange([4, 4])).toEqual([3.5, 4.5]);
  });
});

describe('findNearestIndex', () => {
  it('maps the pointer to the closest year and stays inside', () => {
    expect([140, 0, 400].map((x) => findNearestIndex(x, AREA, 27))).toEqual([13, 0, 26]);
  });
});

describe('buildChart', () => {
  it('spreads the years and values over the plot', () => {
    const chart = buildChart({ country: makeHistory([0, 10]), world: makeHistory([4, 5]) })!;
    expect(place(chart, chart.country)).toEqual([
      [40, 110],
      [240, 10],
    ]);
    expect(place(chart, chart.world)[1]).toEqual([240, 60]);
  });

  it('ends at the last year anyone has data for', () => {
    const chart = buildChart({
      country: makeHistory([2, 10, null, null]),
      world: makeHistory([4, 6, 7, null]),
    });
    expect(chart?.periods).toEqual(['2000', '2001', '2002']);
  });

  it('has nothing to draw for a country without data', () => {
    expect(buildChart({ country: makeHistory([null]), world: makeHistory([4]) })).toBeNull();
    expect(plotHistory({ country: makeHistory([null]), world: makeHistory([null]) })).toBeNull();
  });

  it('can draw the world alone, for a place without a figure of its own', () => {
    const chart = plotHistory({ country: makeHistory([null, null]), world: makeHistory([0, 10]) })!;
    expect(place(chart, chart.country).map(([, y]) => y)).toEqual([null, null]);
    expect(place(chart, chart.world).map(([, y]) => y)).toEqual([110, 10]);
  });
});

describe('placeSpan', () => {
  const periods = makeHistory([1, 1, 1, 1, 1]).map(({ period }) => period);

  it('runs from the base year to the latest one', () => {
    expect(placeSpan({ from: '2001', to: '2003' }, periods, AREA)).toEqual({ from: 90, to: 190 });
  });

  it('is absent when a year is not on the chart', () => {
    expect(placeSpan({ from: '1999', to: '2003' }, periods, AREA)).toBeNull();
    expect(placeSpan({ from: '2003-Q1', to: '2004-Q1' }, periods, AREA)).toBeNull();
  });
});

describe('ticks of the years', () => {
  const years = makeHistory(Array.from({ length: 27 }, () => 1)).map(({ period }) => period);
  const listTexts = (count: number, right: number) =>
    listYearTicks(years.slice(0, count), { ...AREA, right }).map(({ text }) => text);

  it('has one every five years, and the last year when there is room', () => {
    expect(listTexts(26, 540)).toEqual(['2000', '2005', '2010', '2015', '2020', '2025']);
    expect(listTexts(25, 540)).toEqual(['2000', '2005', '2010', '2015', '2020', '2024']);
    expect(listTexts(27, 540)).toEqual(['2000', '2005', '2010', '2015', '2020', '2025']);
    expect(listTexts(23, 280)).toEqual(['2000', '2005', '2010', '2015', '2020']);
    expect(listTexts(1, 540)).toEqual(['2000']);
  });

  it('has fewer on a narrow chart', () => {
    expect(listTexts(26, 180)).toEqual(['2000', '2010', '2020']);
  });

  it('marks the first quarter of a year, every second year in a long series', () => {
    const textOf = ({ text }: AxisTick) => text;
    const quarters = ['2016', '2017', '2018', '2019', '2020', '2021'].flatMap((year) =>
      [1, 2, 3, 4].map((quarter) => `${year}-Q${quarter}`),
    );
    expect(listQuarterTicks(quarters, AREA).map(textOf)).toEqual(['2016', '2018', '2020']);
    expect(listQuarterTicks(quarters.slice(0, 7), AREA).map(textOf)).toEqual(['2016', '2017']);
  });
});

describe('readouts', () => {
  const format = (value: number) => `${value}%`;
  const at = (period: string, value: SeriesValue, isEstimate = false): PeriodValue => ({
    period,
    value,
    isEstimate,
  });

  const readQuarter = (...args: Parameters<typeof describeQuarter>) =>
    describeQuarter(...args).replaceAll('\u2060', '');

  it('compares a quarter with the same quarter a year earlier', () => {
    const quarter = at('2026-Q3', 5.6);
    expect(readQuarter(EN, 'Brazil', quarter, at('2025-Q3', 6.4), format)).toBe(
      'Brazil 5.6% in 2026-Q3, 6.4% a year earlier',
    );
    expect(readQuarter(EN, 'Brazil', quarter, at('2025-Q3', null), format)).toBe(
      'Brazil 5.6% in 2026-Q3, no figure a year earlier',
    );
    expect(readQuarter(EN, 'Brazil', at('2026-Q3', null), at('2025-Q3', 6), format)).toBe(
      'Brazil: no data in 2026-Q3',
    );
  });

  it('marks an estimated year', () => {
    expect(describeAnnualPoint(EN, 'China', at('2025', 4.7, true), '2025', format)).toBe(
      'China 4.7%, ILO estimate',
    );
    expect(describeAnnualPoint(EN, 'World', at('2025', 25.2, true), '2025', format, true)).toBe(
      'World 25.2%, estimate',
    );
    expect(describeAnnualPoint(EN, 'Brazil', at('2024', 6), '2025', format)).toBe('Brazil 6% (2024)');
    expect(describeAnnualPoint(EN, 'India', at('2007', null), '2007', format)).toBe(
      'India: no figure for this year',
    );
  });

  it('marks an estimate of a place beside its figure', () => {
    expect(describePlacePoint(EN, 'Asia', at('2025', 4.7, true), '2025', format)).toBe(
      'Asia 4.7% est.',
    );
    expect(describePlacePoint(EN, 'G7', at('2024', 6, true), '2025', format)).toBe(
      'G7 6% est. (2024)',
    );
    expect(describePlacePoint(EN, 'Africa', null, '2025', format)).toBe(
      'Africa: no figure for this year',
    );
  });
});

describe('describeLine', () => {
  const describe = (values: SeriesValue[]) => {
    const chart = buildChart({ country: makeHistory(values), world: makeHistory([1]) });
    return describeLine(EN, 'Brazil', chart?.country ?? [], (value) => `${value}%`);
  };

  it('tells the start, the peak and the end', () => {
    expect(describe([5, 9, 3])).toBe('Brazil: 5% in 2000, a peak of 9% in 2001, 3% in 2002.');
    expect(describe([5, 4, 3])).toBe('Brazil: 5% in 2000, 3% in 2002.');
    expect(describe([5])).toBe('Brazil: 5% in 2000.');
    expect(describe([null, 5, null, 3])).toBe('Brazil: 5% in 2001, 3% in 2003.');
  });
});
