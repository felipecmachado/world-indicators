import { describe, expect, it } from 'vitest';
import { fillUsInflation } from './us-inflation.mjs';

const BRAZIL = [4.59, 4.37, null];

function fill(figures) {
  const values = { BRA: BRAZIL, USA: figures };
  return fillUsInflation({ code: 'FP.CPI.TOTL.ZG', periods: ['2023', '2024', '2025'], values })
    .values;
}

describe('fillUsInflation', () => {
  it('fills 2025 of the United States alone with the change between the two averages', () => {
    const { BRA, USA } = fill([4.12, 2.95, null]);
    expect(BRA).toEqual(BRAZIL);
    expect(USA.slice(0, 2)).toEqual([4.12, 2.95]);
    expect(USA[2]).toBeCloseTo(2.6313, 4);
  });

  it('keeps the figure of the World Bank once there is one, even a zero', () => {
    expect(fill([4.12, 2.95, 2.7]).USA).toEqual([4.12, 2.95, 2.7]);
    expect(fill([4.12, 2.95, 0]).USA).toEqual([4.12, 2.95, 0]);
  });

  it('leaves a gap in another year empty', () => {
    expect(fill([null, 2.95, 2.7]).USA).toEqual([null, 2.95, 2.7]);
  });

  it('rejects a file without the United States', () => {
    expect(() => fill(undefined)).toThrow('no United States');
  });
});
