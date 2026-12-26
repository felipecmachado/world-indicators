import { getBandIndex, getBands, getScalePosition, getTicks } from './bands';
import type { Band, ScaleTick } from './bands';
import type { CountryFill } from '../theme/fill';
import { NO_DATA_FILL, NO_OUTPUT_FILL } from './colors';
import { isOutput } from './lens';
import {
  dropEuroAreaRepeats,
  getScaleValue,
  hidesChange,
  isEstimate,
  isRanked,
  planMeasure,
  producesNone,
  type Measurement,
} from './measurements';
import type { Period, PeriodSpan } from './periods';
import { getValueIn, WORLD_CODE } from './series';
import type { IndicatorLens, IndicatorScale, Series, SeriesValue } from './types';

export interface CountedBand extends Band {
  countryCount: number;
}

export interface WorldMarker {
  value: number;
  bandIndex: number;
  position: number;
}

export interface Extreme {
  value: number;
  countries: string[];
}

export interface Extremes {
  lowest: Extreme;
  highest: Extreme;
}

export interface IndicatorView {
  lens: IndicatorLens;
  series: Series;
  span: PeriodSpan;
  isLatest: boolean;
  measurements: ReadonlyMap<string, Measurement>;
  bands: CountedBand[];
  ticks: ScaleTick[];
  withData: number;
  withoutData: number;
  estimateCount: number;
  noOutputCount: number;
  belowFloorCount: number;
  repeatedCount: number;
  world: WorldMarker | null;
  worldOutput: SeriesValue;
  extremes: Extremes | null;
  getBandIndex(iso3: string): number | null;
  getFill(iso3: string): CountryFill;
}

type CountryMeasurement = [iso3: string, measurement: Measurement];

function getExtreme(entries: CountryMeasurement[], value: number): Extreme {
  return {
    value,
    countries: entries.filter((entry) => entry[1].value === value).map(([iso3]) => iso3),
  };
}

function getExtremes(entries: CountryMeasurement[]): Extremes | null {
  if (entries.length === 0) return null;
  const numbers = entries.map(([, { value }]) => value);
  return {
    lowest: getExtreme(entries, Math.min(...numbers)),
    highest: getExtreme(entries, Math.max(...numbers)),
  };
}

function getWorldMarker(
  { thresholds }: IndicatorScale,
  world: Measurement | null,
): WorldMarker | null {
  if (!world) return null;
  const { value } = world;
  return {
    value,
    bandIndex: getBandIndex(value, thresholds),
    position: getScalePosition(value, thresholds),
  };
}

export function buildIndicatorView(
  lens: IndicatorLens,
  series: Series,
  countryCodes: readonly string[],
  chosenYear: Period | null = null,
): IndicatorView {
  const plan = planMeasure(lens, series, countryCodes, chosenYear);
  if (plan === null) throw new Error(`${series.code} covers too few countries in any period`);

  const entries = countryCodes.flatMap((iso3): CountryMeasurement[] => {
    const measurement = plan.measure(iso3);
    return measurement ? [[iso3, measurement]] : [];
  });
  const measurements = new Map(entries);
  const bandIndexes = new Map(
    entries
      .filter(([, measurement]) => !producesNone(measurement) && !hidesChange(measurement))
      .map(([iso3, measurement]) => [
        iso3,
        getBandIndex(getScaleValue(measurement), lens.scale.thresholds),
      ]),
  );
  const counted = new Set(dropEuroAreaRepeats(measurements.values()));
  const countedEntries = entries.filter(([, measurement]) => counted.has(measurement));
  const bands = getBands(lens.scale).map((band, index) => ({
    ...band,
    countryCount: countedEntries.filter(([iso3]) => bandIndexes.get(iso3) === index).length,
  }));
  const findBandIndex = (iso3: string) => bandIndexes.get(iso3) ?? null;
  const hasOutput = isOutput(lens.indicator);

  return {
    lens,
    series,
    span: plan.span,
    isLatest: chosenYear === null,
    measurements,
    bands,
    ticks: getTicks(lens.scale),
    withData: entries.length,
    withoutData: countryCodes.length - entries.length,
    estimateCount: entries.filter(([, measurement]) => isEstimate(measurement)).length,
    noOutputCount: entries.filter(([, measurement]) => producesNone(measurement)).length,
    belowFloorCount: entries.filter(([, measurement]) => hidesChange(measurement)).length,
    repeatedCount: entries.length - countedEntries.length,
    world: hasOutput ? null : getWorldMarker(lens.scale, plan.measure(WORLD_CODE)),
    worldOutput: hasOutput ? getValueIn(series, WORLD_CODE, plan.span.to).value : null,
    extremes: getExtremes(entries.filter(([, measurement]) => isRanked(measurement))),
    getBandIndex: findBandIndex,
    getFill(iso3) {
      const index = findBandIndex(iso3);
      const measurement = measurements.get(iso3);
      if (!measurement) return NO_DATA_FILL;
      if (index === null) return NO_OUTPUT_FILL;
      return { color: bands[index].color, pattern: isEstimate(measurement) ? 'estimate' : 'solid' };
    },
  };
}
