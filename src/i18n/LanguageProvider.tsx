import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { DEFAULT_LANGUAGE, detectLanguage, type Language } from './languages';
import { getMessages, type Messages } from './messages';
import { readSavedLanguage, saveLanguage } from './savedLanguage';

export interface LanguageState {
  language: Language;
  messages: Messages;
  selectLanguage: (language: Language) => void;
}

export interface LanguageProviderProps {
  children: ReactNode;
}

const LanguageContext = createContext<LanguageState>({
  language: DEFAULT_LANGUAGE,
  messages: getMessages(DEFAULT_LANGUAGE),
  selectLanguage: () => undefined,
});

export function LanguageProvider({ children }: LanguageProviderProps) {
  const [language, setLanguage] = useState(() =>
    detectLanguage(readSavedLanguage(), navigator.languages),
  );
  const messages = getMessages(language);

  useLayoutEffect(() => {
    document.documentElement.lang = language;
    document.title = messages.brand;
  }, [language, messages]);

  const selectLanguage = useCallback((next: Language) => {
    saveLanguage(next);
    setLanguage(next);
  }, []);

  const state = useMemo(
    () => ({ language, messages, selectLanguage }),
    [language, messages, selectLanguage],
  );
  return <LanguageContext value={state}>{children}</LanguageContext>;
}

export function useLanguage(): LanguageState {
  return useContext(LanguageContext);
}

export function useMessages(): Messages {
  return useLanguage().messages;
}
