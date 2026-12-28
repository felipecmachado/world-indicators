import type { RefObject } from 'react';
import type { WhenLabel } from '../../indicators';
import { ChevronIcon } from '../icons';
import './bar.css';

export interface BarChipProps {
  buttonRef: RefObject<HTMLButtonElement | null>;
  name: string;
  label: WhenLabel;
  shortcut: string;
  isOpen: boolean;
  isDisabled?: boolean;
  panelId?: string;
  onPress: () => void;
}

export function BarChip(props: BarChipProps) {
  const { buttonRef, name, label, shortcut, isOpen, isDisabled = false, panelId, onPress } = props;
  return (
    <button
      ref={buttonRef}
      type="button"
      className="bar-chip"
      title={`${name}: ${label.text}`}
      aria-haspopup="dialog"
      aria-expanded={isOpen}
      aria-controls={isOpen ? panelId : undefined}
      aria-keyshortcuts={shortcut}
      disabled={isDisabled}
      onClick={onPress}
    >
      <span className="bar-chip-text">{label.text}</span>
      <span className="bar-chip-short">{label.short}</span>
      <ChevronIcon />
    </button>
  );
}
