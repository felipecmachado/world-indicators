import { describe, expect, it } from 'vitest';
import { makeCountries, makePopulation } from './placeFixtures';
import { buildPlaces, isPlaceId, isPowerId, isRegionId, PLACE_IDS } from './places';

const COUNTRIES = makeCountries({
  BRA: 'South America',
  CAN: 'North America',
  FRA: 'Europe',
  RUS: 'Europe',
  TUV: 'Oceania',
  ATA: 'Oceania',
});
const POPULATION = makePopulation({
  BRA: [1, 1, 1, 1],
  CAN: [1, 1, 1, 1],
  FRA: [1, 1, 1, 1],
  RUS: [1, 1, null, null],
  ATA: [null, null, null, null],
});

describe('buildPlaces', () => {
  const places = buildPlaces(COUNTRIES, POPULATION);

  it('joins the two Americas and leaves out who has no population figure', () => {
    expect(places.americas.members).toEqual(['BRA', 'CAN']);
    expect(places.world.members).toEqual(['BRA', 'CAN', 'FRA', 'RUS']);
    expect(places.oceania.members).toEqual([]);
  });

  it('keeps the members of a bloc that are on the map', () => {
    expect(places.g7.members).toEqual(['CAN', 'FRA']);
    expect(places.eu.members).toEqual(['FRA']);
    expect(places.brics.members).toEqual(['BRA', 'RUS']);
  });

  it('counts a country in every list of powers that holds it', () => {
    expect(places.greatpowers.members).toEqual(['RUS', 'FRA']);
    expect(places.middlepowers.members).toEqual(['BRA', 'CAN']);
    expect(places.emergingpowers.members).toEqual(['BRA', 'RUS']);
  });

  it('holds every place under its own id', () => {
    expect(PLACE_IDS.map((id) => places[id].id)).toEqual(PLACE_IDS);
  });
});

describe('isPlaceId', () => {
  it('tells a place from any other word', () => {
    expect(isPlaceId('g20')).toBe(true);
    expect(isPlaceId('bra')).toBe(false);
    expect(isRegionId('africa')).toBe(true);
    expect(isRegionId('brics')).toBe(false);
    expect(isRegionId('greatpowers')).toBe(false);
    expect(isPowerId('greatpowers')).toBe(true);
    expect(isPowerId('g7')).toBe(false);
  });
});
