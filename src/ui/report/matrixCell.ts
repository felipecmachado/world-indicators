import type { Messages } from '../../i18n';
import {
  createChangeLens,
  formatFloor,
  formatPlaceChange,
  formatPlaceFigure,
  getBandIndex,
  getBands,
  getPlaceName,
  isEstimate,
  markEstimate,
  type ChangeWindow,
  type Indicator,
  type PlaceReport,
} from '../../indicators';
import { LABEL_INK, pickReadable, type FillInk } from '../../theme/fill';

export type CellKind = 'judged' | 'moved' | 'missing' | 'no-change' | 'no-output' | 'below-floor';

export interface MatrixCell {
  kind: CellKind;
  color: string | null;
  ink: string | null;
  text: string;
  isSlowing: boolean;
  description: string;
}

export const MOVED_COLOR = '#b9ab8b';
const CELL_INK: FillInk = { ink: '#150b04', light: LABEL_INK.light };

function getColor({ indicator, windowYears, change, verdict }: PlaceReport): string | null {
  if (windowYears === null || change === null || verdict === null) return null;
  if (indicator.change.goodDirection === null && verdict !== 'steady') return MOVED_COLOR;
  const { scale } = createChangeLens(indicator, windowYears);
  return getBands(scale)[getBandIndex(change.value, scale.thresholds)].color;
}

function describeReport(messages: Messages, report: PlaceReport, note: string): string {
  const { indicator, placeId, figure, change, verdict } = report;
  const name = messages.indicators[indicator.id].name;
  const place = getPlaceName(messages, placeId);
  if (figure === null || change === null || verdict === null) return `${name}, ${place}: ${note}`;
  const { value, unit } = formatPlaceFigure(messages, indicator, figure.value);
  const changeUnit = messages.getChangeUnit(indicator.change.valueStyle, change.value);
  return messages.report.describeCell({
    indicator: name,
    place,
    figure: markEstimate(messages, `${value} ${unit}`.trim(), figure.isEstimate),
    period: figure.period,
    change: markEstimate(
      messages,
      `${formatPlaceChange(messages, indicator, change)} ${changeUnit}`.trim(),
      isEstimate(change),
    ),
    basePeriod: change.basePeriod,
    verdict: messages.places.verdicts[verdict],
  });
}

function getKind({ indicator, gap, verdict }: PlaceReport): CellKind {
  if (gap === 'no-output' || gap === 'below-floor') return gap;
  if (gap === 'not-averaged' || gap === 'window-not-offered') return 'no-change';
  if (gap !== null || verdict === null) return 'missing';
  return indicator.change.goodDirection === null && verdict !== 'steady' ? 'moved' : 'judged';
}

export function buildMatrixCell(messages: Messages, report: PlaceReport): MatrixCell {
  const { indicator, windowYears, change, verdict } = report;
  const words = messages.report;
  const notes: Record<CellKind, string> = {
    judged: '',
    moved: '',
    missing: words.notEnoughData,
    'no-change':
      report.gap === 'not-averaged' ? words.notAveraged : words.windowNotOffered(windowYears ?? 0),
    'no-output': messages.places.noOutput,
    'below-floor': messages.belowFloor(formatFloor(messages, indicator)),
  };
  const kind = getKind(report);
  const color = getColor(report);
  const isShown = change !== null && (verdict !== null || kind === 'no-output' || kind === 'below-floor');
  return {
    kind,
    color,
    ink: color && pickReadable(color, CELL_INK),
    text: isShown
      ? markEstimate(messages, formatPlaceChange(messages, indicator, change), isEstimate(change))
      : '',
    isSlowing: verdict === 'slowing',
    description: describeReport(messages, report, notes[kind]),
  };
}

export function describeChangeUnit(
  messages: Messages,
  { id, change: { valueStyle, thresholds } }: Indicator,
  windowYears: ChangeWindow,
): string {
  if (id === 'inequality') return messages.report.notAveraged;
  if (!thresholds[windowYears]) return messages.report.windowNotOffered(windowYears);
  return valueStyle === 'percent-change'
    ? messages.units.percent.trim()
    : messages.getChangeUnit(valueStyle, null);
}
