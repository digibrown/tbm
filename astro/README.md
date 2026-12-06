# Trevor Brown Music — Astro

A separate local Astro site for Trevor and David to develop with Codex. All 25 unique pages/projects/news entries from the WordPress export are now Markdown content, using shared Astro layouts and central theme settings. The existing bio and Dronescapes pilot edits are preserved. The original checkouts and live site are untouched.

## Preview

With Node.js 22.23.4+ (an even-numbered supported release):

```sh
cd /Users/davidbrown/dev/tbm-astro
npm ci
npm run preview
```

Open the URL printed in Terminal, normally http://localhost:4321/new/. `npm ci` is only needed on initial setup or after dependency changes. `npm run preview` starts Astro's development server and rebuilds when content, components or CSS change. Control-C stops it. For another device on the same network, use this Mac's current IP and the printed port. The local preview runs on your network; the public preview is at https://trevorbrownmusic.com/new/.

`npm run build` creates `dist/`. `npm run preview:build` serves that static build for final checks. The static build is copied into `docs/new/` in `digibrown/tbm`; Pages still serves the existing `main:/docs` source. No Pages or DNS settings are changed. Preview pages have `noindex` metadata.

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

See DESIGN.md for example requests and a detailed file map. Trevor will need his own Codex access and, once GitHub collaboration is set up, his own GitHub account. GitHub access for Trevor is a separate decision. The public `/new/` preview is deployed without replacing the main site.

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

The old comments are retained as read-only content, with no new comment submission service. The public preview is available under `/new/`. GitHub access for Trevor and replacing the main site remain separate decisions.

## Refreshed UX

The local design now uses a dark green/lime hero, warm neutral content areas, a compact five-link menu, selected-work cards, a filterable project directory, a dedicated biography page, an editorial news list and a useful contact footer. The old template layout has been replaced, while content, downloads, players and legacy links are retained. There are 8 imported general pages, 14 projects and 3 news posts. Project categories and homepage featured selection can be changed in `src/data/site.ts` or project frontmatter.

## Publish the /new/ preview

The user authorised publishing this preview at `https://trevorbrownmusic.com/new/` on 6 December 2026. The tracked Astro source lives in `astro/` in `digibrown/tbm`, and generated files live only in `docs/new/`. The standalone local development folder remains `/Users/davidbrown/dev/tbm-astro`.

Build with `npm ci`, `npm run check`, and `npm run test:import` in the Astro source folder. Copy `dist/` into `docs/new/` in a separate clean repository checkout. Review the commit: only `astro/**` and `docs/new/**` may change. Never copy into the root `docs/`, change `docs/CNAME`, or change Pages/DNS settings. Commit and push only when the user asks to publish. A normal push must reject concurrent remote changes; do not force push.

`base: '/new/'` and the shared response/build transformer prefix navigation, Markdown links, images, srcset and legacy redirects. Content permalinks remain portable. `build.assets: 'assets'` deliberately avoids Jekyll's underscore-directory exclusion. The preview retains `noindex, nofollow`; this discourages search indexing but does not make the public URL private. Historical copied feeds are archival and still require a generated replacement for future subscriptions.

Local routes now start with `/new/`, for example http://localhost:4321/new/projects/ and http://localhost:4321/new/dronescapes/.
