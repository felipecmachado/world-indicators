import { useMessages } from '../../i18n';
import type { EstimatedShare, Indicator, KindMark } from '../../indicators';
import { MarkIcon } from '../icons';

export interface IndicatorNameProps {
  indicator: Indicator;
  isComputedWorld: boolean;
}

const ESTIMATE_MARKS: Record<EstimatedShare, KindMark> = {
  some: 'some-estimates',
  marked: 'marked-estimates',
  all: 'estimates',
};

export function IndicatorName({ indicator, isComputedWorld }: IndicatorNameProps) {
  const messages = useMessages();
  const { id, estimates } = indicator;
  const mark = estimates && ESTIMATE_MARKS[estimates];
  return (
    <>
      {messages.indicators[id].name}
      {isComputedWorld && ' †'}
      {mark && (
        <span className="kind-mark" title={messages.kindDetails[mark]}>
          <MarkIcon mark={mark} />
          <span className="visually-hidden">, {messages.kindDetails[mark]}</span>
        </span>
      )}
    </>
  );
}
