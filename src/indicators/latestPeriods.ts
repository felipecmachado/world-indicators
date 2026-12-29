import latestPeriods from './latestPeriods.json';
import type { Period } from './periods';
import type { IndicatorId } from './types';

export const LATEST_PERIODS: Readonly<Record<IndicatorId, Period>> = latestPeriods;
