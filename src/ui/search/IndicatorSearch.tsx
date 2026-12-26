import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import type { FactsById } from '../../app/atlasData';
import { useMessages } from '../../i18n';
import { countThemes, type Indicator, type IndicatorId } from '../../indicators';
import { ExplanationText } from '../explanation/ExplanationText';
import { InfoPanel } from '../explanation/InfoPanel';
import { CloseIcon, SearchIcon } from '../icons';
import { FinderFooter } from './FinderFooter';
import { GroupList } from './GroupList';
import { getGroupName } from './groupWords';
import { ResultList } from './ResultList';
import { getResultId } from './SearchResult';
import { useFinder } from './useFinder';
import './search.css';

export interface IndicatorSearchProps {
  current: Indicator;
  facts: FactsById;
  recentIds: readonly IndicatorId[];
  onHurry: (indicator: Indicator) => void;
  onPick: (indicator: Indicator) => void;
  onClose: () => void;
}

interface ExplainedRow {
  indicator: Indicator;
  button: HTMLElement;
}

const LIST_ID = 'indicator-results';
const HURRY_PAUSE_MS = 200;

export function IndicatorSearch(props: IndicatorSearchProps) {
  const { current, facts, recentIds, onHurry, onPick, onClose } = props;
  const messages = useMessages();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [explained, setExplained] = useState<ExplainedRow | null>(null);
  const finder = useFinder(current, recentIds);
  const { query, isSearching, groups, selected, active, changeQuery } = finder;
  const { length: count } = selected.indicators;
  const summary =
    count === 0
      ? messages.searchEmpty
      : messages.describeHits(count, countThemes(selected.indicators));
  const isActiveKnown = active === undefined || facts.has(active.id);

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  useEffect(() => {
    if (isActiveKnown || !active) return;
    const timer = setTimeout(() => onHurry(active), HURRY_PAUSE_MS);
    return () => clearTimeout(timer);
  }, [active, isActiveKnown, onHurry]);

  const close = () => dialog.current?.close();

  const pick = (indicator: Indicator) => {
    onPick(indicator);
    close();
  };

  const clearOrClose = () => {
    if (query === '') {
      close();
      return;
    }
    changeQuery('');
    input.current?.focus();
  };

  const explain = (indicator: Indicator, button: HTMLElement) => {
    onHurry(indicator);
    setExplained({ indicator, button });
  };

  const handleKey = (event: KeyboardEvent) => {
    const isInField = event.target === input.current;
    const actions: Partial<Record<string, (() => void) | false>> = {
      ArrowDown: () => finder.moveActive(1),
      ArrowUp: () => finder.moveActive(-1),
      ArrowRight: query === '' && (() => finder.moveGroup(1)),
      ArrowLeft: query === '' && (() => finder.moveGroup(-1)),
      Enter: isInField && (() => active && pick(active)),
      Escape: clearOrClose,
    };
    const action = actions[event.key];
    if (!action || event.nativeEvent.isComposing) return;
    event.preventDefault();
    event.stopPropagation();
    action();
  };

  const closeOnBackdrop = (event: MouseEvent) => {
    if (event.target === dialog.current) close();
  };

  return (
    <dialog
      ref={dialog}
      className="search panel"
      aria-label={messages.findIndicator}
      onClose={onClose}
      onClick={closeOnBackdrop}
      onKeyDown={handleKey}
    >
      <div className="search-content">
        <div className="search-field">
          <SearchIcon size={20} />
          <input
            ref={input}
            type="search"
            role="combobox"
            aria-label={messages.findIndicator}
            aria-expanded="true"
            aria-autocomplete="list"
            aria-controls={LIST_ID}
            aria-activedescendant={active && getResultId(active)}
            placeholder={messages.searchPlaceholder}
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(event) => changeQuery(event.target.value)}
          />
          <button
            type="button"
            className="search-clear"
            data-clears={query !== ''}
            aria-label={query === '' ? messages.closeFinder : messages.clearSearch}
            title={query === '' ? messages.closeFinder : messages.clearSearch}
            onClick={clearOrClose}
          >
            <CloseIcon />
          </button>
        </div>
        <div className="search-panes">
          <GroupList groups={groups} selectedId={selected.id} onSelect={finder.selectGroup} />
          <ResultList
            key={`${selected.id} ${isSearching}`}
            id={LIST_ID}
            finder={finder}
            facts={facts}
            current={current}
            summary={summary}
            onPick={pick}
            onExplain={explain}
          />
          {active && (
            <section
              key={active.id}
              className="finder-preview"
              aria-label={messages.aboutIndicator(messages.indicators[active.id].name)}
            >
              <h2 className="info-panel-title">{messages.indicators[active.id].name}</h2>
              <ExplanationText indicator={active} facts={facts.get(active.id) ?? null} />
            </section>
          )}
        </div>
        <p className="visually-hidden" role="status">
          {isSearching ? summary : messages.describeGroup(getGroupName(messages, selected), count)}
        </p>
        <FinderFooter isSearching={isSearching} />
      </div>
      {explained && (
        <InfoPanel
          indicator={explained.indicator}
          facts={facts.get(explained.indicator.id) ?? null}
          anchor={explained.button}
          side="below-end"
          onClose={() => {
            setExplained(null);
            explained.button.focus();
          }}
        />
      )}
    </dialog>
  );
}
