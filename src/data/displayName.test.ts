import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Language } from '../i18n/languages';
import { getDisplayName, getMapLabel } from './displayName';
import type { Country, WorldTopology } from './types';

const topology: WorldTopology = JSON.parse(readFileSync('public/data/world.topo.json', 'utf8'));
const countries = topology.objects.countries.geometries.map(({ properties }) => properties as Country);

function find(iso3: string): Country {
  return countries.find((country) => country.iso3 === iso3)!;
}

describe('country names', () => {
  it.each([
    ['IRN', 'Iran', 'Irã', 'Irán'],
    ['POL', 'Poland', 'Polônia', 'Polonia'],
    ['VNM', 'Vietnam', 'Vietnã', 'Vietnam'],
    ['KEN', 'Kenya', 'Quênia', 'Kenia'],
    ['XKX', 'Kosovo', 'Kosovo', 'Kosovo'],
    ['FRA', 'France', 'França', 'Francia'],
    ['MMR', 'Myanmar', 'Mianmar', 'Myanmar'],
    ['CIV', "Côte d'Ivoire", 'Costa do Marfim', 'Costa de Marfil'],
  ])('names %s in each language', (iso3, english, portuguese, spanish) => {
    const names = (['en', 'pt-BR', 'es'] as Language[]).map((language) =>
      getDisplayName(language, find(iso3)),
    );
    expect(names).toEqual([english, portuguese, spanish]);
  });

  it('shortens long names on the map only', () => {
    const congo = find('COD');
    expect(getMapLabel('en', congo)).toBe('Dem. Rep. Congo');
    expect(getMapLabel('pt-BR', congo)).toBe('Rep. Dem. do Congo');
    expect(getDisplayName('pt-BR', congo)).toBe('República Democrática do Congo');
    expect(getMapLabel('es', congo)).toBe('Rep. Dem. del Congo');
    expect(getDisplayName('es', congo)).toBe('República Democrática del Congo');
  });

  it('has a translated name for every shape', () => {
    expect(countries.filter(({ names }) => !names?.['pt-BR'] || !names.es)).toEqual([]);
  });
});
