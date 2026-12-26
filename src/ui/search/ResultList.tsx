import { Fragment } from 'react';
import type { FactsById } from '../../app/atlasData';
import { useMessages } from '../../i18n';
import type { Indicator } from '../../indicators';
import { getGroupName } from './groupWords';
import { SearchResult } from './SearchResult';
import type { Finder } from './useFinder';

export interface ResultListProps {
  id: string;
  finder: Finder;
  facts: FactsById;
  current: Indicator;
  summary: string;
  onPick: (indicator: Indicator) => void;
  onExplain: (indicator: Indicator, button: HTMLElement) => void;
}

export function ResultList(props: ResultListProps) {
  const { id: listId, finder, facts, current, summary, onPick, onExplain } = props;
  const { isSearching, selected, sections, active, point } = finder;
  const messages = useMessages();
  const name = getGroupName(messages, selected);
  const { length: count } = selected.indicators;

  const listRows = (indicators: readonly Indicator[]) =>
    indicators.map((indicator) => (
      <SearchResult
        key={indicator.id}
        indicator={indicator}
        facts={facts.get(indicator.id) ?? null}
        hasTheme={isSearching || selected.type !== 'theme'}
        isActive={indicator === active}
        isCurrent={indicator.id === current.id}
        onPoint={() => point(indicator)}
        onPick={() => onPick(indicator)}
        onExplain={(button) => onExplain(indicator, button)}
      />
    ));

  return (
    <div className="search-list">
      {!isSearching && (
        <div className="finder-heading" data-type={selected.type}>
          <h2 className="finder-title">
            {name} <span className="finder-count">{count}</span>
          </h2>
          {selected.type === 'collection' && <p>{messages.collections[selected.id].description}</p>}
        </div>
      )}
      <div
        id={listId}
        className="search-results"
        role="listbox"
        aria-label={messages.describeGroup(name, count)}
      >
        {sections.map(({ id, indicators }) =>
          id === null ? (
            <Fragment key="rows">{listRows(indicators)}</Fragment>
          ) : (
            <div key={id} role="group" aria-label={messages.sections[id]}>
              <p className="finder-section small-caps" aria-hidden="true">
                {messages.sections[id]}
              </p>
              {listRows(indicators)}
            </div>
          ),
        )}
      </div>
      {isSearching && (
        <p className="search-summary">
          {summary} {count > 0 && messages.keepGroupHint}
        </p>
      )}
    </div>
  );
}
