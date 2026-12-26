import { useMessages } from '../../i18n';
import { listKinds, type Indicator } from '../../indicators';
import { MarkIcon } from '../icons';

export interface KindMarksProps {
  indicator: Indicator;
}

export function KindMarks({ indicator }: KindMarksProps) {
  const messages = useMessages();
  return listKinds(indicator).map((mark) => (
    <span key={mark} className="kind-mark" title={messages.kindDetails[mark]}>
      <MarkIcon mark={mark} />
    </span>
  ));
}
