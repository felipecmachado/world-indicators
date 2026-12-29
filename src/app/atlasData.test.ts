import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { WorldTopology } from '../data/types';
import { getMessages } from '../i18n/messages';
import {
  buildComparison,
  buildCountryView,
  INDICATORS,
  LATEST_PERIODS,
  SERIES_CODES,
  type Series,
} from '../indicators';
import { parseSeries } from '../indicators/parseSeries';
import { buildView, createDataBuilder, type AtlasData } from './atlasData';
import { FIGURE_CODES } from './loadOrder';
import { resolveView } from './viewChoice';
import { parseViewLink } from './viewLink';

const EN = getMessages('en');
const LIFE_EXPECTANCY = 'SP.DYN.LE00.IN';
const FERTILITY = 'SP.DYN.TFRT.IN';
const FOREST = 'AG.LND.FRST.ZS';

function readData<T>(file: string): T {
  return JSON.parse(readFileSync(`public/data/${file}`, 'utf8'));
}

const topology: WorldTopology = readData('world.topo.json');
const seriesByCode = new Map(
  SERIES_CODES.map((code) => [code, parseSeries(readData(`indicators/${code}.json`))!]),
);

function pick(...codes: string[]): Map<string, Series> {
  return new Map(codes.map((code) => [code, seriesByCode.get(code)!]));
}

function show(link: string, { byIndicator, countryCodes }: AtlasData) {
  const choice = parseViewLink(link);
  const { coverage, series } = byIndicator.get(choice.indicator.id)!;
  const resolved = resolveView(choice, coverage);
  return { resolved, view: buildView(resolved, series, countryCodes) };
}

describe('createDataBuilder', () => {
  it('draws the same map from one file as from all of them', () => {
    const link = 'life-expectancy-change-5y-2015';
    const alone = createDataBuilder(topology)(pick(LIFE_EXPECTANCY));
    const complete = createDataBuilder(topology)(seriesByCode);
    const [first, last] = [alone, complete].map((data) => show(link, data).view);
    expect([...alone.byIndicator.keys()]).toEqual(['life-expectancy']);
    expect([...first.measurements]).toEqual([...last.measurements]);
    expect([first.bands, first.span]).toEqual([last.bands, last.span]);
  });

  it('keeps what it built when an unrelated file arrives', () => {
    const build = createDataBuilder(topology);
    const before = build(pick(LIFE_EXPECTANCY, FERTILITY));
    const after = build(pick(LIFE_EXPECTANCY, FERTILITY, FOREST));
    expect(after.byIndicator.get('life-expectancy')).toBe(before.byIndicator.get('life-expectancy'));
    expect(after.countryCodes).toBe(before.countryCodes);
    expect(after.figures).toBe(before.figures);
    expect([before.spans.has('forest-area'), after.spans.has('forest-area')]).toEqual([false, true]);
  });

  it('has the facts of an explanation as soon as its file is in', () => {
    const { facts } = createDataBuilder(topology)(pick(LIFE_EXPECTANCY));
    expect([...facts.keys()]).toEqual(['life-expectancy']);
    const { first, span, countryCount } = facts.get('life-expectancy')!;
    expect([first, span]).toEqual(['2000', { from: null, to: '2024' }]);
    expect(countryCount).toBeGreaterThan(200);
  });

  it('marks the figures of the sheet and the comparison that are still to come', () => {
    const data = createDataBuilder(topology)(pick(LIFE_EXPECTANCY, FERTILITY));
    const { resolved, view } = show('life-expectancy', data);
    const { headline, facts } = buildCountryView(EN, view, 'BRA', data.figures);
    expect(headline).not.toBeNull();
    const arrivedFacts = facts.filter(({ isPending }) => !isPending);
    expect(arrivedFacts.map(({ id, latest }) => [id, latest !== null])).toEqual([['fertility', true]]);

    const rows = buildComparison(EN, {
      view,
      codes: ['BRA', 'ARG'],
      changeWindow: resolved.changeWindow,
      countryCodes: data.countryCodes,
      source: data.figures,
    });
    const arrivedRows = rows.filter(({ isPending }) => !isPending);
    expect(arrivedRows.map(({ id }) => id)).toEqual(['level', 'change', 'fertility']);
  });

  it('has nothing to come once every file is in', () => {
    const data = createDataBuilder(topology)(seriesByCode);
    const { view } = show('life-expectancy', data);
    const { facts } = buildCountryView(EN, view, 'BRA', data.figures);
    expect(facts.some(({ isPending }) => isPending)).toBe(false);
    expect(data.spans.size).toBe(data.byIndicator.size);
  });

  it('needs only the listed files for the figures of the sheet and the comparison', () => {
    const listed = createDataBuilder(topology)(pick(...FIGURE_CODES));
    const complete = createDataBuilder(topology)(seriesByCode);
    for (const { id } of INDICATORS) {
      const { resolved, view } = show(id, complete);
      const read = ({ figures, countryCodes }: AtlasData) => [
        buildCountryView(EN, view, 'BRA', figures),
        buildComparison(EN, {
          view,
          codes: ['BRA', 'ARG'],
          changeWindow: resolved.changeWindow,
          countryCodes,
          source: figures,
        }),
      ];
      expect(read(listed), id).toEqual(read(complete));
    }
  });
});

describe('the shipped latest periods', () => {
  it('match the series the app ships: run "npm run build:latest" when they do not', () => {
    const { spans } = createDataBuilder(topology)(seriesByCode);
    expect(LATEST_PERIODS).toEqual(Object.fromEntries([...spans].map(([id, { to }]) => [id, to])));
  });
});
