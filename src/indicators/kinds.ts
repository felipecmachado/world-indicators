import { isOutput, isQuarterly, isSparse } from './lens';
import type { Indicator, KindMark } from './types';

export const KEY_MARKS: readonly KindMark[] = [
  'higher-better',
  'lower-better',
  'world-share',
  'estimates',
  'sparse',
  'quarterly',
];

export function listKinds(indicator: Indicator): KindMark[] {
  const { goodDirection } = indicator.change;
  const marks: readonly (KindMark | false)[] = [
    goodDirection === 'up' && 'higher-better',
    goodDirection === 'down' && 'lower-better',
    isOutput(indicator) && 'world-share',
    indicator.estimates === 'some' && 'some-estimates',
    indicator.estimates === 'marked' && 'marked-estimates',
    indicator.estimates === 'all' && 'estimates',
    isSparse(indicator) && 'sparse',
    isQuarterly(indicator) && 'quarterly',
  ];
  return marks.filter((mark) => mark !== false);
}
