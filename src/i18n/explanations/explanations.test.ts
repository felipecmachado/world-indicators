import { describe, expect, it } from 'vitest';
import { INDICATORS, type IndicatorId } from '../../indicators';
import { LANGUAGE_OPTIONS } from '../languages';
import { getMessages } from '../messages';
import type { ExplanationTexts } from '../phrases';

type ExplanationPart = keyof ExplanationTexts;

const LANGUAGES = LANGUAGE_OPTIONS.map(({ language }) => language);
const LIMITS: Record<ExplanationPart, number> = {
  line: 70,
  measures: 160,
  keepInMind: 240,
};
const LONGER_KEEP_IN_MIND: Partial<Record<IndicatorId, number>> = { inflation: 450 };
const PARTS: readonly ExplanationPart[] = ['line', 'measures', 'keepInMind'];

describe.each(LANGUAGES)('explanation texts in %s', (language) => {
  const { explanations } = getMessages(language);

  it('cover the catalogue, in its order, with every part', () => {
    expect(Object.keys(explanations)).toEqual(INDICATORS.map(({ id }) => id));
    for (const { id } of INDICATORS) {
      expect(Object.keys(explanations[id]), id).toEqual(Object.keys(LIMITS));
    }
  });

  const getLimit = (id: IndicatorId, part: ExplanationPart) =>
    (part === 'keepInMind' ? LONGER_KEEP_IN_MIND[id] : undefined) ?? LIMITS[part];

  it.each(PARTS)('fit their places in %s', (part) => {
    for (const { id } of INDICATORS) {
      const text = explanations[id][part];
      expect(text, id).toBe(text.trim());
      expect(text, id).not.toBe('');
      expect([...text].length, id).toBeLessThanOrEqual(getLimit(id, part));
      expect(text.endsWith('.'), id).toBe(part !== 'line');
    }
  });
});
