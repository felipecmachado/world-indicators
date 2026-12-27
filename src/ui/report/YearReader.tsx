import type { KeyboardEvent, PointerEvent } from 'react';
import '../chart/chart.css';

export interface YearReaderProps {
  label: string;
  text: string;
  activeIndex: number | null;
  restIndex: number;
  lastIndex: number;
  findIndex: (x: number) => number | null;
  onActivate: (index: number | null) => void;
}

export function YearReader(props: YearReaderProps) {
  const { label, text, activeIndex, restIndex, lastIndex, findIndex, onActivate } = props;
  const index = activeIndex ?? restIndex;

  const readPointer = ({ currentTarget, clientX }: PointerEvent<HTMLDivElement>) =>
    onActivate(findIndex(clientX - currentTarget.getBoundingClientRect().left));

  const readKey = (event: KeyboardEvent) => {
    const targets: Partial<Record<string, number>> = {
      ArrowLeft: index - 1,
      ArrowDown: index - 1,
      ArrowRight: index + 1,
      ArrowUp: index + 1,
      Home: 0,
      End: lastIndex,
    };
    const target = targets[event.key];
    if (target === undefined) return;
    event.preventDefault();
    onActivate(Math.min(lastIndex, Math.max(0, target)));
  };

  return (
    <div
      className="chart-reader"
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={lastIndex}
      aria-valuenow={index}
      aria-valuetext={text}
      onFocus={() => onActivate(index)}
      onBlur={() => onActivate(null)}
      onPointerMove={readPointer}
      onPointerDown={readPointer}
      onPointerLeave={() => onActivate(null)}
      onKeyDown={readKey}
    />
  );
}
