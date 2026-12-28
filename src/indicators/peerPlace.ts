import type { Messages } from '../i18n';
import type { PeerRankPhrase } from '../i18n/phrases';
import { buildLedger, type LedgerEntry } from './ledger';
import type { IndicatorView } from './indicatorView';
import { hasStatuses, isAmount, isBalanceId, isGrowth } from './lens';
import { getDirection, isUnmoved } from './wording';

export type NameCountry = (iso3: string) => string;

export interface PeerPlaceRequest {
  view: IndicatorView;
  iso3: string;
  peers: readonly string[];
  nameCountry: NameCountry;
}

type MovePlace = Pick<PeerRankPhrase, 'position' | 'isOnly' | 'opposite'>;

const FEWEST_RANKED = 3;

function readMove(
  messages: Messages,
  { view, nameCountry }: PeerPlaceRequest,
  own: LedgerEntry,
  others: readonly LedgerEntry[],
  isEveryoneRanked: boolean,
): MovePlace {
  const direction = getDirection(own.value);
  const size = Math.abs(own.value);
  const [same, contrary] = [true, false].map((isSame) =>
    others.filter(({ value }) => (getDirection(value) === direction) === isSame),
  );
  const position = same.filter(({ value }) => Math.abs(value) > size).length + 1;
  if (view.lens.windowYears === null || !isEveryoneRanked) {
    return { position, isOnly: false, opposite: null };
  }
  const [odd] = contrary;
  const hasOneContrary =
    contrary.length === 1 && same.length > 0 && !isUnmoved(messages, view.lens, odd.value);
  return {
    position,
    isOnly: same.length === 0,
    opposite: hasOneContrary ? nameCountry(odd.iso3) : null,
  };
}

export function describePeerPlace(messages: Messages, request: PeerPlaceRequest): string | null {
  const { view, iso3, peers } = request;
  const { lens } = view;
  const { indicator, windowYears } = lens;
  const isLevel = windowYears === null && !isGrowth(indicator);
  if (hasStatuses(indicator) || (windowYears === null && isBalanceId(indicator.id))) return null;

  const compared = [iso3, ...peers];
  const ranked = buildLedger(messages, view).filter(
    (entry) => entry.group === 'ranked' && compared.includes(entry.iso3),
  );
  const own = ranked.find((entry) => entry.iso3 === iso3);
  if (!own || ranked.length < FEWEST_RANKED) return null;
  if (ranked.some(({ isEuroAreaFigure }) => isEuroAreaFigure)) return null;
  const others = ranked.filter((entry) => entry !== own);
  const shared = {
    indicatorId: indicator.id,
    direction: getDirection(own.value),
    tiedWith: others.filter(({ value }) => value === own.value).length,
    total: ranked.length,
    compared: compared.length,
  };
  if (isLevel) {
    const higher = others.filter(({ value }) => value > own.value).length;
    const lower = others.filter(({ value }) => value < own.value).length;
    const isNearTop = isAmount(indicator) || higher <= lower;
    return messages.describePeerRank({
      ...shared,
      kind: isAmount(indicator) ? 'amount' : 'level',
      end: isNearTop ? 'highest' : 'lowest',
      position: (isNearTop ? higher : lower) + 1,
      isOnly: false,
      opposite: null,
    });
  }
  const isSteady = own.from !== null && own.from.text === own.to?.text;
  if (isSteady || isUnmoved(messages, lens, own.value)) return null;
  return messages.describePeerRank({
    ...shared,
    kind: windowYears === null ? 'growth' : 'change',
    end: 'highest',
    ...readMove(messages, request, own, others, ranked.length === compared.length),
  });
}
