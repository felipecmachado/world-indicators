import { useMessages } from '../../i18n';
import {
  createChangeLens,
  getBands,
  PLACE_INDICATORS,
  type ChangeWindow,
} from '../../indicators';
import { SlowingMark } from '../place/VerdictMark';
import { MOVED_COLOR } from './matrixCell';

export interface MatrixKeyProps {
  windowYears: ChangeWindow;
}

const KEY_WINDOW: ChangeWindow = 10;
const FULL_SCALE_BANDS = 7;

const KEY_COLORS: readonly string[] =
  PLACE_INDICATORS.filter(({ change }) => change.goodDirection === 'down')
    .flatMap((indicator) =>
      indicator.change.thresholds[KEY_WINDOW] ? [createChangeLens(indicator, KEY_WINDOW)] : [],
    )
    .map(({ scale }) => getBands(scale).map(({ color }) => color))
    .find(({ length }) => length === FULL_SCALE_BANDS) ?? [];

export function MatrixKey({ windowYears }: MatrixKeyProps) {
  const messages = useMessages();
  const words = messages.report;
  return (
    <div className="matrix-key">
      <span>
        {words.better}
        <span className="matrix-key-bands">
          {KEY_COLORS.map((color) => (
            <span key={color} style={{ background: color }} />
          ))}
        </span>
        {words.worse}
      </span>
      <span>
        <span className="matrix-swatch" style={{ background: MOVED_COLOR }} />
        {words.moved}
      </span>
      <span>
        <span className="matrix-swatch" data-part="steady" />
        {messages.places.verdicts.steady}
      </span>
      <span>
        <span className="matrix-swatch" data-part="missing" />
        {words.notEnoughData}
      </span>
      <span>
        <span className="matrix-dash">–</span>
        {words.noChange}
      </span>
      <span>
        <SlowingMark />
        {messages.places.verdicts.slowing}
      </span>
      <em>{words.figuresNote(windowYears)}</em>
    </div>
  );
}
