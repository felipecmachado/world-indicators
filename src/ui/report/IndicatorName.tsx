import { useMessages } from '../../i18n';
import type { Indicator } from '../../indicators';
import { MarkIcon } from '../icons';

export interface IndicatorNameProps {
  indicator: Indicator;
  isComputedWorld: boolean;
}

export function IndicatorName({ indicator, isComputedWorld }: IndicatorNameProps) {
  const messages = useMessages();
  const { id, estimates } = indicator;
  const mark = estimates === 'all' ? 'estimates' : 'some-estimates';
  return (
    <>
      {messages.indicators[id].name}
      {isComputedWorld && ' †'}
      {estimates && (
        <span className="kind-mark" title={messages.kindDetails[mark]}>
          <MarkIcon mark={mark} />
          <span className="visually-hidden">, {messages.kindDetails[mark]}</span>
        </span>
      )}
    </>
  );
}
