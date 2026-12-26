import { useRef, useState } from 'react';
import { useMessages } from '../../i18n';
import type { Indicator, SeriesFacts } from '../../indicators';
import { InfoIcon } from '../icons';
import { InfoPanel } from './InfoPanel';
import type { PanelSide } from './placePanel';

export interface IndicatorInfoProps {
  indicator: Indicator;
  facts: SeriesFacts | null;
  className: string;
  side: PanelSide;
}

export function IndicatorInfo({ indicator, facts, className, side }: IndicatorInfoProps) {
  const messages = useMessages();
  const button = useRef<HTMLButtonElement>(null);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const label = messages.aboutIndicator(messages.indicators[indicator.id].name);

  const open = () => {
    const element = button.current;
    setAnchor(side === 'right' ? (element?.closest<HTMLElement>('.panel') ?? element) : element);
  };

  const close = () => {
    setAnchor(null);
    button.current?.focus();
  };

  return (
    <>
      <button
        ref={button}
        type="button"
        className={className}
        aria-label={label}
        aria-haspopup="dialog"
        aria-expanded={anchor !== null}
        title={label}
        onClick={open}
      >
        <InfoIcon />
      </button>
      {anchor && (
        <InfoPanel indicator={indicator} facts={facts} anchor={anchor} side={side} onClose={close} />
      )}
    </>
  );
}
