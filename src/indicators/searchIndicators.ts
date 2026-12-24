import { getMessages, type Messages } from '../i18n/messages';
import { matchesWords } from '../i18n/foldText';
import { DEFAULT_LANGUAGE } from '../i18n/languages';
import { INDICATORS } from './catalogue';
import type { Indicator } from './types';

function getSearchText({ indicators, categories }: Messages, { id, category }: Indicator): string {
  const { name, keywords } = indicators[id];
  return `${name} ${categories[category]} ${keywords}`;
}

export function searchIndicators(messages: Messages, query: string): Indicator[] {
  const english = getMessages(DEFAULT_LANGUAGE);
  return INDICATORS.filter((indicator) =>
    matchesWords(`${getSearchText(messages, indicator)} ${getSearchText(english, indicator)}`, query),
  );
}
