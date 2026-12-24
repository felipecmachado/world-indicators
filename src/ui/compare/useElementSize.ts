import { useEffect, useState, type RefCallback } from 'react';

export interface ElementSize {
  width: number;
  height: number;
}

export interface MeasuredElement {
  ref: RefCallback<HTMLElement>;
  size: ElementSize;
}

const UNKNOWN_SIZE: ElementSize = { width: 0, height: 0 };

export function useElementSize(): MeasuredElement {
  const [element, setElement] = useState<HTMLElement | null>(null);
  const [size, setSize] = useState(UNKNOWN_SIZE);

  useEffect(() => {
    if (!element) return;
    const observer = new ResizeObserver(([{ contentRect }]) =>
      setSize({ width: contentRect.width, height: contentRect.height }),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [element]);

  return { ref: setElement, size };
}
