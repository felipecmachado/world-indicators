export interface PageFrame {
  isFramed: boolean;
  address: string;
}

export function readHash(): string {
  try {
    return window.location.hash.slice(1);
  } catch {
    return '';
  }
}

export function replaceHash(hash: string): void {
  try {
    window.location.replace(`#${hash}`);
  } catch {
    return;
  }
}

function dropHash(address: string): string {
  return address.split('#')[0];
}

export function readPageFrame(): PageFrame {
  try {
    return { isFramed: window.self !== window.top, address: window.location.href };
  } catch {
    return { isFramed: true, address: '' };
  }
}

export function getShareBase(
  configured: string | undefined,
  { isFramed, address }: PageFrame,
): string | null {
  if (configured) return dropHash(configured);
  return isFramed ? null : dropHash(address);
}
