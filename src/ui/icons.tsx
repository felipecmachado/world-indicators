import type { ReactNode } from 'react';
import type { KindMark } from '../indicators';

export interface SearchIconProps {
  size: number;
}

export interface MarkIconProps {
  mark: KindMark;
}

const HATCHED_SQUARE = (
  <path
    d="M2.5 2.5h11v11h-11zM2.5 8L8 2.5M2.5 13.5l11-11M8 13.5L13.5 8"
    strokeWidth="1.2"
  />
);

export function SearchIcon({ size }: SearchIconProps) {
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 18 18" aria-hidden="true">
      <circle cx="7.5" cy="7.5" r="5" strokeWidth="1.6" />
      <path d="M11.5 11.5l4.5 4.5" strokeWidth="1.8" />
    </svg>
  );
}

export function ChevronIcon() {
  return (
    <svg className="icon" width="16" height="16" viewBox="0 0 18 18" aria-hidden="true">
      <path d="M3 11.5l6-6 6 6" strokeWidth="1.8" />
    </svg>
  );
}

export function PlayIcon() {
  return (
    <svg className="icon" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
      <path d="M3 1.5v11l9-5.5z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function PauseIcon() {
  return (
    <svg className="icon" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
      <path d="M4 2v10M10 2v10" strokeWidth="2.6" />
    </svg>
  );
}

export function LinkIcon() {
  return (
    <svg className="icon" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path
        d="M7.5 10.5l3-3M8 5.2l1.8-1.8a3.4 3.4 0 0 1 4.8 4.8L12.8 10M10 12.8l-1.8 1.8a3.4 3.4 0 0 1-4.8-4.8L5.2 8"
        strokeWidth="1.5"
      />
    </svg>
  );
}

export function TableIcon() {
  return (
    <svg className="icon" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path d="M2.5 3.5h13v11h-13zM2.5 7.2h13M2.5 10.9h13M6.8 3.5v11" strokeWidth="1.4" />
    </svg>
  );
}

export function CompareIcon() {
  return (
    <svg className="icon" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path d="M2 13l4-5 4 2.5L16 4" strokeWidth="1.6" />
      <path d="M2 6l4 6 4 1.5 6-2" strokeWidth="1.6" strokeDasharray="2.4 1.8" />
    </svg>
  );
}

export function TimelineIcon() {
  return (
    <svg className="icon" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path d="M1.5 11.5h15M3 8.5v3M7 8.5v3M15 8.5v3" strokeWidth="1.4" />
      <path d="M11 5v9.5" strokeWidth="3" />
    </svg>
  );
}

export function ToolsIcon() {
  return (
    <svg className="icon" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path d="M2 4.5h14M2 9h14M2 13.5h14" strokeWidth="1.4" />
      <path d="M12 2.5v4M5.5 7v4M10 11.5v4" strokeWidth="3" />
    </svg>
  );
}

export function ExpandIcon() {
  return (
    <svg className="icon" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M9.5 2.5h4v4M13.5 2.5l-5 5M6.5 13.5h-4v-4M2.5 13.5l5-5" strokeWidth="1.6" />
    </svg>
  );
}

export function BackIcon() {
  return (
    <svg className="icon" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M14 8H2.5M7 3L2 8l5 5" strokeWidth="1.6" />
    </svg>
  );
}

export function ArrowIcon() {
  return (
    <svg className="icon" width="16" height="16" viewBox="0 0 18 18" aria-hidden="true">
      <path d="M2 9h13M10 4l5 5-5 5" strokeWidth="1.6" />
    </svg>
  );
}

export function GlobeIcon() {
  return (
    <svg className="icon" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <circle cx="9" cy="9" r="7" strokeWidth="1.4" />
      <path d="M2 9h14M9 2c-3 3.5-3 10.5 0 14M9 2c3 3.5 3 10.5 0 14" strokeWidth="1.2" />
    </svg>
  );
}

export function FilterIcon() {
  return (
    <svg className="icon" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path d="M2.5 3.5h13L10.8 9.2v5.6l-3.6-2V9.2z" strokeWidth="1.4" />
    </svg>
  );
}

export function CloseIcon() {
  return (
    <svg className="icon" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3 3l10 10M13 3L3 13" strokeWidth="1.6" />
    </svg>
  );
}

export function InfoIcon() {
  return (
    <svg className="icon" width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="8" strokeWidth="1.5" />
      <path d="M8 9h2.4v5M7.8 14.2h5" strokeWidth="1.6" />
      <circle cx="10" cy="6" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

const MARK_SHAPES: Record<KindMark, ReactNode> = {
  'higher-better': <path d="M3 2.5h10M8 14V6M4.5 9L8 5.5 11.5 9" strokeWidth="1.5" />,
  'lower-better': <path d="M3 13.5h10M8 2v8M4.5 7L8 10.5 11.5 7" strokeWidth="1.5" />,
  'world-share': (
    <>
      <circle cx="8" cy="8" r="5.7" strokeWidth="1.4" />
      <path d="M8 8V2.3A5.7 5.7 0 0 1 13.7 8z" fill="currentColor" stroke="none" />
    </>
  ),
  'some-estimates': HATCHED_SQUARE,
  'marked-estimates': HATCHED_SQUARE,
  estimates: HATCHED_SQUARE,
  sparse: (
    <>
      <path d="M3 11.5L12.5 4.5" strokeWidth="1.2" strokeDasharray="1.6 1.8" />
      <circle cx="3" cy="11.5" r="1.9" fill="currentColor" stroke="none" />
      <circle cx="12.7" cy="4.4" r="1.9" fill="currentColor" stroke="none" />
    </>
  ),
  quarterly: <path d="M2.5 2.5h11v11h-11zM8 2.5v11M2.5 8h11" strokeWidth="1.3" />,
};

export function StarIcon() {
  return (
    <svg className="icon" width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M8 1.2l2.1 4.4 4.8.6-3.5 3.3.9 4.8L8 12l-4.3 2.3.9-4.8L1.1 6.2l4.8-.6z"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}

export function MarkIcon({ mark }: MarkIconProps) {
  return (
    <svg className="icon" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      {MARK_SHAPES[mark]}
    </svg>
  );
}
