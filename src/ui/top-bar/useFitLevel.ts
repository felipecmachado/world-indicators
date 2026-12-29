import { useLayoutEffect, type RefObject } from 'react';

const PHONE = '(max-width: 600px)';
const FIT_LEVELS = ['full', 'full-cut', 'short', 'short-cut', 'narrow', 'squeezed', 'icon'];
const PHONE_FIT_LEVELS = [
  'full',
  'short',
  'stacked',
  'stacked-cut',
  'stacked-short',
  'stacked-short-cut',
  'stacked-tight',
  'stacked-wrap',
];

function isWithin({ scrollWidth, clientWidth }: Element): boolean {
  return scrollWidth <= clientWidth;
}

function fitBar(bar: HTMLElement): void {
  const parts = [bar, ...bar.querySelectorAll('.bar-sentence')];
  const levels = window.matchMedia(PHONE).matches ? PHONE_FIT_LEVELS : FIT_LEVELS;
  for (const level of levels) {
    bar.dataset.fit = level;
    if (parts.every(isWithin)) return;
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
