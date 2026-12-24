import { getMessages, type Messages } from '../i18n/messages';
import { DEFAULT_LANGUAGE } from '../i18n/languages';
import { INDICATORS } from './catalogue';
import type { Indicator } from './types';

const COMBINING_MARKS = /\p{M}/gu;

function normalize(text: string): string {
  return text.normalize('NFD').replace(COMBINING_MARKS, '').toLowerCase();
}

function getSearchText({ indicators, categories }: Messages, { id, category }: Indicator): string {
  const { name, keywords } = indicators[id];
  return `${name} ${categories[category]} ${keywords}`;
}

export function searchIndicators(messages: Messages, query: string): Indicator[] {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  const english = getMessages(DEFAULT_LANGUAGE);
  return INDICATORS.filter((indicator) => {
    const text = normalize(
      `${getSearchText(messages, indicator)} ${getSearchText(english, indicator)}`,
    );
    return words.every((word) => text.includes(word));
  });
}
