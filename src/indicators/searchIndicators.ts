import { getMessages, type Messages } from '../i18n/messages';
import { matchesWords } from '../i18n/foldText';
import { DEFAULT_LANGUAGE } from '../i18n/languages';
import { INDICATORS } from './catalogue';
import type { Indicator } from './types';

function getNameText({ indicators, categories }: Messages, { id, category }: Indicator): string {
  const { name, keywords } = indicators[id];
  return `${name} ${categories[category]} ${keywords}`;
}

function getDescription({ indicators, explanations }: Messages, { id }: Indicator): string {
  return `${indicators[id].unit} ${explanations[id].line}`;
}

export function searchIndicators(messages: Messages, query: string): Indicator[] {
  const english = getMessages(DEFAULT_LANGUAGE);
  const byName: Indicator[] = [];
  const byDescription: Indicator[] = [];
  for (const indicator of INDICATORS) {
    const names = `${getNameText(messages, indicator)} ${getNameText(english, indicator)}`;
    if (matchesWords(names, query)) byName.push(indicator);
    else if (matchesWords(`${names} ${getDescription(messages, indicator)}`, query)) {
      byDescription.push(indicator);
    }
  }
  return [...byName, ...byDescription];
}
