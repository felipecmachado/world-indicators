import {
  useEffect,
  useId,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import type { PanelName } from '../../app/viewChoice';
import { useMessages, type Messages } from '../../i18n';
import { CompareIcon, GlobeIcon, TableIcon, TimelineIcon, ToolsIcon } from '../icons';
import { getNextIndex, listTools, type Tool, type ToolName, type ToolsState } from './toolList';
import './tools.css';

export interface ToolsMenuProps extends ToolsState {
  buttonRef: RefObject<HTMLButtonElement | null>;
  onToggleTimeline: () => void;
  onTogglePanel: (panel: PanelName) => void;
  onToggleReport: () => void;
}

interface ToolWords {
  label: string;
  hint: string;
}

interface ToolSwitchProps {
  tool: Tool;
  onToggle: (name: ToolName) => void;
}

const ICONS: Record<ToolName, ReactNode> = {
  timeline: <TimelineIcon />,
  ledger: <TableIcon />,
  compare: <CompareIcon />,
  report: <GlobeIcon />,
};

function getToolWords(messages: Messages, { name, isAvailable }: Tool): ToolWords {
  switch (name) {
    case 'timeline':
      return {
        label: messages.timeline,
        hint: isAvailable ? messages.showTimeline : messages.noTimeline,
      };
    case 'ledger':
      return { label: messages.ledger, hint: messages.showLedger };
    case 'compare':
      return { label: messages.compareCountries, hint: messages.showComparison };
    case 'report':
      return { label: messages.report.title, hint: messages.report.menuHint };
  }
}

function ToolSwitch({ tool, onToggle }: ToolSwitchProps) {
  const { name, isOn, isAvailable } = tool;
  const { label, hint } = getToolWords(useMessages(), tool);
  return (
    <button
      type="button"
      role="menuitemcheckbox"
      className="tool-switch"
      tabIndex={-1}
      aria-checked={isOn}
      aria-disabled={!isAvailable}
      onClick={() => isAvailable && onToggle(name)}
    >
      {ICONS[name]}
      <span className="tool-switch-text">
        <span>{label}</span>
        <span className="tool-switch-hint">{hint}</span>
      </span>
      <span className="tool-switch-track" />
    </button>
  );
}

function isControl(target: Element | null): boolean {
  return Boolean(target?.matches('button, input, select'));
}

export function ToolsMenu(props: ToolsMenuProps) {
  const { buttonRef, onToggleTimeline, onTogglePanel, onToggleReport, ...state } = props;
  const messages = useMessages();
  const menuId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const area = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    menu.current?.querySelector('button')?.focus();
    const closeOnOutsideClick = ({ target }: MouseEvent) => {
      if (target instanceof Node && area.current?.contains(target)) return;
      setIsOpen(false);
      buttonRef.current?.focus();
    };
    window.addEventListener('click', closeOnOutsideClick, true);
    return () => window.removeEventListener('click', closeOnOutsideClick, true);
  }, [isOpen, buttonRef]);

  const closeWhenFocusLeaves = ({ currentTarget, relatedTarget }: FocusEvent) => {
    if (isControl(relatedTarget) && !currentTarget.contains(relatedTarget)) setIsOpen(false);
  };

  const handleKey = (event: KeyboardEvent) => {
    if (!isOpen) return;
    if (event.key === 'Escape') {
      event.stopPropagation();
      setIsOpen(false);
      buttonRef.current?.focus();
      return;
    }
    const items = [...(menu.current?.querySelectorAll('button') ?? [])];
    const current = items.findIndex((item) => item === document.activeElement);
    const next = getNextIndex(event.key, current, items.length);
    if (next === null) return;
    event.preventDefault();
    items[next].focus();
  };

  const toggleTool = (name: ToolName) => {
    if (name === 'timeline') onToggleTimeline();
    else if (name === 'report') {
      setIsOpen(false);
      onToggleReport();
    } else onTogglePanel(name);
  };

  return (
    <div ref={area} className="tools" onKeyDown={handleKey} onBlur={closeWhenFocusLeaves}>
      <button
        ref={buttonRef}
        type="button"
        className="top-button tools-button"
        title={messages.tools}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        onClick={() => setIsOpen(!isOpen)}
      >
        <ToolsIcon />
        <span className="top-button-text">
          <span className="top-button-name">{messages.tools}</span>
        </span>
      </button>
      {isOpen && (
        <div
          ref={menu}
          id={menuId}
          className="tools-menu panel"
          role="menu"
          tabIndex={-1}
          aria-label={messages.tools}
        >
          {listTools(state).map((tool) => (
            <ToolSwitch key={tool.name} tool={tool} onToggle={toggleTool} />
          ))}
        </div>
      )}
    </div>
  );
}
