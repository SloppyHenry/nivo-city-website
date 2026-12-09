import { defaultLang, languages, routes, ui, type Lang, type Route, type UiKey } from "./ui";

export function isLang(value: unknown): value is Lang {
  return typeof value === "string" && value in languages;
}

export function useTranslations(lang: Lang) {
  return (key: UiKey, vars: Record<string, string> = {}) => {
    const text: string = ui[lang][key] ?? ui[defaultLang][key];
    return text.replace(/\{(\w+)\}/g, (_, name: string) => vars[name] ?? `{${name}}`);
  };
}

/** Absolute path of a page in the given language, e.g. ("de", "game") -> /de/spiel/ */
export function pathTo(lang: Lang, route: Route, hash = ""): string {
  const slug = routes[route][lang];
  return `/${lang}/${slug ? `${slug}/` : ""}${hash ? `#${hash}` : ""}`;
}

export function otherLang(lang: Lang): Lang {
  return lang === "de" ? "en" : "de";
}

export const allLangs = Object.keys(languages) as Lang[];

/** Static paths for a page that exists in every language. */
export function langPaths() {
  return allLangs.map((lang) => ({ params: { lang } }));
}

export function formatDate(date: Date, lang: Lang): string {
  return date.toLocaleDateString(lang === "de" ? "de-DE" : "en-GB", {
    day: "2-digit",
    month: lang === "de" ? "2-digit" : "short",
    year: "numeric",
  });
}
