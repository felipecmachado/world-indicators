import type { Language } from '../languages';
import { en, type Messages } from './en';
import { es } from './es';
import { ptBR } from './ptBR';

export type { Messages } from './en';

const MESSAGES: Record<Language, Messages> = { en, 'pt-BR': ptBR, es };

export function getMessages(language: Language): Messages {
  return MESSAGES[language];
}
