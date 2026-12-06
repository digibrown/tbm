# Trevor Brown Music — Astro

Trevor and David use Codex to edit content AND design. This is the clean local Astro version. Work in this folder. Do not modify sibling `tbm` or `tbm-editable-preview` checkouts. The main site remains the old `main:/docs` export in `digibrown/tbm`. The user authorised a public Astro preview at `/new/` on 6 December 2026; source is tracked in `astro/` and output only in `docs/new/`. Do not push, publish, add a deployment workflow, claim the production domain, or change Pages, DNS or repository access unless explicitly requested.

## Work autonomously on local changes

Read README.md and DESIGN.md. Implement requested local edits, run the relevant checks, and show the result. Routine content and design edits do not require another permission question. Never invent Trevor's credits, dates, collaborators, venues or URLs. Preserve his voice; current draft wording (including the bio's opening “test”) is intentional until asked to change it.

## Where to make changes

- Content: `src/content/pages`, `src/content/projects`, `src/content/news`.
- Site-wide colours, fonts, spacing, hero height: `src/styles/theme.css`.
- Responsive layout and content styling: `src/styles/global.css`.
- Global HTML: `src/layouts/SiteLayout.astro`.
- Header, navigation, footer and lists: `src/components/`.
- Navigation labels/hierarchy: `src/data/navigation.json`.
- Site name, tagline, hero, portrait and featured-project order: `src/data/site.ts`.
- Social links: `src/data/social.json`. The footer email uses the existing contact address from `site.ts`.
- New media: `public/media/`. Imported media stays in `public/wp-content/uploads/` to preserve existing download/image URLs. There is no WordPress runtime.

## Adding content

Use an existing Markdown entry or `npm run new -- --type projects --slug project-name --title "Supplied title"`. News additionally requires `--date YYYY-MM-DD` from the user. The helper makes drafts; fill in supplied text and set `draft: false` for preview. Drafts are omitted from built pages and lists. Each entry needs a unique `permalink` with leading/trailing slash. Keep existing permalinks stable. Projects appear automatically in `/projects/` and the legacy project directory and news in `/blog/`; add a main-menu entry in navigation.json if requested. Pages are routed automatically but need a link for discovery.

Keep iframe URLs, query parameters, permissions and meaningful player heights intact unless the change requests it. HTML embeds can remain in Markdown. Review `/listen/` and `/dronescapes/` after media/layout changes. Preserve all local PDFs and legacy alias files in `public/`. Do not edit `dist/`, `.astro/`, or the migration inventory by hand for routine changes.

## Verify and hand over

Run `npm ci` on first setup, `npm run check` and `npm test`. Use `npm run preview` (Astro dev server, live rebuild) and report the actual URL printed in Terminal. Review desktop and mobile for design changes. `npm run test:import` is an archival verification of the initial import and deliberately checks original wording; it is not the everyday test after intentional content changes.

Explain changed files, verification and remaining limitations. The public preview is at `https://trevorbrownmusic.com/new/`. Further publishing requires an explicit user request. The six image references documented in `migration/README.md` were already absent from the source export and returned 404 remotely; do not fabricate replacements.

## Modern UX baseline

David explicitly requested a modern refresh without preserving the old WordPress presentation. Keep the compact navigation, responsive project cards, filters and clean content layouts unless the requested design changes them. `/biography/` renders the original bio; `/projects/` is the main directory. `featuredProjects` in site.ts controls the homepage selection. Use `category` in project frontmatter to override imported grouping. Keep all original named routes and encoded aliases working, but do not reintroduce WordPress menus, template placeholders or repeated homepage panels.

For an authorised preview update, use a separate clean checkout, build and test the Astro source, and change only `astro/**` and `docs/new/**`. Preserve every existing main-site file and Pages/DNS setting. Content, CSS and local preview edits remain local unless publishing is requested. The Astro base is `/new/`; never remove path-isolation checks to silence a failure.
