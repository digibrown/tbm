# Changing the design with Codex

Trevor can open this folder in Codex and describe the change. No CMS, GitHub web editor or manual coding is required for that workflow.

Start a request with: “Read AGENTS.md and DESIGN.md. Make this change locally, show me the preview and run the checks. Don't publish.”

Examples:

- “Make the site dark with warm white text and a muted gold accent. Keep the photos and content.”
- “Use larger headings, more space and a smaller header photograph.”
- “Redesign the homepage around a project grid, then biography and latest news.”
- “Give every project a large image, introduction and full-width music players.”
- “Add a news post using this text and these photos.”
- “Make the navigation simpler on phones.”

## Design map

| Change                                                     | Starting point                                                     |
| ---------------------------------------------------------- | ------------------------------------------------------------------ |
| Colours, typography, widths, spacing, hero sizing          | `src/styles/theme.css`                                             |
| Page columns, grids, responsive behaviour and media sizing | `src/styles/global.css`                                            |
| Header and hero composition                                | `src/components/Header.astro`                                      |
| Navigation structure                                       | `src/data/navigation.json`, `src/components/Header.astro`          |
| Footer and social links                                    | `src/components/Footer.astro`, `src/data/social.json`              |
| Page-wide metadata and HTML shell                          | `src/layouts/SiteLayout.astro`                                     |
| Individual content page layout                             | `src/components/ContentSection.astro`, `src/pages/[...slug].astro` |
| Project/news cards                                         | `src/components/EntryList.astro`                                   |
| Homepage composition and featured project order            | `src/data/site.ts`, `src/pages/index.astro`                        |

The current design is a modern artist portfolio: dark forest green, warm off-white and a pale lime accent; generous typography; a split performance hero; image-led project cards; a compact mobile menu; and clear news and contact sections. It uses shared Astro components and fresh CSS, without WordPress or jQuery. Colours, typography and spacing are centralised in `theme.css`.

`featuredProjects` in `site.ts` selects and orders the homepage cards. `/projects/` lists every published project and filters by live work, composition or installations. `category` in a project's frontmatter can override the default grouping. `/biography/` renders the existing biography. The legacy project-index URL remains usable but renders the new directory.

Layouts are fully editable: the theme file is a convenient starting point, not a limit on Codex's design freedom. Maintain keyboard navigation, readable contrast, responsive images and usable music players. Check a narrow phone viewport as well as desktop before handing over a design change.

## Content structure

Pages, projects and news are Markdown collections with frontmatter. Existing links keep their original named routes. New content can use straightforward permalinks such as `/new-project/` or `/news/new-announcement/`.

```yaml
---
title: "A supplied project title"
permalink: "/new-project/"
description: "An optional supplied summary for cards."
image: "/media/supplied-photo.jpg"
draft: false
---
```

The body can contain Markdown and HTML players. News also requires a `date: "YYYY-MM-DD"`. A draft is not emitted, and is not linked by automatic lists; set it to false for local review. Keep future publishing separate from this local draft flag.

The homepage shows a selected set of projects, while the project directory lists the collection automatically. New posts appear in the news list. All source content remains editable; Codex can change the selection, category labels, layouts and navigation together.

Project filters live in `src/components/ProjectDirectory.astro`. Card artwork is in `ProjectArtwork.astro`, with project-specific image selection in `site.ts`; unillustrated work uses an abstract graphic rather than an unrelated photo. Contact shortcuts are in `ContactDetails.astro`.
