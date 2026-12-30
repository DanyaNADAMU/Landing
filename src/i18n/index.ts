import en from "./en.json";
import ru from "./ru.json";

// A dictionary is a JSON file so a missing key is a TypeScript error rather than
// an `undefined` rendered into the page. `en` is the reference shape; `ru` must
// match it exactly, which the type below enforces at build time.
export const languages = ["en", "ru"] as const;
export type Language = (typeof languages)[number];

const dictionaries = { en, ru } satisfies Record<Language, typeof en>;

export type Dictionary = typeof en;

export function useTranslations(lang: Language): Dictionary {
  return dictionaries[lang];
}

/**
 * Where the version of `path` in another language lives.
 *
 * Both locales are prefixed (`/en/`, `/ru/`), so switching is a prefix swap on
 * the path a visitor is already reading — not a redirect to the home page,
 * which is what makes a language switch feel like a punishment.
 */
export function localizedPath(lang: Language, path: string): string {
  const stripped = path.replace(/^\/(en|ru)(?=\/|$)/, "");
  return `/${lang}${stripped === "/" ? "/" : stripped}`;
}
