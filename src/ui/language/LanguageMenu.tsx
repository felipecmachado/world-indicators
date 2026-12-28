import { LANGUAGE_OPTIONS, useLanguage } from '../../i18n';
import { ChoiceMenu } from '../menu/ChoiceMenu';

const CHOICES = LANGUAGE_OPTIONS.map(({ language, code, name }) => ({
  id: language,
  text: code,
  name,
  lang: language,
}));

export function LanguageMenu() {
  const { language, messages, selectLanguage } = useLanguage();
  return (
    <ChoiceMenu
      label={messages.chooseLanguage}
      choices={CHOICES}
      current={language}
      onChoose={selectLanguage}
    />
  );
}
