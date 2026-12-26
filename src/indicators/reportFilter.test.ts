import { describe, expect, it } from 'vitest';
import { COLLECTIONS } from './collections';
import { PLACE_INDICATORS } from './placeReport';
import {
  isReportFilter,
  listReportIndicators,
  listReportThemes,
  REPORT_GROUPS,
} from './reportFilter';

describe('the filter of the report', () => {
  it('offers everything, six collections and eleven themes', () => {
    const types = REPORT_GROUPS.map(({ type }) => type);
    expect(types.filter((type) => type === 'all')).toHaveLength(1);
    expect(types.filter((type) => type === 'collection')).toHaveLength(6);
    expect(types.filter((type) => type === 'theme')).toHaveLength(11);
    expect(types).toHaveLength(18);
  });

  it('names each choice once', () => {
    const ids = REPORT_GROUPS.map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(COLLECTIONS)('$id lists known indicators once', ({ id, indicatorIds }) => {
    const group = REPORT_GROUPS.find((listed) => listed.id === id);
    const isQuarterly = (listed: string) => listed === 'unemployment-quarterly';
    expect(new Set(indicatorIds).size).toBe(indicatorIds.length);
    expect(group?.indicators.map((indicator) => indicator.id)).toEqual(
      indicatorIds.filter((listed) => !isQuarterly(listed)),
    );
  });

  it('shows every indicator with a yearly figure at first', () => {
    expect(listReportIndicators('all')).toEqual(PLACE_INDICATORS);
  });

  it.each(REPORT_GROUPS.map(({ id }) => id))(
    'keeps the order of the catalogue in %s, without gaps',
    (id) => {
      const listed = listReportIndicators(id);
      expect(listed.length).toBeGreaterThan(0);
      expect(PLACE_INDICATORS.filter((indicator) => listed.includes(indicator))).toEqual(listed);
      expect(listReportThemes(listed).flatMap(({ indicators }) => indicators)).toHaveLength(listed.length);
    },
  );

  it('names each theme once', () => {
    const categories = listReportThemes(PLACE_INDICATORS).map(({ category }) => category);
    expect(new Set(categories).size).toBe(categories.length);
  });

  it.each(['recent', 'climate', ''])('does not know "%s"', (word) => {
    expect(isReportFilter(word)).toBe(false);
  });
});
