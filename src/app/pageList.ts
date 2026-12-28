import type { PeerListId } from '../indicators';
import type { ComparedSlots } from './comparison';

export interface PageList {
  iso3: string;
  list: PeerListId;
  edited: ComparedSlots | null;
}
