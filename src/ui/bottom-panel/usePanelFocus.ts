import { useEffect, useRef, type RefObject } from 'react';
import type { PanelName } from '../../app/viewChoice';

export interface PanelFocus {
  panelRef: RefObject<HTMLElement | null>;
  toolsButton: RefObject<HTMLButtonElement | null>;
}

function isInMenu(element: Element | null): boolean {
  return Boolean(element?.closest('[role="menu"]'));
}

export function usePanelFocus(panel: PanelName | null): PanelFocus {
  const panelRef = useRef<HTMLElement>(null);
  const toolsButton = useRef<HTMLButtonElement>(null);
  const shown = useRef(panel);

  useEffect(() => {
    if (shown.current === panel) return;
    shown.current = panel;
    if (isInMenu(document.activeElement)) return;
    if (panel === null) toolsButton.current?.focus();
    else panelRef.current?.focus({ preventScroll: true });
  }, [panel]);

  return { panelRef, toolsButton };
}
