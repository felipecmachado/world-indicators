import { describe, expect, it } from 'vitest';
import { searchCountries, type SearchLanguage } from './searchCountries';
import type { Country } from './types';

function makeCountry(iso3: string, name: string, portuguese: string, nameLong = name): Country {
  return {
    iso3,
    name,
    nameLong,
    names: { 'pt-BR': portuguese },
    continent: 'Africa',
    mapColor: 1,
    labelX: 0,
    labelY: 0,
    labelRank: 1,
    popEst: 0,
  };
}

const COUNTRIES = [
  makeCountry('GNB', 'Guinea-Bissau', 'Guiné-Bissau'),
  makeCountry('PNG', 'Papua New Guinea', 'Papua-Nova Guiné'),
  makeCountry('GIN', 'Guinea', 'Guiné'),
  makeCountry('DEU', 'Germany', 'Alemanha'),
];
const ENGLISH: SearchLanguage = { language: 'en', locale: 'en-US' };
const PORTUGUESE: SearchLanguage = { language: 'pt-BR', locale: 'pt-BR' };

function find(language: SearchLanguage, query: string): string[] {
  return searchCountries(language, COUNTRIES, query).map(({ iso3 }) => iso3);
}

describe('searchCountries', () => {
  it('puts the names that start with the query first, then sorts by name', () => {
    expect(find(ENGLISH, 'guinea')).toEqual(['GIN', 'GNB', 'PNG']);
    expect(find(ENGLISH, ' new GUI ')).toEqual(['PNG']);
  });

  it('ignores accents and knows the English names in every language', () => {
    expect(find(PORTUGUESE, 'guine')).toEqual(['GIN', 'GNB', 'PNG']);
    expect(find(PORTUGUESE, 'alemanha')).toEqual(['DEU']);
    expect(find(PORTUGUESE, 'germany')).toEqual(['DEU']);
    expect(find(ENGLISH, 'alemanha')).toEqual([]);
  });

  it('lists every country without a query', () => {
    expect(find(ENGLISH, '')).toHaveLength(COUNTRIES.length);
  });
});
