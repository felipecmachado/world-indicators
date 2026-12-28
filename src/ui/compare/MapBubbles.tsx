import { useRef } from 'react';
import { useMessages } from '../../i18n';
import { CloseIcon, CompareIcon } from '../icons';
import './map-bubbles.css';

export interface MapBubblesProps {
  openName: string | null;
  comparedCount: number;
  canAdd: boolean;
  isPicking: boolean;
  onCompare: () => void;
  onSeeOverTime: () => void;
  onClose: () => void;
}

export function MapBubbles(props: MapBubblesProps) {
  const { openName, comparedCount, canAdd, isPicking } = props;
  const { onCompare, onSeeOverTime, onClose } = props;
  const messages = useMessages();
  const closeButton = useRef<HTMLButtonElement>(null);
  const openLabel = openName === null ? messages.closeComparison : messages.closeSheet(openName);
  const closeLabel = isPicking ? messages.cancelPicking : openLabel;
  const hasComparison = openName === null && comparedCount > 1;

  const startPicking = () => {
    onCompare();
    closeButton.current?.focus();
  };

  return (
    <>
      <button
        ref={closeButton}
        type="button"
        className="map-bubble map-bubble-close"
        aria-label={closeLabel}
        title={closeLabel}
        onClick={onClose}
      >
        <CloseIcon />
      </button>
      <p className="map-bubble map-bubble-hint" role="status" hidden={!isPicking}>
        {isPicking && messages.pickToCompare}
      </p>
      {!isPicking && canAdd && (
        <button type="button" className="map-bubble" onClick={startPicking}>
          <CompareIcon />
          {hasComparison ? messages.addCountry : messages.compare}
        </button>
      )}
      {!isPicking && hasComparison && (
        <button type="button" className="map-bubble" onClick={onSeeOverTime}>
          {messages.bar.seeOverTime}
        </button>
      )}
    </>
  );
}
