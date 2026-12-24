import type { Ref } from 'react';
import { useMessages } from '../../i18n';
import { ChevronIcon } from '../icons';

export interface LegendButtonProps {
  ref: Ref<HTMLButtonElement>;
  onOpen: () => void;
}

export function LegendButton({ ref, onOpen }: LegendButtonProps) {
  const messages = useMessages();
  return (
    <button
      ref={ref}
      type="button"
      className="legend-button"
      aria-label={messages.showLegend}
      onClick={onOpen}
    >
      {messages.legend}
      <ChevronIcon />
    </button>
  );
}
