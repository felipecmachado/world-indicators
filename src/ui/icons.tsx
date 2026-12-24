import type { IndicatorKind } from '../indicators';

export interface SearchIconProps {
  size: number;
}

export interface KindIconProps {
  kind: IndicatorKind;
}

export function SearchIcon({ size }: SearchIconProps) {
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 18 18" aria-hidden="true">
      <circle cx="7.5" cy="7.5" r="5" strokeWidth="1.6" />
      <path d="M11.5 11.5l4.5 4.5" strokeWidth="1.8" />
    </svg>
  );
}

export function KindIcon({ kind }: KindIconProps) {
  return (
    <svg className="icon" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      {kind === 'level' ? (
        <path d="M3 13V8M8 13V3M13 13V6" strokeWidth="2" />
      ) : (
        <path d="M2 11l4-4 3 3 5-6M14 4h-3.5M14 4v3.5" strokeWidth="1.6" />
      )}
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

export function CloseIcon() {
  return (
    <svg className="icon" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3 3l10 10M13 3L3 13" strokeWidth="1.6" />
    </svg>
  );
}
