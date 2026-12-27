import type { FormatSeriesValue } from '../chart/describeHistory';
import type { Messages } from '../../i18n';
import { markEstimate } from '../../indicators';
import type { ComparedHistory } from './compareScale';

export interface YearFigure {
  iso3: string;
  name: string;
  color: string | null;
  value: number | null;
  text: string | null;
}

export function listYearFigures(
  messages: Messages,
  histories: readonly ComparedHistory[],
  index: number,
  format: FormatSeriesValue,
): YearFigure[] {
  return histories
    .map(({ iso3, name, color, history }): YearFigure => {
      const { value, isEstimate } = history[index];
      const text = value === null ? null : markEstimate(messages, format(value), isEstimate);
      return { iso3, name, color, value, text };
    })
    .sort((a, b) => (b.value ?? -Infinity) - (a.value ?? -Infinity) || 0);
}

export function describeYearFigures(messages: Messages, figures: readonly YearFigure[]): string {
  return figures.map(({ name, text }) => `${name} ${text ?? messages.noFigure}`).join(', ');
}
