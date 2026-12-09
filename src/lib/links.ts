import type { Lang, Route } from "../i18n/ui";
import { routes } from "../i18n/ui";
import { pathTo } from "../i18n/utils";

/** "@download#server" -> /de/download/#server; everything else stays as is. */
export function resolveLink(lang: Lang, link: string): string {
  if (!link.startsWith("@")) return link;
  const [name, hash = ""] = link.slice(1).split("#");
  if (!(name in routes)) throw new Error(`Unknown page in link: ${link}`);
  return pathTo(lang, name as Route, hash);
}

export function isExternal(link: string): boolean {
  return /^https?:\/\//.test(link);
}
