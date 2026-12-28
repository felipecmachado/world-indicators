import type { BandSelection } from '../../app/useBandSelection';
import { useMessages } from '../../i18n';
import { CloseIcon } from '../icons';
import './views.css';

export interface ColourChipProps {
  bands: BandSelection;
}

export function ColourChip({ bands }: ColourChipProps) {
  const messages = useMessages();
  if (bands.indexes.length === 0) return null;
  return (
    <button
      type="button"
      className="view-chip view-highlight"
      aria-pressed="true"
      title={messages.clearHighlight}
      onClick={(event) => {
        event.currentTarget.closest<HTMLElement>('.full-page')?.focus({ preventScroll: true });
        bands.clear();
      }}
    >
      {messages.onlyHighlighted}
      <CloseIcon />
    </button>
  );
}
