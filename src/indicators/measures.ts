import type { IndicatorMeasure, QuarterlyMeasure } from './types';

export function isChange(measure: IndicatorMeasure): boolean {
  return measure.type === 'change' || measure.type === 'quarter-change';
}

export function isQuarterly(measure: IndicatorMeasure): measure is QuarterlyMeasure {
  return measure.type === 'latest-quarter' || measure.type === 'quarter-change';
}
