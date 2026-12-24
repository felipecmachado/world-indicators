import { describe, expect, it } from 'vitest';
import { makeIndicator, makeTrend } from './fixtures';
import {
  formatChange,
  formatIndicatorValue,
  formatOrdinal,
  formatPopulation,
  formatThreshold,
  formatTick,
  formatValue,
} from './format';

const MONEY = makeIndicator({ valueStyle: 'money' });

describe('format', () => {
  it('formats values by style', () => {
    expect(formatValue(5.978, 'percent')).toBe('6.0%');
    expect(formatValue(-0.52, 'percent')).toBe('−0.5%');
    expect(formatValue(10295.3, 'money')).toBe('US$10,295');
    expect(formatValue(76.02, 'years')).toBe('76.0 years');
  });

  it('signs changes and never signs a zero', () => {
    expect(formatChange(-3.27, 'percent')).toBe('−3.3');
    expect(formatChange(1.2, 'years')).toBe('+1.2');
    expect(formatChange(-1200, 'money')).toBe('−US$1,200');
    expect(formatChange(-0.04, 'percent')).toBe('0.0');
    expect(formatChange(0, 'percent')).toBe('0.0');
  });

  it('signs a growth rate and keeps its percent sign', () => {
    const growth = makeTrend({ measure: { type: 'latest' } });
    expect(formatIndicatorValue(growth, 2.14)).toBe('+2.1%');
    expect(formatIndicatorValue(makeTrend(), 2.14)).toBe('+2.1');
    expect(formatIndicatorValue(makeIndicator(), 2.14)).toBe('2.1%');
  });

  it('formats thresholds and compact ticks', () => {
    expect([1500, 4000, 50000].map((value) => formatTick(MONEY, value))).toEqual(['1.5k', '4k', '50k']);
    expect([-2, 0.25].map((value) => formatTick(makeTrend(), value))).toEqual(['−2', '+0.25']);
    expect(formatThreshold(MONEY, 1500)).toBe('US$1,500');
  });

  it('formats populations', () => {
    expect(formatPopulation(212_812_405)).toBe('212.8 million');
    expect(formatPopulation(1_450_935_791)).toBe('1.45 billion');
    expect(formatPopulation(9_646)).toBe('9,646');
  });

  it('formats ordinals', () => {
    expect([1, 2, 3, 6, 11, 12, 13, 21, 112].map(formatOrdinal)).toEqual([
      '1st',
      '2nd',
      '3rd',
      '6th',
      '11th',
      '12th',
      '13th',
      '21st',
      '112th',
    ]);
  });
});
