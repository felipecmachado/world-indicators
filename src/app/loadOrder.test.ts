import { describe, expect, it } from 'vitest';
import { getHistoryCodes, INDICATORS, SERIES_CODES } from '../indicators';
import { FIGURE_CODES, getNeededCodes, getReportCodes, getRestCodes, isHistoryPending } from './loadOrder';
import { parseViewLink } from './viewLink';

const YEARLY = 'UNE_2EAP_SEX_AGE_RT_A';
const QUARTERLY = 'UNE_DEAP_SEX_AGE_RT_Q';

describe('getNeededCodes', () => {
  it.each([
    ['', [YEARLY]],
    ['unemployment', [YEARLY]],
    ['unemployment-quarterly', [QUARTERLY]],
    ['big-mac-price-deu', ['big-mac-price']],
    ['life-expectancy-change-10y-2015', ['SP.DYN.LE00.IN']],
    ['life-expectancy-ledger-full', ['SP.DYN.LE00.IN']],
    ['life-expectancy-vs-bra-arg-mex-full', ['SP.DYN.LE00.IN', 'SP.POP.TOTL']],
    ['unemployment-bra', [YEARLY, QUARTERLY]],
    ['unemployment-quarterly-ledger', [QUARTERLY, YEARLY]],
    ['unemployment-quarterly-ranking', [QUARTERLY, YEARLY]],
    ['unemployment-vs-bra-arg', [YEARLY, 'SP.POP.TOTL', QUARTERLY]],
    ['unemployment-time', [YEARLY, 'SP.POP.TOTL', QUARTERLY]],
    ['unemployment-summary', [YEARLY, 'SP.POP.TOTL']],
    ['everywhere-life-expectancy-10y', ['SP.DYN.LE00.IN', 'SP.POP.TOTL']],
    ['life-expectancy-picked-bra-arg', ['SP.DYN.LE00.IN']],
    ['life-expectancy-g20', ['SP.DYN.LE00.IN', 'SP.POP.TOTL']],
    ['life-expectancy-world', ['SP.DYN.LE00.IN', 'SP.POP.TOTL']],
    ['population-g7', ['SP.POP.TOTL']],
    ['unemployment-quarterly-eu', [QUARTERLY, YEARLY, 'SP.POP.TOTL']],
  ])('starts #%s with %j', (link, codes) => {
    expect(getNeededCodes(parseViewLink(link))).toEqual(codes);
  });
});

describe('getRestCodes', () => {
  it.each(INDICATORS.map(({ id }) => id))(
    'lists the file of %s and the ones of the fixed parts, once each, and no other',
    (id) => {
      const choice = parseViewLink(id);
      const codes = getRestCodes(choice);
      expect(codes[0]).toBe(getHistoryCodes(choice.indicator).annual);
      const expected = new Set([choice.indicator.seriesCode, ...FIGURE_CODES]);
      expect(codes.toSorted()).toEqual([...expected].toSorted());
    },
  );

  it('leaves most files out', () => {
    expect(FIGURE_CODES.length).toBeLessThan(SERIES_CODES.length / 4);
  });

  it.each([
    'big-mac-price-vs-bra-arg',
    'big-mac-price-summary-picked-bra',
  ])('puts the compared indicators first for #%s', (link) => {
    const codes = getRestCodes(parseViewLink(link));
    expect(codes.indexOf('SP.POP.TOTL')).toBeLessThan(codes.indexOf(YEARLY));
  });
});

describe('isHistoryPending', () => {
  it('waits for the yearly and the quarterly file of an indicator that has both', () => {
    const { indicator } = parseViewLink('unemployment');
    expect(isHistoryPending(indicator, (code) => code === YEARLY)).toBe(true);
    expect(isHistoryPending(indicator, () => true)).toBe(false);
  });
});

describe('getReportCodes', () => {
  it('starts with the population and the indicators shown, then lists the others once', () => {
    const codes = getReportCodes('labour');
    expect(codes.slice(0, 3)).toEqual(['SP.POP.TOTL', YEARLY, 'youth-unemployment']);
    expect(codes).not.toContain(QUARTERLY);
    expect(codes.toSorted()).toEqual(SERIES_CODES.filter((code) => code !== QUARTERLY).toSorted());
  });
});
