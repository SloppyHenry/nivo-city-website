# Nivo City website

Source of [www.nivo-game.de](https://www.nivo-game.de): an [Astro](https://astro.build) static site in English and German.

## Structure

| Path | Content |
| --- | --- |
| `src/content/pages/<lang>/*.yaml` | Page texts, built from sections (hero, cards, gallery, …) |
| `src/content/news/<lang>/*.md` | News posts |
| `src/content/legal/<lang>/*.md` | Imprint and privacy policy |
| `src/i18n/ui.ts` | Interface strings and the URL slug of every page per language |
| `src/lib/releases.ts` | Game releases from GitHub: downloads, teaser, patch notes |
| `src/components/`, `src/layouts/` | Templates |
| `public/` | Images, fonts, logo, CMS |

Content and code are separate: editors only touch `src/content`, either directly
or through the CMS at `/admin/` (Sveltia CMS; sign in with a GitHub access token
that can write to this repository). Every language has its own file, so a
missing translation is visible in the CMS.

## Releases

Patch notes, the "new version" teaser and the download buttons come from the
game's GitHub releases at build time. English text: the release description.
German text: `docs/patchnotes/<tag>.de.md` in the game repository. A release
marked as *pre-release* is teased as a preview. The site is rebuilt on every
push, on a `game-release` repository dispatch and hourly.

## Development

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # type check and build to dist/
```

## Deployment

`.github/workflows/deploy.yml` builds `dist/` in one job and uploads it with rsync over SSH in
a second one, so npm packages never see the deploy key. It needs the secret `DEPLOY_KEY` and the
variables `DEPLOY_HOST` and `DEPLOY_KNOWN_HOSTS`. The web server serves the folder as static files
with HTTPS.

## Account area

`/en/account/` and `/de/konto/` let players log in with their Nivo City account, see the servers
they joined (online or last seen), ask a server to delete their data, change their password and
delete the account. The page is static; `src/lib/account.ts` talks to the coordinator through
`/api/konto/web/…`, which Caddy passes to the coordinator on the same origin (see
`deploy/Caddyfile.website`). The session is an HttpOnly cookie the script never reads.
