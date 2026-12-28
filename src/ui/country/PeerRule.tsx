import { useId, useState } from 'react';
import { getDisplayName } from '../../data/displayName';
import type { Country } from '../../data/types';
import { useMessages } from '../../i18n';
import { describePeerChoice, type CountryPeers, type PeerListId } from '../../indicators';

export interface PeerRuleProps {
  country: Country;
  peers: CountryPeers;
  list: PeerListId;
}

export function PeerRule({ country, peers, list }: PeerRuleProps) {
  const messages = useMessages();
  const [isOpen, setIsOpen] = useState(false);
  const ruleId = useId();
  const name = getDisplayName(messages.language, country);
  const { rule, basis } = describePeerChoice(messages, peers, list, name);
  return (
    <>
      <button
        type="button"
        className="peer-rule-button"
        aria-expanded={isOpen}
        aria-controls={isOpen ? ruleId : undefined}
        onClick={() => setIsOpen(!isOpen)}
      >
        {messages.peers.howChosen}
      </button>
      {isOpen && (
        <div id={ruleId} className="peer-rule">
          <p>{rule}</p>
          <p>{basis}</p>
        </div>
      )}
    </>
  );
}
