import { useLayoutEffect, type RefObject } from 'react';

const FIT_LEVELS = [
  'full',
  'icons',
  'short',
  'stacked',
  'stacked-short',
  'stacked-tight',
  'stacked-wrap',
];

function fitBar(bar: HTMLElement): void {
  for (const level of FIT_LEVELS) {
    bar.dataset.fit = level;
    if (bar.scrollWidth <= bar.clientWidth) return;
  }
}

export function useFitLevel(bar: RefObject<HTMLElement | null>): void {
  useLayoutEffect(() => {
    const element = bar.current;
    if (!element) return;
    const observer = new ResizeObserver(() => fitBar(element));
    observer.observe(element);
    document.fonts.ready.then(() => fitBar(element));
    return () => observer.disconnect();
  }, [bar]);

  useLayoutEffect(() => {
    if (bar.current) fitBar(bar.current);
  });
}
