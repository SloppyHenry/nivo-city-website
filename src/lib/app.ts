// The NivOS companion app: latest GitHub release of SloppyHenry/nivos with an APK, fetched once
// per build. The Android workflow there creates a release for every tag.
export const APP_REPO = "SloppyHenry/nivos";

export interface AppRelease {
  version: string;
  apk: { url: string; size: number };
}

let cache: Promise<AppRelease | undefined> | undefined;

export function getAppRelease(): Promise<AppRelease | undefined> {
  cache ??= load();
  return cache;
}

async function load(): Promise<AppRelease | undefined> {
  const headers: Record<string, string> = { Accept: "application/vnd.github+json", "User-Agent": "nivo-city-website" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const response = await fetch(`https://api.github.com/repos/${APP_REPO}/releases?per_page=10`, { headers });
  if (!response.ok) throw new Error(`NivOS releases: HTTP ${response.status}`);
  const releases = (await response.json()) as {
    tag_name: string;
    draft: boolean;
    prerelease: boolean;
    assets: { name: string; browser_download_url: string; size: number }[];
  }[];
  for (const r of releases) {
    const apk = r.assets.find((a) => a.name.endsWith(".apk"));
    if (!r.draft && !r.prerelease && apk) {
      return { version: r.tag_name.replace(/^v/, ""), apk: { url: apk.browser_download_url, size: apk.size } };
    }
  }
  return undefined;
}
