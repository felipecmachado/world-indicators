import type { ReactNode, Ref } from 'react';
import { useMessages } from '../../i18n';
import { BackIcon } from '../icons';
import './full-page.css';

export interface FullPageProps {
  backButton: Ref<HTMLButtonElement>;
  label: string;
  header: ReactNode;
  children: ReactNode;
  onBack: () => void;
}

export function FullPage({ backButton, label, header, children, onBack }: FullPageProps) {
  const messages = useMessages();
  return (
    <section className="full-page panel" aria-label={label} tabIndex={-1}>
      <header className="full-page-header">
        <button ref={backButton} type="button" className="full-page-back" onClick={onBack}>
          <BackIcon />
          {messages.backToMap}
        </button>
        {header}
      </header>
      {children}
    </section>
  );
}
