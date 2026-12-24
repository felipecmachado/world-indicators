import { useCallback, useEffect, useState } from 'react';
import { getShareBase, readPageFrame } from '../../app/address';

export type ShareOutcome = 'copied' | 'refused';

export interface ShareNotice {
  outcome: ShareOutcome;
  address: string;
  names: string;
}

export interface LinkCopier {
  notice: ShareNotice | null;
  copyLink: (() => void) | null;
  dismiss: () => void;
}

const TOAST_MS = 3000;
const SHARE_BASE = getShareBase(import.meta.env.VITE_SHARE_BASE_URL, readPageFrame());

async function writeToClipboard(text: string): Promise<ShareOutcome> {
  try {
    await navigator.clipboard.writeText(text);
    return 'copied';
  } catch {
    return 'refused';
  }
}

export function useCopyLink(link: string | null, names: string): LinkCopier {
  const [notice, setNotice] = useState<ShareNotice | null>(null);
  const dismiss = useCallback(() => setNotice(null), []);

  useEffect(() => {
    if (notice?.outcome !== 'copied') return;
    const timer = setTimeout(dismiss, TOAST_MS);
    return () => clearTimeout(timer);
  }, [notice, dismiss]);

  const copyLink = async () => {
    const address = `${SHARE_BASE}#${link}`;
    const outcome = await writeToClipboard(address);
    setNotice({ outcome, address, names });
  };

  return { notice, copyLink: SHARE_BASE === null || link === null ? null : copyLink, dismiss };
}
