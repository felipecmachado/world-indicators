import { useMessages } from '../../i18n';
import {
  getMode,
  isQuarterly,
  isSparse,
  type IndicatorMode,
  type IndicatorView,
} from '../../indicators';

export interface ModeSwitchProps {
  view: IndicatorView;
  onChange: (mode: IndicatorMode) => void;
}

const MODES: readonly IndicatorMode[] = ['level', 'change'];

export function ModeSwitch({ view, onChange }: ModeSwitchProps) {
  const messages = useMessages();
  const { lens, span, isLatest } = view;
  const mode = getMode(lens);
  const hasOneYear = !isQuarterly(lens.indicator) && !isSparse(lens.indicator);
  const latest = hasOneYear ? messages.latestIn(span.to) : messages.latestYear;
  const labels: Record<IndicatorMode, string> = {
    level: isLatest ? latest : span.to,
    change: messages.change,
  };
  return (
    <div className="legend-modes" role="group" aria-label={messages.chooseMode}>
      {MODES.map((option) => (
        <button
          key={option}
          type="button"
          className="legend-choice"
          aria-pressed={option === mode}
          onClick={() => onChange(option)}
        >
          {labels[option]}
        </button>
      ))}
    </div>
  );
}
