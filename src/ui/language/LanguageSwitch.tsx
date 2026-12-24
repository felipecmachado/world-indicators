import { LANGUAGE_OPTIONS, useLanguage } from '../../i18n';
import './language.css';

export function LanguageSwitch() {
  const { language: current, messages, selectLanguage } = useLanguage();

  return (
    <div className="language-switch" role="group" aria-label={messages.chooseLanguage}>
      {LANGUAGE_OPTIONS.map(({ language, code, name }) => (
        <button
          key={language}
          type="button"
          lang={language}
          title={name}
          aria-label={`${code}, ${name}`}
          aria-pressed={language === current}
          onClick={() => selectLanguage(language)}
        >
          {code}
        </button>
      ))}
    </div>
  );
}
