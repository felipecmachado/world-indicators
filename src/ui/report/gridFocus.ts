import type { KeyboardEvent } from 'react';

export interface GridSpot {
  row: number;
  column: number;
}

export function getNextSpot(
  key: string,
  { row, column }: GridSpot,
  rowCount: number,
  columnCount: number,
): GridSpot | null {
  switch (key) {
    case 'ArrowUp':
      return { row: Math.max(0, row - 1), column };
    case 'ArrowDown':
      return { row: Math.min(rowCount - 1, row + 1), column };
    case 'ArrowLeft':
      return { row, column: Math.max(0, column - 1) };
    case 'ArrowRight':
      return { row, column: Math.min(columnCount - 1, column + 1) };
    case 'Home':
      return { row: 0, column };
    case 'End':
      return { row: rowCount - 1, column };
    default:
      return null;
  }
}

export function moveGridFocus(event: KeyboardEvent<HTMLTableElement>): void {
  const rows = [...event.currentTarget.querySelectorAll('tbody tr')]
    .map((row) => [...row.querySelectorAll('button')])
    .filter(({ length }) => length > 0);
  const row = rows.findIndex((buttons) => buttons.some((button) => button === event.target));
  if (row === -1) return;
  const column = rows[row].findIndex((button) => button === event.target);
  const next = getNextSpot(event.key, { row, column }, rows.length, rows[row].length);
  if (next === null) return;
  event.preventDefault();
  rows[next.row][next.column]?.focus();
}
