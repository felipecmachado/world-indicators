import type { KeyboardEvent, ReactNode, Ref } from 'react';
import { CloseIcon } from '../icons';
import './bottom-panel.css';

export interface BottomPanelProps {
  ref: Ref<HTMLElement>;
  label: string;
  closeLabel: string;
  header: ReactNode;
  children: ReactNode;
  onClose: () => void;
}

export function BottomPanel(props: BottomPanelProps) {
  const { ref, label, closeLabel, header, children, onClose } = props;

  const closeOnEscape = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || event.nativeEvent.isComposing) return;
    event.stopPropagation();
    onClose();
  };

  return (
    <section
      ref={ref}
      className="bottom-panel panel"
      aria-label={label}
      tabIndex={-1}
      onKeyDown={closeOnEscape}
    >
      <header className="bottom-panel-header">
        {header}
        <button
          type="button"
          className="bottom-panel-close"
          aria-label={closeLabel}
          onClick={onClose}
        >
          <CloseIcon />
        </button>
      </header>
      {children}
    </section>
  );
}
