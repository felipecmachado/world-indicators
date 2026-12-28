import { useMessages } from '../../i18n';
import { CHANGE_WINDOWS, type ChangeWindow } from '../../indicators';

export interface WindowPickerProps {
  current: ChangeWindow;
  lastYear?: number | null;
  supported: readonly ChangeWindow[];
  onChange: (windowYears: ChangeWindow) => void;
}

export function WindowPicker(props: WindowPickerProps) {
  const { current, lastYear = null, supported, onChange } = props;
  const messages = useMessages();
  const hasYears = lastYear !== null;
  return (
    <div
      className="legend-windows"
      role="group"
      aria-label={hasYears ? messages.chooseStartYear : messages.chooseWindow}
    >
      <span>{hasYears ? messages.startYearBefore : messages.windowBefore}</span>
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
            {hasYears ? lastYear - option : option}
          </button>
        ))}
      </div>
      {!hasYears && <span>{messages.windowAfter}</span>}
    </div>
  );
}
