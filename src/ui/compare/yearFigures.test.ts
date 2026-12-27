import { expect, it } from 'vitest';
import { getMessages } from '../../i18n/messages';
import type { SeriesValue } from '../../indicators';
import type { ComparedHistory } from './compareScale';
import { describeYearFigures, listYearFigures } from './yearFigures';

const EN = getMessages('en');

function makeCompared(name: string, value: SeriesValue, isEstimate = false): ComparedHistory {
  return {
    iso3: name,
    name,
    color: '#000',
    history: [{ period: '2015', value, isEstimate }],
    judged: null,
  };
}

it('reads one year for every country, the highest first and the missing ones last', () => {
  const histories = [
    makeCompared('India', null),
    makeCompared('Brazil', 4),
    makeCompared('Chad', null),
    makeCompared('China', 7, true),
  ];
  const figures = listYearFigures(EN, histories, 0, (value) => `${value}%`);
  expect(describeYearFigures(EN, figures)).toBe(
    'China 7% est., Brazil 4%, India no figure, Chad no figure',
  );
});
