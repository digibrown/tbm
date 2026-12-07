# Trevor Brown Music — Astro

A separate local Astro site for Trevor and David to develop with Codex. All 25 unique pages/projects/news entries from the WordPress export are now Markdown content, using shared Astro layouts and central theme settings. The existing bio and Dronescapes pilot edits are preserved. The original checkouts and live site are untouched.

## Preview

With Node.js 22.23.4+ (an even-numbered supported release):

```sh
cd /Users/davidbrown/dev/tbm-astro
npm ci
npm run preview
```

Open the URL printed in Terminal, normally http://localhost:4321/. `npm ci` is only needed on initial setup or after dependency changes. `npm run preview` starts Astro's development server and rebuilds when content, components or CSS change. Control-C stops it. For another device on the same network, use this Mac's current IP and the printed port. The local preview runs on your network; the production site is at https://trevorbrownmusic.com/.

`npm run build` creates `dist/`. `npm run preview:build` serves that static build for final checks. The static build is copied into `docs/` in `digibrown/tbm`; Pages still serves `main:/docs`. The historical export is retained as an offline backup, not served on the live site. No Pages or DNS settings are changed. Production pages have canonical URLs and allow indexing; archived and redirect pages discourage indexing.

## Work with Codex

Open this folder as the Codex project. Ask it to read `AGENTS.md` and `DESIGN.md`, then describe the desired change. It can add pages, posts, projects and media, or redesign any part of the site. It does not need a forms-based CMS.

- `src/content/`: editable pages, projects and news.
- `src/styles/theme.css`: site-wide design controls.
- `src/styles/global.css`: responsive layout and styles.
- `src/components/` and `src/layouts/`: reusable presentation.
- `src/data/`: site identity, navigation, social links and featured-project selection.
- `public/media/`: put new images/downloads here.
- `public/wp-content/uploads/`: original local media, retained at existing URLs.
- `migration/`: import evidence and known gaps, outside the served site.

See DESIGN.md for example requests and a detailed file map. Trevor will need his own Codex access and, once GitHub collaboration is set up, his own GitHub account. GitHub access for Trevor is a separate decision. The Astro version is now the main site, and `/new/` links redirect to the corresponding main-site pages.

## Add content

Ask Codex to create it from the supplied text, or use the helper:

```sh
npm run new -- --type projects --slug project-name --title "Project title"
npm run new -- --type pages --slug page-name --title "Page title"
npm run new -- --type news --slug announcement --title "News title" --date YYYY-MM-DD
```

Replace placeholders with supplied details. The helper creates a draft with no invented body text. Add content, then set `draft: false` for local preview. News and projects appear in their collection listings automatically. Pages need a navigation or content link if they should be discoverable. `permalink` determines the URL, independently of the filename.

## Check

```sh
npm run check
npm test
```

Checks cover content schemas and Astro types, the build, original named routes, legacy aliases, local assets/PDF bytes, and internal content links. `npm run test:import` additionally verifies wording and players against the initial import. That archival check is expected to require review after intentional content changes; everyday edits use `npm test`.

Review `/`, `/blog/`, `/a-homepage-section/`, `/dronescapes/`, `/listen/`, `/contact/`, `/downloadable-media/`, `/projects/`, `/biography/` and `/index.html%3Fp=124.html`. Legacy filenames with a literal question mark use `%3F` in the address. They lead to the named Astro page. Existing archive/feed resources are retained, but copied historical feeds are not a live subscription service for future posts; a new feed should be connected before publishing.

## Known source gaps and future review

Six old image references were missing from the export and returned HTTP 404 at the original domain. They are inventoried in migration/README.md; no replacements were invented. External music/video playback still depends on the providers. The refreshed footer uses the existing `electricbrown@gmail.com` contact address; the old WordPress template placeholder has been removed.

The old comments are retained as read-only content, with no new comment submission service. The production site is at `/`. The retired `/archive/` URLs return 404. GitHub access for Trevor remains a separate decision.

## Refreshed UX

The local design now uses a dark green/lime hero, warm neutral content areas, a compact five-link menu, selected-work cards, a filterable project directory, a dedicated biography page, an editorial news list and a useful contact footer. The old template layout has been replaced, while content, downloads, players and legacy links are retained. There are 8 imported general pages, 14 projects and 3 news posts. Project categories and homepage featured selection can be changed in `src/data/site.ts` or project frontmatter.

## Publish production updates

On 6 December 2026, David authorised replacing the main site with Astro and moving the WordPress export to `https://trevorbrownmusic.com/archive/`. The tracked source is `astro/` in `digibrown/tbm`. The standalone local development folder is `/Users/davidbrown/dev/tbm-astro`.

Build and test the Astro source with `npm ci` on first setup, `npm run check`, and `npm run test:import`. In a separate clean repository checkout, sync `dist/` into `docs/` while excluding and preserving `CNAME` and `new/`. Do not restore `docs/archive/` to the deployed tree. Never use an unrestricted `--delete` against the published docs directory. Review all changed files and push only when the user asks to publish. Do not force push or alter Pages/DNS settings.

`base: '/'` is the production base, and `site` supplies the production canonical domain. `build.assets: 'assets'` avoids Jekyll's underscore-directory exclusion. All named content pages and old exported aliases remain available. The old `/new/` pages now redirect to the corresponding main-site URLs; old preview assets are retained for compatibility.

Before public retirement on 7 December 2026, the historical archive had a visible banner, local links rewritten under `/archive/`, disabled forms and noindex metadata. Its original tracked files are preserved in Git history and tag `wordpress-before-astro-2026-12-06`. The sanitized archive and its manifest can be recovered from commit `82ea49d6a25c0b936eb60cfb14ee19c053fa4a40`; do not restore the older unsanitized export. The manifest in `migration/wordpress-archive-manifest.json` records every archived file and its hashes. `scripts/archive-wordpress.mjs` is a one-time migration utility and refuses to overwrite an existing archive.

The nine original gaps in the archive are the six previously missing images and three obsolete WordPress service endpoints. Existing external embeds depend on their providers. The original production settings remain `main:/docs` and the same custom domain.

To check a staged cutover or archived deployment, run `node scripts/check-cutover.mjs /absolute/path/to/checkout/docs --retired-archive`. This checks that the archive stays offline, preview redirects and root links resolve, and the custom domain is preserved. Omit the flag only when checking a historical checkout with a public archive. Historical copied feeds remain archival resources; a fresh generated feed is a separate improvement.

The Instagram content ideas are an editorial proposal, not part of this production cutover.

## Homepage Instagram mosaic

`src/data/instagram.json` curates six real Instagram posts with locally stored cover images in `public/media/instagram/`. `InstagramMosaic.astro` renders the selection below the news section. Change the JSON and corresponding local image to replace a tile. This is a manual selection, not a live feed; it requires no Instagram credentials or third-party widget. Keep each image paired with its original post URL and descriptive alt text.
