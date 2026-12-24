import { useEffect, useRef, useState, type RefObject } from 'react';
import { LEGEND_SWITCH, readSavedSwitch, saveSwitch } from '../../app/savedSwitch';

export interface LegendSwitch {
  isOpen: boolean;
  toggleRef: RefObject<HTMLButtonElement | null>;
  toggle: () => void;
}

export function useLegendSwitch(): LegendSwitch {
  const [isOpen, setIsOpen] = useState(() => readSavedSwitch(LEGEND_SWITCH));
  const toggleRef = useRef<HTMLButtonElement>(null);
  const shown = useRef(isOpen);

  useEffect(() => {
    if (shown.current === isOpen) return;
    shown.current = isOpen;
    toggleRef.current?.focus();
  }, [isOpen]);

  const toggle = () => {
    saveSwitch(LEGEND_SWITCH, !isOpen);
    setIsOpen(!isOpen);
  };

  return { isOpen, toggleRef, toggle };
}
