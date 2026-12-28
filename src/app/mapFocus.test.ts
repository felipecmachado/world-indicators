import { describe, expect, it } from 'vitest';
import { focusOnCountry, type MapFocus } from './mapFocus';

const GROUP: MapFocus = { codes: ['BRA', 'ARG'], bands: [2] };

describe('focusOnCountry', () => {
  it('keeps the scope while no country is open', () => {
    expect(focusOnCountry(null, [], GROUP)).toBe(GROUP);
  });

  it('leaves only the open country in colour, whatever the group and the colours', () => {
    expect(focusOnCountry('USA', [], GROUP)).toEqual({ codes: ['USA'], bands: [] });
  });

  it('keeps the compared countries in colour beside the open one', () => {
    const scope: MapFocus = { codes: ['BRA', 'USA'], bands: [] };
    expect(focusOnCountry('CHN', ['BRA', 'USA'], scope).codes).toEqual(['BRA', 'USA', 'CHN']);
    expect(focusOnCountry('BRA', ['BRA', 'USA'], scope).codes).toEqual(['BRA', 'USA']);
  });
});
