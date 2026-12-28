import type { ChangeEvent } from 'react';
import { LANGUAGE_OPTIONS, useLanguage } from '../../i18n';
import { ChevronIcon } from '../icons';
import './language.css';

export function LanguageSelect() {
  const { language: current, messages, selectLanguage } = useLanguage();

  const changeLanguage = ({ target }: ChangeEvent<HTMLSelectElement>) => {
    const option = LANGUAGE_OPTIONS.find(({ language }) => language === target.value);
    if (option) selectLanguage(option.language);
  };

  const code = LANGUAGE_OPTIONS.find(({ language }) => language === current)?.code;

  return (
    <div className="language-select" data-code={code}>
      <select aria-label={messages.chooseLanguage} value={current} onChange={changeLanguage}>
        {LANGUAGE_OPTIONS.map(({ language, name }) => (
          <option key={language} value={language} lang={language}>
            {name}
          </option>
        ))}
      </select>
      <ChevronIcon />
    </div>
  );
}
