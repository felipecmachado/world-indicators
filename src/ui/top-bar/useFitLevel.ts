import { useLayoutEffect, type RefObject } from 'react';

const FIT_LEVELS = ['full', 'icon-link', 'icon-tools', 'two-rows', 'two-rows-narrow'];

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
    [element, ...element.children].forEach((target) => observer.observe(target));
    fitBar(element);
    return () => observer.disconnect();
  }, [bar]);
}
