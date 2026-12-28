import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type RefObject,
} from 'react';
import type { FactsById } from '../../app/atlasData';
import { useMessages } from '../../i18n';
import { countThemes, type Indicator, type IndicatorId } from '../../indicators';
import { ExplanationText } from '../explanation/ExplanationText';
import { InfoPanel } from '../explanation/InfoPanel';
import { CloseIcon, SearchIcon } from '../icons';
import { FinderFooter } from './FinderFooter';
import { GroupList } from './GroupList';
import { getGroupName } from './groupWords';
import { placeFinder } from './placeFinder';
import { ResultList } from './ResultList';
import { getResultId } from './SearchResult';
import { useFinder } from './useFinder';
import './search.css';

export interface IndicatorSearchProps {
  field: RefObject<HTMLElement | null>;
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

function openAtField(dialog: HTMLElement, field: HTMLElement): void {
  const box = field.getBoundingClientRect();
  const bar = (field.offsetParent ?? field).getBoundingClientRect();
  const { top, left } = placeFinder(box, bar, dialog.offsetWidth, window.innerWidth);
  const places = {
    '--field-top': box.top,
    '--field-left': box.left,
    '--field-width': box.width,
    '--field-height': box.height,
    '--finder-top': top,
    '--finder-left': left,
  };
  for (const [name, value] of Object.entries(places)) dialog.style.setProperty(name, `${value}px`);
}

export function IndicatorSearch(props: IndicatorSearchProps) {
  const { field, current, facts, recentIds, onHurry, onPick, onClose } = props;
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
  const previewed = active ?? current;
  const isPreviewKnown = facts.has(previewed.id);

  useLayoutEffect(() => {
    const finder = dialog.current;
    const anchor = field.current;
    if (!finder || !anchor) return;
    if (!finder.open) finder.showModal();
    const align = () => openAtField(finder, anchor);
    align();
    window.addEventListener('resize', align);
    return () => window.removeEventListener('resize', align);
  }, [field]);

  useEffect(() => {
    if (isPreviewKnown) return;
    const timer = setTimeout(() => onHurry(previewed), HURRY_PAUSE_MS);
    return () => clearTimeout(timer);
  }, [previewed, isPreviewKnown, onHurry]);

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
          <SearchIcon size={18} />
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
          <section
            key={previewed.id}
            className="finder-preview"
            aria-label={messages.aboutIndicator(messages.indicators[previewed.id].name)}
          >
            <h2 className="info-panel-title">{messages.indicators[previewed.id].name}</h2>
            <ExplanationText indicator={previewed} facts={facts.get(previewed.id) ?? null} />
          </section>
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
