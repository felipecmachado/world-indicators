import { useLayoutEffect, type RefObject } from 'react';

const FIT_LEVELS = ['full', 'icon-link', 'icon-tools', 'two-rows', 'two-rows-narrow', 'three-rows'];

function hasOverlap(bar: HTMLElement): boolean {
  const place = bar.querySelector('.place-button')?.getBoundingClientRect();
  const end = bar.querySelector('.top-bar-end')?.getBoundingClientRect();
  if (!place || !end) return false;
  return place.right > end.left && place.top < end.bottom && end.top < place.bottom;
}

function fitBar(bar: HTMLElement): void {
  for (const level of FIT_LEVELS) {
    bar.dataset.fit = level;
    if (bar.scrollWidth <= bar.clientWidth && !hasOverlap(bar)) return;
  }
}

export function useFitLevel(bar: RefObject<HTMLElement | null>, hasPageTitle: boolean): void {
  useLayoutEffect(() => {
    const element = bar.current;
    if (!element) return;
    const observer = new ResizeObserver(() => fitBar(element));
    [element, ...element.children].forEach((target) => observer.observe(target));
    fitBar(element);
    return () => observer.disconnect();
  }, [bar, hasPageTitle]);
}
