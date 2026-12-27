import { useMessages } from '../../i18n';
import { KEY_MARKS } from '../../indicators';
import { MarkIcon, StarIcon } from '../icons';

export interface FinderFooterProps {
  isSearching: boolean;
}

export function FinderFooter({ isSearching }: FinderFooterProps) {
  const messages = useMessages();
  const hints = isSearching
    ? [messages.searchEnterHint, messages.searchEscapeHint]
    : [messages.chooseHint, messages.groupHint, messages.openHint];
  return (
    <div className="search-hints" data-searching={isSearching}>
      <ul className="finder-key">
        <li className="finder-main-key">
          <StarIcon />
          {messages.mainIndicator}
        </li>
        {KEY_MARKS.map((mark) => (
          <li key={mark}>
            <MarkIcon mark={mark} />
            {messages.kinds[mark]}
          </li>
        ))}
      </ul>
      <p className="finder-swipe-hint">{messages.swipeHint}</p>
      <p className="finder-keys">
        {hints.map((hint) => (
          <span key={hint}>{hint}</span>
        ))}
      </p>
    </div>
  );
}
