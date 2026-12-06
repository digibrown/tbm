# Import record

Source: the local `tbm-editable-preview/docs` WordPress export, read only. The two pilot Markdown edits were carried into the new content. Normal builds are independent of the original checkouts and do not run the importer.

`inventory.json` records each original page, canonical route, content HTML/text baseline, player URLs, hashes of the 87 copied local media files, 29 URL aliases, and unresolved original image references. The two `pilot-*.md` files record the exact user edits at import time. The initial import contains 8 general pages, 14 projects and 3 news posts; `/blog/` and the homepage sections are built from these collections. An existing comment is kept as a read-only archive.

The import script in `scripts/import-wordpress.mjs` refuses to run when the inventory exists. Do not rerun it over edited content. It is retained for provenance, not the content editing workflow.

## Missing original media

These image files were absent from the export. HTTPS requests to the original domain on 6 December 2026 also returned 404:

- `/wp-content/uploads/2014/02/wfg-operahouse.jpg`
- `/wp-content/uploads/2014/02/wfg-operahouse-300x199.jpg`
- `/wp-content/uploads/2014/01/GDSStango21.jpg`
- `/wp-content/uploads/2014/01/GDSStango21-300x199.jpg`
- `/wp-content/uploads/2014/05/vero-pic-.jpg`
- `/wp-content/uploads/2014/05/I-sog-vero-solosml.jpg`

Their references remain in Waiting for Guinness, Gypsy Dub Sound System and I Sognaturi content. Ask Trevor for originals or an approved replacement before publication. Existing third-party images and players are retained as external resources; markup preservation does not establish that a service will play every recording.

## Compatibility resources

Legacy `index.html?p=…html` filenames and old embed routes are static redirect pages leading to the corresponding named Astro route. Encode the question mark as `%3F` when visiting an exported legacy filename. Original feed/comment/API export resources are retained as archival files. WordPress admin, theme scripts, analytics, jQuery, generator metadata and the production CNAME were not imported as application code.

## Design refresh

After validating the initial import, David requested a modern UX without preserving the old template presentation. `/projects/` is now the main project directory and `/biography/` presents the existing biography. The old `/a-homepage-section/` URL renders the same modern project directory; its curated Markdown source remains available. The home page uses selected project cards rather than duplicating every old homepage panel. All original unique content remains in its collection and at its original named page, and local media and encoded legacy links are preserved. The placeholder footer email was replaced with the existing real contact address.
