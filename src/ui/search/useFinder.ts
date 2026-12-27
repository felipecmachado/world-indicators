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
  stopPointing: () => void;
}

interface FirstHit {
  source: 'search';
}

interface ChosenRow {
  source: 'keys' | 'mouse';
  id: IndicatorId;
}

type Highlight = FirstHit | ChosenRow;

function findHighlighted(
  rows: readonly Indicator[],
  highlight: Highlight | null,
): Indicator | undefined {
  if (highlight === null) return undefined;
  return highlight.source === 'search'
    ? rows.at(0)
    : rows.find(({ id }) => id === highlight.id);
}

function startHighlight(isSearching: boolean): Highlight | null {
  return isSearching ? { source: 'search' } : null;
}

export function useFinder(current: Indicator, recentIds: readonly IndicatorId[]): Finder {
  const messages = useMessages();
  const [query, setQuery] = useState('');
  const [browsedId, setBrowsedId] = useState<FinderGroupId>(current.category);
  const [keptId, setKeptId] = useState<FinderGroupId>('all');
  const [highlight, setHighlight] = useState<Highlight | null>(null);

  const isSearching = query.trim() !== '';
  const groups = listGroups(searchIndicators(messages, query.trim()), recentIds);
  const selectedId = isSearching ? keptId : browsedId;
  const selected = groups.find(({ id }) => id === selectedId) ?? groups[0];
  const sections = isSearching
    ? [{ id: null, indicators: selected.indicators }]
    : listSections(selected);
  const rows = sections.flatMap(({ indicators }) => indicators);
  const active = findHighlighted(rows, highlight);

  const changeQuery = (changed: string) => {
    setQuery(changed);
    setKeptId('all');
    setHighlight(startHighlight(changed.trim() !== ''));
  };

  const selectGroup = (id: FinderGroupId) => {
    if (isSearching) setKeptId(id);
    else setBrowsedId(id);
    setHighlight(startHighlight(isSearching));
  };

  const moveActive = (step: number) => {
    if (rows.length === 0) return;
    const index = active ? rows.indexOf(active) + step : Math.min(step, 0);
    setHighlight({ source: 'keys', id: rows[(index + rows.length) % rows.length].id });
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
    point: ({ id }) =>
      setHighlight((shown) =>
        shown?.source === 'mouse' && shown.id === id ? shown : { source: 'mouse', id },
      ),
    stopPointing: () => {
      if (highlight?.source === 'mouse') setHighlight(startHighlight(isSearching));
    },
  };
}
