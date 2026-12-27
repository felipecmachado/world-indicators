import { expect, it } from 'vitest';
import { getMessages } from '../../i18n/messages';
import type { ComparedHistory } from './compareScale';
import { labelEnds } from './endLabels';

const HISTORIES = ['Chad', 'United States'].map((name): ComparedHistory => ({
  iso3: name,
  name,
  color: null,
  history: [
    { period: '2024', value: 4, isEstimate: true },
    { period: '2025', value: null, isEstimate: false },
  ],
  judged: null,
}));

it('puts the last figure after the name, and shortens only the name', () => {
  const label = (room: number) =>
    labelEnds(getMessages('en'), HISTORIES, (value) => `${value}%`, (text) => text.length, room);
  const wide = label(40);
  expect(wide.texts).toEqual(['Chad 4% est.', 'United States 4% est.']);
  expect(wide.width).toBe(21);
  expect(label(15).texts).toEqual(['Chad 4% est.', 'United… 4% est.']);
});
