import { useLayoutEffect, useRef, type KeyboardEvent, type MouseEvent } from 'react';
import { useMessages } from '../../i18n';
import type { Indicator, SeriesFacts } from '../../indicators';
import { CloseIcon } from '../icons';
import { ExplanationText } from './ExplanationText';
import { placePanel, type PanelSide } from './placePanel';

export interface InfoPanelProps {
  indicator: Indicator;
  facts: SeriesFacts | null;
  anchor: HTMLElement;
  side: PanelSide;
  onClose: () => void;
}

export function InfoPanel({ indicator, facts, anchor, side, onClose }: InfoPanelProps) {
  const messages = useMessages();
  const dialog = useRef<HTMLDialogElement>(null);
  const { name } = messages.indicators[indicator.id];

  useLayoutEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (!element.open) element.showModal();
    const place = () => {
      const { left, top } = placePanel(
        anchor.getBoundingClientRect(),
        element.getBoundingClientRect(),
        { width: window.innerWidth, height: window.innerHeight },
        side,
      );
      element.style.setProperty('--panel-left', `${left}px`);
      element.style.setProperty('--panel-top', `${top}px`);
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(element);
    window.addEventListener('resize', place);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', place);
    };
  }, [anchor, side]);

  const close = () => dialog.current?.close();

  const handleKey = (event: KeyboardEvent) => {
    event.stopPropagation();
    if (event.key !== 'Escape' || event.nativeEvent.isComposing) return;
    event.preventDefault();
    close();
  };

  const handleClick = (event: MouseEvent) => {
    event.stopPropagation();
    if (event.target === dialog.current) close();
  };

  return (
    <dialog
      ref={dialog}
      className="info-panel panel"
      aria-label={messages.aboutIndicator(name)}
      onClose={(event) => {
        event.stopPropagation();
        onClose();
      }}
      onClick={handleClick}
      onKeyDown={handleKey}
    >
      <div className="info-panel-content">
        <div className="info-panel-header">
          <h2 className="info-panel-title">{name}</h2>
          <button
            type="button"
            className="info-panel-close"
            aria-label={messages.closeExplanation}
            title={messages.closeExplanation}
            onClick={close}
          >
            <CloseIcon />
          </button>
        </div>
        <ExplanationText indicator={indicator} facts={facts} />
      </div>
    </dialog>
  );
}
