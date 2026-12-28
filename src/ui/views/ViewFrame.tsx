import type { ReactNode, Ref } from 'react';
import { useMessages } from '../../i18n';
import { CloseIcon } from '../icons';
import '../full-page/full-page.css';

export interface ViewFrameProps {
  ref: Ref<HTMLElement>;
  label: string;
  header: ReactNode;
  children: ReactNode;
  onClose: () => void;
}

export function ViewFrame({ ref, label, header, children, onClose }: ViewFrameProps) {
  const { closePage } = useMessages();
  return (
    <section ref={ref} className="full-page panel" aria-label={label} tabIndex={-1}>
      <header className="full-page-header">
        {header}
        <button
          type="button"
          className="full-page-close"
          aria-label={closePage}
          title={closePage}
          onClick={onClose}
        >
          <CloseIcon />
        </button>
      </header>
      {children}
    </section>
  );
}
