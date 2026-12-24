import { useMessages } from '../../i18n';
import { CHANGE_WINDOWS, type ChangeWindow } from '../../indicators';

export interface WindowPickerProps {
  current: ChangeWindow;
  supported: readonly ChangeWindow[];
  onChange: (windowYears: ChangeWindow) => void;
}

export function WindowPicker({ current, supported, onChange }: WindowPickerProps) {
  const messages = useMessages();
  return (
    <div className="legend-windows" role="group" aria-label={messages.chooseWindow}>
      <span>{messages.windowBefore}</span>
      <div className="legend-window-options">
        {CHANGE_WINDOWS.map((option) => (
          <button
            key={option}
            type="button"
            className="legend-choice"
            aria-pressed={option === current}
            disabled={!supported.includes(option)}
            onClick={() => onChange(option)}
          >
            {option}
          </button>
        ))}
      </div>
      <span>{messages.windowAfter}</span>
    </div>
  );
}
