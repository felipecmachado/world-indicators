import { useCallback, useState } from 'react';
import type { IndicatorLens } from '../indicators';
import { getScaleId, NO_BANDS, toggleBand } from './bandSelection';

export interface BandSelection {
  indexes: readonly number[];
  toggle: (index: number) => void;
  clear: () => void;
}

export function useBandSelection(lens: IndicatorLens | null): BandSelection {
  const [choice, setChoice] = useState(NO_BANDS);
  const scaleId = lens && getScaleId(lens);
  if (scaleId !== null && scaleId !== choice.scaleId) setChoice({ scaleId, indexes: [] });
  const toggle = useCallback(
    (index: number) => setChoice((current) => toggleBand(current, index)),
    [],
  );
  const clear = useCallback(() => setChoice((current) => ({ ...current, indexes: [] })), []);
  return { indexes: choice.indexes, toggle, clear };
}
