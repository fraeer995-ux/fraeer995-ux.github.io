export type Language = 'ru' | 'en';
export type Theme = 'dark' | 'light';

export interface Preferences {
  language: Language;
  theme: Theme;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export const DEFAULT_PREFERENCES: Preferences = {
  language: 'ru',
  theme: 'dark',
};

const LANGUAGE_KEY = 'portfolio.v2.language';
const THEME_KEY = 'portfolio.v2.theme';

export function isValidLanguage(value: unknown): value is Language {
  return value === 'ru' || value === 'en';
}

export function isValidTheme(value: unknown): value is Theme {
  return value === 'dark' || value === 'light';
}

export function readPreferences(storage?: StorageLike | null): Preferences {
  if (!storage) return { ...DEFAULT_PREFERENCES };
  let language: Language = DEFAULT_PREFERENCES.language;
  let theme: Theme = DEFAULT_PREFERENCES.theme;

  try {
    const rawLang = storage.getItem(LANGUAGE_KEY);
    if (isValidLanguage(rawLang)) language = rawLang;
  } catch {
    // Ignore storage access errors in restricted environments
  }

  try {
    const rawTheme = storage.getItem(THEME_KEY);
    if (isValidTheme(rawTheme)) theme = rawTheme;
  } catch {
    // Ignore storage access errors in restricted environments
  }

  return { language, theme };
}

export function savePreference(
  storage: StorageLike | null | undefined,
  key: 'language' | 'theme',
  value: string,
): void {
  if (!storage) return;
  if (key === 'language' && isValidLanguage(value)) {
    try {
      storage.setItem(LANGUAGE_KEY, value);
    } catch {
      // Ignore storage write errors
    }
  } else if (key === 'theme' && isValidTheme(value)) {
    try {
      storage.setItem(THEME_KEY, value);
    } catch {
      // Ignore storage write errors
    }
  }
}
