import { useLayoutEffect, type RefObject } from 'react';

const FIT_LEVELS = ['full', 'icon-link', 'icon-tools', 'two-rows', 'two-rows-narrow', 'three-rows'];

function hasOverlap(bar: HTMLElement): boolean {
  const place = bar.querySelector('.country-filter')?.getBoundingClientRect();
  const end = bar.querySelector('.top-bar-end')?.getBoundingClientRect();
  if (!place || !end) return false;
  return place.right > end.left && place.top < end.bottom && end.top < place.bottom;
}

function fits(bar: HTMLElement): boolean {
  return bar.scrollWidth <= bar.clientWidth && !hasOverlap(bar);
}

function fitLevel(bar: HTMLElement): void {
  for (const level of FIT_LEVELS) {
    bar.dataset.fit = level;
    bar.dataset.link = level === 'full' ? 'text' : 'icon';
    if (fits(bar)) return;
  }
}

function fitBar(bar: HTMLElement, isFullPage: boolean): void {
  fitLevel(bar);
  if (isFullPage || bar.dataset.fit !== 'icon-link') return;
  bar.dataset.link = 'text';
  if (!fits(bar)) bar.dataset.link = 'icon';
}

export function useFitLevel(
  bar: RefObject<HTMLElement | null>,
  hasPageTitle: boolean,
  isFullPage: boolean,
): void {
  useLayoutEffect(() => {
    const element = bar.current;
    if (!element) return;
    const observer = new ResizeObserver(() => fitBar(element, isFullPage));
    [element, ...element.children].forEach((target) => observer.observe(target));
    fitBar(element, isFullPage);
    return () => observer.disconnect();
  }, [bar, hasPageTitle, isFullPage]);
}
