import { getBandIndex, getBands, getScalePosition, getTicks } from './bands';
import type { Band, ScaleTick } from './bands';
import type { CountryFill } from '../theme/fill';
import { NO_DATA_FILL } from './colors';
import { formatIndicatorValue } from './format';
import { planMeasure, type Measurement } from './measurements';
import type { Period } from './periods';
import { WORLD_CODE } from './series';
import type { Indicator, ScaleCaptions, Series } from './types';

export interface CountedBand extends Band {
  countryCount: number;
}

export interface WorldMarker {
  value: number;
  text: string;
  bandIndex: number;
  position: number;
}

export interface Extreme {
  value: number;
  text: string;
  countries: string[];
}

export interface Extremes {
  lowest: Extreme;
  highest: Extreme;
}

export interface IndicatorView {
  indicator: Indicator;
  series: Series;
  latestPeriod: Period;
  period: string;
  measurements: ReadonlyMap<string, Measurement>;
  bands: CountedBand[];
  ticks: ScaleTick[];
  captions: ScaleCaptions;
  withData: number;
  withoutData: number;
  estimateCount: number;
  world: WorldMarker | null;
  extremes: Extremes | null;
  getBandIndex(iso3: string): number | null;
  getFill(iso3: string): CountryFill;
}

type CountryMeasurement = [iso3: string, measurement: Measurement];

export function isEstimate({ estimatedPeriods }: Measurement): boolean {
  return estimatedPeriods.length > 0;
}

function getExtreme(indicator: Indicator, entries: CountryMeasurement[], value: number): Extreme {
  return {
    value,
    text: formatIndicatorValue(indicator, value),
    countries: entries.filter((entry) => entry[1].value === value).map(([iso3]) => iso3),
  };
}

function getExtremes(indicator: Indicator, entries: CountryMeasurement[]): Extremes | null {
  if (entries.length === 0) return null;
  const numbers = entries.map(([, { value }]) => value);
  return {
    lowest: getExtreme(indicator, entries, Math.min(...numbers)),
    highest: getExtreme(indicator, entries, Math.max(...numbers)),
  };
}

function getWorldMarker(indicator: Indicator, world: Measurement | null): WorldMarker | null {
  if (!world) return null;
  const { value } = world;
  const { thresholds } = indicator.scale;
  return {
    value,
    text: formatIndicatorValue(indicator, value),
    bandIndex: getBandIndex(value, thresholds),
    position: getScalePosition(value, thresholds),
  };
}

export function buildIndicatorView(
  indicator: Indicator,
  series: Series,
  countryCodes: readonly string[],
): IndicatorView {
  const plan = planMeasure(indicator.measure, series, countryCodes);
  if (plan === null) throw new Error(`${series.code} covers too few countries in any period`);

  const entries = countryCodes.flatMap((iso3): CountryMeasurement[] => {
    const measurement = plan.measure(iso3);
    return measurement ? [[iso3, measurement]] : [];
  });
  const measurements = new Map(entries);
  const bandIndexes = new Map(
    entries.map(([iso3, { value }]) => [iso3, getBandIndex(value, indicator.scale.thresholds)]),
  );
  const bands = getBands(indicator).map((band, index) => ({
    ...band,
    countryCount: [...bandIndexes.values()].filter((other) => other === index).length,
  }));
  const findBandIndex = (iso3: string) => bandIndexes.get(iso3) ?? null;
  const measured = entries.filter(([, measurement]) => !isEstimate(measurement));

  return {
    indicator,
    series,
    latestPeriod: plan.latestPeriod,
    period: plan.label,
    measurements,
    bands,
    ticks: getTicks(indicator),
    captions: indicator.scale.captions,
    withData: entries.length,
    withoutData: countryCodes.length - entries.length,
    estimateCount: entries.length - measured.length,
    world: getWorldMarker(indicator, plan.measure(WORLD_CODE)),
    extremes: getExtremes(indicator, measured),
    getBandIndex: findBandIndex,
    getFill(iso3) {
      const index = findBandIndex(iso3);
      const measurement = measurements.get(iso3);
      if (index === null || !measurement) return NO_DATA_FILL;
      return { color: bands[index].color, pattern: isEstimate(measurement) ? 'estimate' : 'solid' };
    },
  };
}
