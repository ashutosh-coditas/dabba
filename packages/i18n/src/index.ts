import en from '../locales/en.json';
import hi from '../locales/hi.json';

export const defaultLocale = 'en';
export const supportedLocales = ['en'] as const; // 'hi' is added when Hindi is translated

export type Locale = 'en' | 'hi';
export type MessageKey = keyof typeof en;
export type Translator = (key: MessageKey, params?: Record<string, string | number>) => string;

const catalogs: Record<Locale, Partial<Record<MessageKey, string>>> = { en, hi };

/**
 * Returns a translate function for a locale. A key missing from the locale falls back to
 * English, so a partly translated language never shows raw keys.
 * Placeholders look like `{name}`.
 */
export function createTranslator(locale: Locale = defaultLocale): Translator {
  return (key, params) => {
    const template = catalogs[locale][key] ?? catalogs.en[key] ?? key;
    if (!params) return template;
    return template.replace(/\{(\w+)\}/g, (match, name: string) =>
      name in params ? String(params[name]) : match,
    );
  };
}
