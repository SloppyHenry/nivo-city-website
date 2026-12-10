// Game releases from the public GitHub API, fetched once per build.
// Notes come from docs/patchnotes/<tag>.<lang>.md in the game repository, read from main so
// they can be added or corrected after the release; for English the release text is the
// fallback, for German the English text (with a note).
import { marked } from "marked";
import type { Lang } from "../i18n/ui";

export const GAME_REPO = "SloppyHenry/nivo-city";
const API = `https://api.github.com/repos/${GAME_REPO}/releases?per_page=30`;
const RAW = `https://raw.githubusercontent.com/${GAME_REPO}`;

export interface Asset {
  name: string;
  url: string;
  size: number;
}

export interface Release {
  tag: string;
  version: string;
  title: string;
  date: Date;
  prerelease: boolean;
  url: string;
  assets: Asset[];
  notes: Record<Lang, string>;
  /** true when the German text fell back to English */
  germanMissing: boolean;
}

interface ApiRelease {
  tag_name: string;
  name: string | null;
  body: string | null;
  draft: boolean;
  prerelease: boolean;
  published_at: string;
  html_url: string;
  assets: { name: string; browser_download_url: string; size: number }[];
}

let cache: Promise<Release[]> | undefined;

/** All published releases, newest first. Cached for the whole build. */
export function getReleases(): Promise<Release[]> {
  cache ??= load();
  return cache;
}

async function load(): Promise<Release[]> {
  const headers: Record<string, string> = { Accept: "application/vnd.github+json", "User-Agent": "nivo-city-website" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const response = await fetch(API, { headers });
  if (!response.ok) throw new Error(`GitHub releases: HTTP ${response.status}`);
  const data = (await response.json()) as ApiRelease[];
  return Promise.all(data.filter((r) => !r.draft).map(toRelease));
}

async function toRelease(r: ApiRelease): Promise<Release> {
  const notes = (lang: Lang) => fetchText(`${RAW}/main/docs/patchnotes/${r.tag_name}.${lang}.md`);
  const [en, german] = await Promise.all([notes("en"), notes("de")]);
  const english = en ?? (r.body ?? "").trim();
  const version = r.tag_name.replace(/^v/, "");
  const name = (r.name ?? "").trim();
  return {
    tag: r.tag_name,
    version,
    title: name === r.tag_name || name === version ? "" : name,
    date: new Date(r.published_at),
    prerelease: r.prerelease,
    url: r.html_url,
    assets: r.assets.map((a) => ({ name: a.name, url: a.browser_download_url, size: a.size })),
    notes: { en: english, de: german ?? english },
    germanMissing: german === null && english !== "",
  };
}

async function fetchText(url: string): Promise<string | null> {
  const response = await fetch(url);
  return response.ok ? (await response.text()).trim() : null;
}

export function latestStable(releases: Release[]): Release | undefined {
  return releases.find((r) => !r.prerelease);
}

export function anchor(release: Release): string {
  return `v${release.version.replaceAll(".", "-")}`;
}

export function notesHtml(release: Release, lang: Lang): string {
  return marked.parse(release.notes[lang], { async: false });
}

/** First paragraph of the notes, used as teaser. */
export function teaserHtml(release: Release, lang: Lang): string {
  const first = release.notes[lang]
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .find((block) => block && !/^[#*\-]/.test(block));
  return first ? marked.parseInline(first.replace(/\s+/g, " "), { async: false }) : "";
}

export function megabytes(bytes: number): string {
  return `${Math.round(bytes / 1_000_000)} MB`;
}
