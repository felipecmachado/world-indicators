import type { PanelName } from '../../app/viewChoice';

export type ToolName = PanelName | 'report';

export interface ToolsState {
  panel: PanelName | null;
  isReportOpen: boolean;
}

export interface Tool {
  name: ToolName;
  isOn: boolean;
}

export function listTools({ panel, isReportOpen }: ToolsState): Tool[] {
  const shown = isReportOpen ? null : panel;
  return [
    { name: 'ledger', isOn: shown === 'ledger' },
    { name: 'compare', isOn: shown === 'compare' },
    { name: 'report', isOn: isReportOpen },
  ];
}

export function getNextIndex(key: string, index: number, count: number): number | null {
  switch (key) {
    case 'ArrowDown':
      return (index + 1) % count;
    case 'ArrowUp':
      return index > 0 ? index - 1 : count - 1;
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    default:
      return null;
  }
}
