import type { Ref } from 'react';
import { useMessages } from '../i18n';
import type { MapZoomControls } from './useMapRenderer';

export interface ZoomControlsProps extends MapZoomControls {
  ref: Ref<HTMLDivElement>;
}

export function ZoomControls({ ref, zoomIn, zoomOut, reset }: ZoomControlsProps) {
  const messages = useMessages();
  return (
    <div ref={ref} className="zoom-controls" role="group" aria-label={messages.mapZoom}>
      <button type="button" aria-label={messages.zoomIn} onClick={zoomIn}>
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M8 3v10M3 8h10" />
        </svg>
      </button>
      <button type="button" aria-label={messages.zoomOut} onClick={zoomOut}>
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M3 8h10" />
        </svg>
      </button>
      <button type="button" aria-label={messages.showWorld} onClick={reset}>
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <circle cx="8" cy="8" r="5.5" />
          <path d="M8 2.5v11M2.5 8h11M8 2.5c-3.4 3-3.4 8 0 11M8 2.5c3.4 3 3.4 8 0 11" />
        </svg>
      </button>
    </div>
  );
}
