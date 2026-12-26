const KEEPS_CAPITAL = /^(\p{Lu}[\p{Lu}\d]|Big Mac)/u;

export function lowerFirst(text: string): string {
  if (KEEPS_CAPITAL.test(text)) return text;
  return `${text.charAt(0).toLowerCase()}${text.slice(1)}`;
}
