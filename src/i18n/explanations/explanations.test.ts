import { describe, expect, it } from 'vitest';
import { INDICATORS } from '../../indicators';
import { LANGUAGE_OPTIONS } from '../languages';
import { getMessages } from '../messages';
import type { ExplanationTexts } from '../phrases';

const LANGUAGES = LANGUAGE_OPTIONS.map(({ language }) => language);
const LIMITS: Record<keyof ExplanationTexts, number> = {
  line: 70,
  measures: 160,
  keepInMind: 240,
};

describe.each(LANGUAGES)('explanation texts in %s', (language) => {
  const { explanations } = getMessages(language);

  it('cover the catalogue, in its order', () => {
    expect(Object.keys(explanations)).toEqual(INDICATORS.map(({ id }) => id));
  });

  it.each(INDICATORS)('fit their places for $id', ({ id }) => {
    const texts = explanations[id];
    expect(Object.keys(texts)).toEqual(Object.keys(LIMITS));
    for (const part of ['line', 'measures', 'keepInMind'] as const) {
      const text = texts[part];
      expect(text).toBe(text.trim());
      expect(text).not.toBe('');
      expect([...text].length).toBeLessThanOrEqual(LIMITS[part]);
      expect(text.endsWith('.')).toBe(part !== 'line');
    }
  });
});
