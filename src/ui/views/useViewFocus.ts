import { useEffect, useRef, type RefObject } from 'react';
import type { ViewName } from '../../app/viewChoice';
import type { PlaceId } from '../../indicators';

export function useViewFocus(
  view: ViewName,
  place: PlaceId,
): RefObject<HTMLElement | null> {
  const frame = useRef<HTMLElement>(null);
  const shownView = useRef(view);
  const shownPlace = useRef(place);

  useEffect(() => {
    if (shownView.current === view && shownPlace.current === place) return;
    shownView.current = view;
    shownPlace.current = place;
    if (document.activeElement === document.body) frame.current?.focus({ preventScroll: true });
  }, [view, place]);

  return frame;
}
