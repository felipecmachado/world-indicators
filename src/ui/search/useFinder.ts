import { useState } from 'react';
import { useMessages } from '../../i18n';
import {
  listGroups,
  listSections,
  searchIndicators,
  stepGroup,
  type FinderGroup,
  type FinderGroupId,
  type FinderSection,
  type Indicator,
  type IndicatorId,
} from '../../indicators';

export interface Finder {
  query: string;
  isSearching: boolean;
  groups: readonly FinderGroup[];
  selected: FinderGroup;
  sections: readonly FinderSection[];
  active: Indicator | undefined;
  changeQuery: (query: string) => void;
  selectGroup: (id: FinderGroupId) => void;
  moveGroup: (step: number) => void;
  moveActive: (step: number) => void;
  point: (indicator: Indicator) => void;
}

export function useFinder(current: Indicator, recentIds: readonly IndicatorId[]): Finder {
  const messages = useMessages();
  const [query, setQuery] = useState('');
  const [browsedId, setBrowsedId] = useState<FinderGroupId>(current.category);
  const [keptId, setKeptId] = useState<FinderGroupId>('all');
  const [activeId, setActiveId] = useState<IndicatorId | null>(current.id);

  const isSearching = query.trim() !== '';
  const groups = listGroups(searchIndicators(messages, query.trim()), recentIds);
  const selectedId = isSearching ? keptId : browsedId;
  const selected = groups.find(({ id }) => id === selectedId) ?? groups[0];
  const sections = isSearching
    ? [{ id: null, indicators: selected.indicators }]
    : listSections(selected);
  const rows = sections.flatMap(({ indicators }) => indicators);
  const active = rows.find(({ id }) => id === activeId) ?? rows.at(0);

  const changeQuery = (changed: string) => {
    setQuery(changed);
    setKeptId('all');
    setActiveId(changed.trim() === '' ? current.id : null);
  };

  const selectGroup = (id: FinderGroupId) => {
    if (isSearching) setKeptId(id);
    else setBrowsedId(id);
    setActiveId(isSearching ? null : current.id);
  };

  const moveActive = (step: number) => {
    if (!active) return;
    const index = rows.indexOf(active);
    setActiveId(rows[(index + step + rows.length) % rows.length].id);
  };

  return {
    query,
    isSearching,
    groups,
    selected,
    sections,
    active,
    changeQuery,
    selectGroup,
    moveGroup: (step) => selectGroup(stepGroup(groups, selected.id, step)),
    moveActive,
    point: ({ id }) => setActiveId(id),
  };
}
