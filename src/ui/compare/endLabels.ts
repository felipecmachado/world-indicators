import type { Messages } from '../../i18n';
import { markEstimate, type PeriodValue } from '../../indicators';
import type { FormatSeriesValue } from '../chart/describeHistory';
import type { MeasureText } from '../chart/useTextWidth';
import type { ComparedHistory } from './compareScale';

export interface EndLabels {
  texts: string[];
  width: number;
}

export const LABEL_FONT_SIZE = 13.5;
const BOLD = 600;

function describeEnd(
  messages: Messages,
  history: readonly PeriodValue[],
  format: FormatSeriesValue,
): string {
  const last = history.findLast(({ value }) => value !== null);
  return last && last.value !== null
    ? markEstimate(messages, format(last.value), last.isEstimate)
    : '';
}

function fitName(name: string, figure: string, fits: (text: string) => boolean): string {
  const write = (length: number) =>
    `${length < name.length ? `${name.slice(0, length).trimEnd()}…` : name} ${figure}`;
  let length = name.length;
  while (length > 1 && !fits(write(length))) length -= 1;
  return write(length);
}

export function labelEnds(
  messages: Messages,
  histories: readonly ComparedHistory[],
  format: FormatSeriesValue,
  measure: MeasureText,
  room: number,
): EndLabels {
  const getWidth = (text: string) => measure(text, LABEL_FONT_SIZE, BOLD);
  const texts = histories.map(({ name, history }) =>
    fitName(name, describeEnd(messages, history, format), (text) => getWidth(text) <= room),
  );
  return { texts, width: Math.ceil(Math.max(0, ...texts.map(getWidth))) };
}
