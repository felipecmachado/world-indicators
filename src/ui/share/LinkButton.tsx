import { useMessages } from '../../i18n';
import { LinkIcon } from '../icons';
import './share.css';

export interface LinkButtonProps {
  onCopyLink: () => void;
}

export function LinkButton({ onCopyLink }: LinkButtonProps) {
  const { copyLink } = useMessages();
  return (
    <button
      type="button"
      className="link-button"
      aria-label={copyLink}
      title={copyLink}
      onClick={onCopyLink}
    >
      <LinkIcon />
    </button>
  );
}
