import { useMessages } from '../../i18n';
import type { IndicatorMode } from '../../indicators';

export interface ModeSwitchProps {
  mode: IndicatorMode;
  onChange: (mode: IndicatorMode) => void;
}

const MODES: readonly IndicatorMode[] = ['level', 'change'];

export function ModeSwitch({ mode, onChange }: ModeSwitchProps) {
  const messages = useMessages();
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
          {messages.modes[option]}
        </button>
      ))}
    </div>
  );
}
