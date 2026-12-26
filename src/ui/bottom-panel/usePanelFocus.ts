import { useEffect, useRef, type RefObject } from 'react';
import type { PanelName } from '../../app/viewChoice';

export interface PanelButtons {
  expandButton: RefObject<HTMLButtonElement | null>;
  backButton: RefObject<HTMLButtonElement | null>;
}

export interface PanelFocus {
  panelRef: RefObject<HTMLElement | null>;
  toolsButton: RefObject<HTMLButtonElement | null>;
  buttons: PanelButtons;
}

export type ShownPanelName = PanelName | 'report';

interface ShownPanel {
  panel: ShownPanelName | null;
  isFullPage: boolean;
}

function isInMenu(element: Element | null): boolean {
  return Boolean(element?.closest('[role="menu"]'));
}

export function usePanelFocus(panel: ShownPanelName | null, isFullPage: boolean): PanelFocus {
  const panelRef = useRef<HTMLElement>(null);
  const toolsButton = useRef<HTMLButtonElement>(null);
  const expandButton = useRef<HTMLButtonElement>(null);
  const backButton = useRef<HTMLButtonElement>(null);
  const shown = useRef<ShownPanel>({ panel, isFullPage });

  useEffect(() => {
    const before = shown.current;
    if (before.panel === panel && before.isFullPage === isFullPage) return;
    shown.current = { panel, isFullPage };
    if (isInMenu(document.activeElement)) return;
    if (panel === null) toolsButton.current?.focus();
    else if (isFullPage) backButton.current?.focus();
    else if (before.panel === panel) expandButton.current?.focus({ preventScroll: true });
    else panelRef.current?.focus({ preventScroll: true });
  }, [panel, isFullPage]);

  return { panelRef, toolsButton, buttons: { expandButton, backButton } };
}
