export const POSITIVE_PERCENT = /^\d.*%$/;

export function withArticle(preposition: string, value: string): string {
  if (!POSITIVE_PERCENT.test(value)) return `${preposition} ${value}`;
  return preposition === 'en' ? `en el ${value}` : `${preposition}l ${value}`;
}
