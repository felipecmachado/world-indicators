import { useCallback, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { readSheetWidth, saveSheetWidth } from '../../app/sheetWidth';

export interface SheetResize {
  width: number;
  onDraw: (width: number) => void;
  onSettle: (width: number) => void;
}

export interface SheetWidth {
  frame: RefObject<HTMLElement | null>;
  resize: SheetResize;
}

export function useSheetWidth(): SheetWidth {
  const frame = useRef<HTMLElement>(null);
  const [width, setWidth] = useState(readSheetWidth);

  const onDraw = useCallback((drawn: number) => {
    frame.current?.style.setProperty('--chosen-sheet-width', `${drawn}px`);
  }, []);

  useLayoutEffect(() => onDraw(width), [onDraw, width]);

  const onSettle = (settled: number) => {
    onDraw(settled);
    saveSheetWidth(settled);
    setWidth(settled);
  };

  return { frame, resize: { width, onDraw, onSettle } };
}
