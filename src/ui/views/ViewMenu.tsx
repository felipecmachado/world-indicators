import { VIEW_KEYS } from '../../app/shortcuts';
import { VIEW_NAMES, type ViewName } from '../../app/viewChoice';
import { useMessages } from '../../i18n';
import { ChoiceMenu } from '../menu/ChoiceMenu';

export interface ViewMenuProps {
  view: ViewName;
  onOpen: (view: ViewName) => void;
}

export function ViewMenu({ view, onOpen }: ViewMenuProps) {
  const { bar } = useMessages();
  const choices = VIEW_NAMES.map((name) => ({
    id: name,
    text: bar.views[name],
    shortcut: VIEW_KEYS[name],
  }));
  return (
    <div className="view-menu">
      <ChoiceMenu label={bar.view} choices={choices} current={view} onChoose={onOpen} />
    </div>
  );
}
