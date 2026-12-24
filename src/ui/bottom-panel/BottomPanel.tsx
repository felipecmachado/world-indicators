import type { KeyboardEvent, ReactNode, Ref } from 'react';
import { useMessages } from '../../i18n';
import { CloseIcon, ExpandIcon } from '../icons';
import './bottom-panel.css';

export interface BottomPanelProps {
  ref: Ref<HTMLElement>;
  expandButton: Ref<HTMLButtonElement>;
  label: string;
  closeLabel: string;
  header: ReactNode;
  children: ReactNode;
  onExpand: () => void;
  onClose: () => void;
}

export function BottomPanel(props: BottomPanelProps) {
  const { ref, expandButton, label, closeLabel, header, children, onExpand, onClose } = props;
  const messages = useMessages();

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
        <div className="bottom-panel-actions">
          <button
            ref={expandButton}
            type="button"
            aria-label={messages.openFullPage}
            title={messages.openFullPage}
            onClick={onExpand}
          >
            <ExpandIcon />
          </button>
          <button type="button" aria-label={closeLabel} title={closeLabel} onClick={onClose}>
            <CloseIcon />
          </button>
        </div>
      </header>
      {children}
    </section>
  );
}
