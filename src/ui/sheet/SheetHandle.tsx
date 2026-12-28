import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import {
  DEFAULT_SHEET_WIDTH,
  limitSheetWidth,
  MAX_SHEET_WIDTH,
  MIN_SHEET_WIDTH,
  stepSheetWidth,
} from '../../app/sheetWidth';
import { useMessages } from '../../i18n';
import type { SheetResize } from './useSheetWidth';
import './sheet-handle.css';

function measureSheet(handle: HTMLElement): number {
  return handle.parentElement?.offsetWidth ?? DEFAULT_SHEET_WIDTH;
}

export function SheetHandle({ width, onDraw, onSettle }: SheetResize) {
  const { resizeSheet } = useMessages();
  const [isDragging, setIsDragging] = useState(false);
  const grip = useRef(0);

  const settleAt = (handle: HTMLElement, drawn: number) => {
    onDraw(drawn);
    onSettle(limitSheetWidth(measureSheet(handle)));
  };

  const startDrag = ({ currentTarget, pointerId, clientX, button }: PointerEvent<HTMLDivElement>) => {
    if (button !== 0) return;
    currentTarget.setPointerCapture(pointerId);
    grip.current = measureSheet(currentTarget) + clientX;
    setIsDragging(true);
  };

  const drag = ({ clientX }: PointerEvent<HTMLDivElement>) => {
    if (isDragging) onDraw(limitSheetWidth(grip.current - clientX));
  };

  const endDrag = ({ currentTarget }: PointerEvent<HTMLDivElement>) => {
    setIsDragging(false);
    onSettle(limitSheetWidth(measureSheet(currentTarget)));
  };

  const pressKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const stepped = stepSheetWidth(measureSheet(event.currentTarget), event.key);
    if (stepped === null) return;
    event.preventDefault();
    settleAt(event.currentTarget, stepped);
  };

  return (
    <div
      className="sheet-handle"
      role="separator"
      tabIndex={0}
      aria-orientation="vertical"
      aria-label={resizeSheet}
      aria-valuemin={MIN_SHEET_WIDTH}
      aria-valuemax={MAX_SHEET_WIDTH}
      aria-valuenow={width}
      title={resizeSheet}
      data-dragging={isDragging}
      onPointerDown={startDrag}
      onPointerMove={drag}
      onLostPointerCapture={endDrag}
      onDoubleClick={({ currentTarget }) => settleAt(currentTarget, DEFAULT_SHEET_WIDTH)}
      onKeyDown={pressKey}
    />
  );
}
