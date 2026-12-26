import { useEffect, useRef } from 'react';
import { useMessages } from '../../i18n';
import type { FinderGroup, FinderGroupId } from '../../indicators';
import { getGroupName } from './groupWords';

export interface GroupListProps {
  groups: readonly FinderGroup[];
  selectedId: FinderGroupId;
  onSelect: (id: FinderGroupId) => void;
}

interface GroupBlock {
  title: string | null;
  groups: readonly FinderGroup[];
}

export function GroupList({ groups, selectedId, onSelect }: GroupListProps) {
  const messages = useMessages();
  const list = useRef<HTMLDivElement>(null);
  const blocks: readonly GroupBlock[] = [
    { title: null, groups: groups.filter(({ type }) => type === 'all' || type === 'recent') },
    {
      title: messages.collectionsTitle,
      groups: groups.filter(({ type }) => type === 'collection'),
    },
    { title: messages.themesTitle, groups: groups.filter(({ type }) => type === 'theme') },
  ];

  useEffect(() => {
    const element = list.current;
    const button = element?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!element || !button) return;
    button.scrollIntoView({ block: 'nearest', inline: 'center' });
    if (element.contains(document.activeElement)) button.focus();
  }, [selectedId]);

  return (
    <div ref={list} className="finder-groups" role="group" aria-label={messages.indicatorGroups}>
      {blocks.map(({ title, groups: listed }) => (
        <div key={title} className="finder-block" role="group" aria-label={title ?? undefined}>
          {title && (
            <p className="small-caps" aria-hidden="true">
              {title}
            </p>
          )}
          {listed.map((group) => {
            const isSelected = group.id === selectedId;
            const { length: count } = group.indicators;
            return (
              <button
                key={group.id}
                type="button"
                className="finder-group"
                aria-pressed={isSelected}
                aria-label={messages.describeGroup(getGroupName(messages, group), count)}
                tabIndex={isSelected ? 0 : -1}
                disabled={count === 0 && !isSelected}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => onSelect(group.id)}
              >
                <span className="finder-group-name">{getGroupName(messages, group)}</span>
                <span className="finder-count">{count}</span>
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
