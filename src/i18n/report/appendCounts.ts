export function appendCounts(counts: readonly string[], and: string): string {
  return counts
    .map((count, index) => `${index === counts.length - 1 ? ` ${and} ` : ', '}${count}`)
    .join('');
}

export function joinCounts([first, ...rest]: readonly string[], and: string): string {
  return first === undefined ? '' : `${first}${appendCounts(rest, and)}`;
}
