import { describe, expect, it } from 'vitest';
import { getPreposition } from './portuguesePreposition';

describe('getPreposition', () => {
  it.each([
    ['no', ['Brasil', 'Canadá', 'Japão', 'Quênia', 'Sri Lanka', 'Camboja', 'Reino Unido', 'Haiti']],
    ['na', ['Argentina', 'China', 'Costa Rica', 'África do Sul', 'Coreia do Sul', 'Guiné-Bissau']],
    ['na', ['República Democrática do Congo', 'Papua-Nova Guiné', 'Ilha Norfolk', 'Guiné']],
    ['nos', ['Estados Unidos', 'Emirados Árabes Unidos', 'Países Baixos']],
    ['nas', ['Filipinas', 'Ilhas Salomão', 'Bahamas']],
    ['em', ['Portugal', 'Cuba', 'Angola', 'Israel', 'São Tomé e Príncipe', 'Moçambique']],
  ])('is %s for %j', (preposition, countries) => {
    expect(countries.map(getPreposition)).toEqual(countries.map(() => preposition));
  });
});
