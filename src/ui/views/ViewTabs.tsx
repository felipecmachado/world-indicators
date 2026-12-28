import { VIEW_KEYS } from '../../app/shortcuts';
import { VIEW_NAMES, type ViewName } from '../../app/viewChoice';
import { useMessages } from '../../i18n';
import './views.css';

export interface ViewTabsProps {
  view: ViewName;
  onOpen: (view: ViewName) => void;
}

export function ViewTabs({ view, onOpen }: ViewTabsProps) {
  const { bar } = useMessages();
  return (
    <div className="view-tabs" role="group" aria-label={bar.view}>
      {VIEW_NAMES.map((name) => (
        <button
          key={name}
          type="button"
          aria-pressed={name === view}
          aria-keyshortcuts={VIEW_KEYS[name]}
          onClick={() => onOpen(name)}
        >
          {bar.views[name]}
        </button>
      ))}
    </div>
  );
}
