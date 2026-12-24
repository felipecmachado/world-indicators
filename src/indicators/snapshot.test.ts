import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { WorldTopology } from '../data/types';
import {
  INDICATORS,
  QUARTERLY_UNEMPLOYMENT_SERIES_CODE,
  searchIndicators,
  SERIES_CODES,
  UNEMPLOYMENT_SERIES_CODE,
} from './catalogue';
import { buildIndicatorView } from './indicatorView';
import { isQuarterly } from './measures';
import { buildNeighbourIndex, getCountryCodes } from './neighbours';
import { parseSeries } from './parseSeries';
import { getYear } from './periods';
import type { Series } from './types';

function readData(file: string) {
  return JSON.parse(readFileSync(`public/data/${file}`, 'utf8'));
}

function readSeries(code: string): Series {
  const series = parseSeries(readData(`indicators/${code}.json`));
  if (series === null) throw new Error(`${code} is malformed`);
  return series;
}

const topology: WorldTopology = readData('world.topo.json');
const countryCodes = getCountryCodes(topology);

describe('generated snapshot', () => {
  it.each(SERIES_CODES)('has a valid file for %s', (code) => {
    const series = readSeries(code);
    expect(series.code).toBe(code);
    expect(series.periods).toEqual([...series.periods].sort());
    expect('WLD' in series.values).toBe(code !== QUARTERLY_UNEMPLOYMENT_SERIES_CODE);
  });

  it.each(INDICATORS)('builds a view of $id', (indicator) => {
    const view = buildIndicatorView(indicator, readSeries(indicator.seriesCode), countryCodes);
    const isWorldwide = !isQuarterly(indicator.measure);
    expect(getYear(view.latestPeriod)).toBeGreaterThanOrEqual(2024);
    expect(view.withData).toBeGreaterThan(countryCodes.length / (isWorldwide ? 2 : 4));
    expect(view.withData + view.withoutData).toBe(countryCodes.length);
    expect(view.bands.every((band) => band.countryCount > 0)).toBe(true);
    expect(view.world !== null).toBe(isWorldwide);
  });

  it('has a plausible unemployment rate for Brazil', () => {
    const [indicator] = INDICATORS;
    const view = buildIndicatorView(indicator, readSeries(indicator.seriesCode), countryCodes);
    const brazil = view.measurements.get('BRA')?.value;
    expect(brazil).toBeGreaterThan(0);
    expect(brazil).toBeLessThan(100);
  });

  it('keeps the published precision, so countries near a threshold stay in their band', () => {
    expect(readSeries(UNEMPLOYMENT_SERIES_CODE).values.BRA).toContain(9.231);
    expect(readSeries('SP.DYN.LE00.IN').values.PYF).toContain(83.195);
  });

  it('flags imputed unemployment and nothing else', () => {
    const { periods, estimates } = readSeries(UNEMPLOYMENT_SERIES_CODE);
    expect(estimates.BRA[periods.indexOf('2022')]).toBe('0');
    expect(estimates.CHN[periods.indexOf('2022')]).toBe('1');
    expect(readSeries(QUARTERLY_UNEMPLOYMENT_SERIES_CODE).estimates).toEqual({});
  });

  it('knows the land borders of the real map', () => {
    const neighbours = buildNeighbourIndex(topology);
    expect(neighbours.get('PRT')).toEqual(['ESP']);
    expect(neighbours.get('BRA')).toContain('ARG');
    expect(neighbours.get('ISL')).toEqual([]);
  });
});

describe('searchIndicators', () => {
  it('matches name and category without case', () => {
    expect(searchIndicators('LABOUR').map(({ id }) => id)).toEqual([
      'unemployment-rate',
      'unemployment-trend',
      'unemployment-latest-quarter',
      'unemployment-quarter-change',
    ]);
    expect(searchIndicators('unemployment quarter').map(({ id }) => id)).toEqual([
      'unemployment-latest-quarter',
      'unemployment-quarter-change',
    ]);
    expect(searchIndicators(' trend health ').map(({ id }) => id)).toEqual(['life-expectancy-trend']);
    expect(searchIndicators('')).toHaveLength(INDICATORS.length);
    expect(searchIndicators('xyz')).toEqual([]);
  });
});
