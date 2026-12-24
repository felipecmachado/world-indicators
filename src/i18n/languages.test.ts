import { afterEach, describe, expect, it, vi } from 'vitest';
import { detectLanguage, LANGUAGE_OPTIONS } from './languages';
import { readSavedLanguage, saveLanguage } from './savedLanguage';

describe('detectLanguage', () => {
  it('prefers the saved choice', () => {
    expect(detectLanguage('es', ['pt-BR'])).toBe('es');
    expect(detectLanguage('en', ['pt-BR'])).toBe('en');
  });

  it.each([
    [['pt-PT'], 'pt-BR'],
    [['pt'], 'pt-BR'],
    [['es-419', 'en'], 'es'],
    [['en-GB', 'pt-BR'], 'en'],
    [['de-DE', 'es-MX'], 'es'],
    [['fr'], 'en'],
    [[], 'en'],
  ])('reads %j as %s', (browserLanguages, language) => {
    expect(detectLanguage(null, browserLanguages)).toBe(language);
    expect(detectLanguage('klingon', browserLanguages)).toBe(language);
  });
});

describe('LANGUAGE_OPTIONS', () => {
  it('names each language in its own language', () => {
    expect(LANGUAGE_OPTIONS.map(({ name }) => name)).toEqual(['English', 'Português', 'Español']);
  });
});

describe('saved language', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('comes back as it was saved', () => {
    const entries = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => entries.get(key) ?? null,
      setItem: (key: string, value: string) => entries.set(key, value),
    });
    expect(readSavedLanguage()).toBeNull();
    saveLanguage('pt-BR');
    expect(readSavedLanguage()).toBe('pt-BR');
  });

  it('does without storage when the frame forbids it', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new DOMException('denied', 'SecurityError');
      },
      setItem: () => {
        throw new DOMException('denied', 'SecurityError');
      },
    });
    expect(readSavedLanguage()).toBeNull();
    expect(() => saveLanguage('es')).not.toThrow();
  });
});
