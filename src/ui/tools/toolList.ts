import type { PanelName } from '../../app/viewChoice';

export type ToolName = 'timeline' | PanelName | 'report';

export interface ToolsState {
  isTimelineOn: boolean;
  hasYears: boolean;
  panel: PanelName | null;
  isReportOpen: boolean;
}

export interface Tool {
  name: ToolName;
  isOn: boolean;
  isAvailable: boolean;
}

export function listTools(state: ToolsState): Tool[] {
  const { isTimelineOn, hasYears, isReportOpen } = state;
  const panel = isReportOpen ? null : state.panel;
  return [
    { name: 'timeline', isOn: isTimelineOn && hasYears, isAvailable: hasYears },
    { name: 'ledger', isOn: panel === 'ledger', isAvailable: true },
    { name: 'compare', isOn: panel === 'compare', isAvailable: true },
    { name: 'report', isOn: isReportOpen, isAvailable: true },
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
