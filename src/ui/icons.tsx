export interface SearchIconProps {
  size: number;
}

export interface KindIconProps {
  isGrowth: boolean;
}

export function SearchIcon({ size }: SearchIconProps) {
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 18 18" aria-hidden="true">
      <circle cx="7.5" cy="7.5" r="5" strokeWidth="1.6" />
      <path d="M11.5 11.5l4.5 4.5" strokeWidth="1.8" />
    </svg>
  );
}

export function KindIcon({ isGrowth }: KindIconProps) {
  return (
    <svg className="icon" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      {isGrowth ? (
        <path d="M2 11l4-4 3 3 5-6M14 4h-3.5M14 4v3.5" strokeWidth="1.6" />
      ) : (
        <path d="M3 13V8M8 13V3M13 13V6" strokeWidth="2" />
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

export function CloseIcon() {
  return (
    <svg className="icon" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3 3l10 10M13 3L3 13" strokeWidth="1.6" />
    </svg>
  );
}
