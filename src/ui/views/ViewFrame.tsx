import type { ReactNode, Ref } from 'react';
import '../full-page/full-page.css';

export interface ViewFrameProps {
  ref: Ref<HTMLElement>;
  label: string;
  header: ReactNode;
  children: ReactNode;
}

export function ViewFrame({ ref, label, header, children }: ViewFrameProps) {
  return (
    <section ref={ref} className="full-page panel" aria-label={label} tabIndex={-1}>
      <header className="full-page-header">{header}</header>
      {children}
    </section>
  );
}
