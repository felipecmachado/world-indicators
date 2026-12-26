import { describe, expect, it } from 'vitest';
import { getMessages } from '../../i18n/messages';
import type { PeriodValue, SeriesValue } from '../../indicators';
import {
  buildBridgePath,
  buildChart,
  buildLinePath,
  findMarkedPoints,
  findNearestIndex,
  getQuarterLabels,
  getValueRange,
  getYearLabels,
  pickGridValues,
  placeGridLabel,
  plotHistory,
  PLOT_BOTTOM,
  PLOT_LEFT,
  PLOT_RIGHT,
  PLOT_TOP,
  type AxisLabel,
  type PlotPoint,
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

function plot(values: SeriesValue[]): PlotPoint[] {
  return values.map((y, x) => ({ x, y }));
}

describe('pickGridValues', () => {
  it.each([
    [[4.8, 13.7], [5, 10]],
    [[54.2, 76.1], [60, 70]],
    [[-4.1, 7.4], [0, 5]],
    [[900, 81_000], [25_000, 75_000]],
    [[3.02, 3.11], [3.05, 3.1]],
  ] as [[number, number], [number, number]][])('picks round values inside %j', (range, expected) => {
    const [low, high] = pickGridValues(range);
    expect(low).toBeCloseTo(expected[0]);
    expect(high).toBeCloseTo(expected[1]);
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
    expect(findNearestIndex(0.5, 27)).toBe(13);
    expect(findNearestIndex(-0.2, 26)).toBe(0);
    expect(findNearestIndex(1.4, 26)).toBe(25);
  });
});

describe('buildChart', () => {
  it('spreads the years and values over the plot', () => {
    const chart = buildChart({ country: makeHistory([2, 10]), world: makeHistory([4, 6]) });
    expect(chart?.country.map(({ x, y }) => [x, y])).toEqual([
      [PLOT_LEFT, PLOT_BOTTOM],
      [PLOT_RIGHT, PLOT_TOP],
    ]);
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
    const chart = plotHistory({ country: makeHistory([null, null]), world: makeHistory([4, 6]) });
    expect(chart?.country.map(({ y }) => y)).toEqual([null, null]);
    expect(chart?.world.map(({ y }) => y)).toEqual([PLOT_BOTTOM, PLOT_TOP]);
  });
});

describe('placeGridLabel', () => {
  const pointAt = (x: number, y: number) => ({ period: '2000', value: 1, isEstimate: false, x, y });

  it('sits above its line unless the data runs through it there', () => {
    expect(placeGridLabel(80, [pointAt(300, 70)])).toBe(74);
    expect(placeGridLabel(80, [pointAt(20, 70)])).toBe(99);
    expect(placeGridLabel(10, [])).toBe(29);
  });

  it('stays clear of the year labels', () => {
    expect(placeGridLabel(160, [pointAt(20, 150)])).toBe(154);
  });
});

describe('buildLinePath', () => {
  it('breaks the line at gaps', () => {
    const points = plot([0, 10, null, null, 5, 6]);
    expect(buildLinePath(points)).toBe('M0.0 0.0L1.0 10.0M4.0 5.0L5.0 6.0');
  });
});

describe('buildBridgePath', () => {
  it('joins the figures on both sides of a gap', () => {
    expect(buildBridgePath(plot([0, 10, null, null, 5, 6]))).toBe('M1.0 10.0L4.0 5.0');
    expect(buildBridgePath(plot([1, null, 2, null, 3]))).toBe('M0.0 1.0L2.0 2.0M2.0 2.0L4.0 3.0');
  });

  it('stays between the first and the last figure', () => {
    expect(buildBridgePath(plot([null, null, 1, 2, null]))).toBe('');
    expect(buildBridgePath(plot([null, 1, null]))).toBe('');
    expect(buildBridgePath(plot([null, null]))).toBe('');
  });
});

describe('findMarkedPoints', () => {
  const mark = (values: SeriesValue[]) => findMarkedPoints(plot(values)).map(({ y }) => y);

  it('marks every figure of a series with a gap, and a lone figure', () => {
    expect(mark([1, 2, null, 3])).toEqual([1, 2, 3]);
    expect(mark([null, 4, null])).toEqual([4]);
  });

  it('leaves an unbroken series without marks', () => {
    expect(mark([null, 1, 2, 3, null])).toEqual([]);
    expect(mark([null])).toEqual([]);
  });
});

describe('axis labels', () => {
  const textOf = ({ text }: AxisLabel) => text;

  it('labels both ends and the decades, unless a decade crowds the end', () => {
    const years = makeHistory(Array.from({ length: 26 }, () => 1)).map(({ period }) => period);
    const labels = getYearLabels(years);
    expect(labels.map(textOf)).toEqual(['2000', '2010', '2020', '2025']);
    expect(labels.map(({ anchor }) => anchor)).toEqual(['start', 'middle', 'middle', 'end']);
    expect(getYearLabels(years.slice(0, 22)).map(textOf)).toEqual(['2000', '2010', '2021']);
    expect(getYearLabels(['2025']).map(textOf)).toEqual(['2025']);
  });

  it('labels the first quarter of a year, every second year in a long series', () => {
    const quarters = ['2016', '2017', '2018', '2019', '2020', '2021'].flatMap((year) =>
      [1, 2, 3, 4].map((quarter) => `${year}-Q${quarter}`),
    );
    expect(getQuarterLabels(quarters).map(textOf)).toEqual(['2016', '2018', '2020']);
    expect(getQuarterLabels(quarters.slice(0, 7)).map(textOf)).toEqual(['2016', '2017']);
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
