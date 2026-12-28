import { describe, expect, it } from 'vitest';
import { splitMatch } from './splitMatch';

describe('splitMatch', () => {
  it.each([
    ['Guinea-Bissau', 'gu', '', 'Gu', 'inea-Bissau'],
    ['Nicaragua', 'GU', 'Nicara', 'gu', 'a'],
    ['Türkiye', 'turk', '', 'Türk', 'iye'],
    ['São Tomé e Príncipe', 'tome', 'São ', 'Tomé', ' e Príncipe'],
    ['South Korea', 'sou kor', '', 'Sou', 'th Korea'],
  ])('finds the match in %s for "%s"', (name, query, before, match, after) => {
    expect(splitMatch(name, query)).toEqual({ before, match, after });
  });

  it('has nothing to mark without a match in the shown name', () => {
    expect(splitMatch('Brazil', '')).toBeNull();
    expect(splitMatch('Brazil', 'arg')).toBeNull();
  });
});
