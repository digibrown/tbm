import { parseArgs } from "node:util";
import { mkdir, writeFile, readdir, readFile } from "node:fs/promises";
const { values } = parseArgs({
  options: {
    type: { type: "string" },
    slug: { type: "string" },
    title: { type: "string" },
    date: { type: "string" },
  },
});
const { type, slug, title, date } = values;
if (
  !["pages", "projects", "news"].includes(type) ||
  !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug || "") ||
  !title?.trim()
) {
  throw new Error(
    'Use --type pages|projects|news --slug lower-case-name --title "Title" (news also requires --date YYYY-MM-DD).',
  );
}
if (
  type === "news" &&
  (!/^\d{4}-\d{2}-\d{2}$/.test(date || "") || isNaN(Date.parse(date)))
)
  throw new Error("News requires an explicit --date YYYY-MM-DD.");
const permalink = type === "news" ? `/news/${slug}/` : `/${slug}/`;
if (
  ["/blog/", "/projects/", "/biography/", "/404/", "/author/"].includes(
    permalink,
  )
)
  throw new Error("Reserved route");
for (const file of await readdir("src/content", { recursive: true })) {
  if (!file.endsWith(".md")) continue;
  const body = await readFile("src/content/" + file, "utf8");
  if (
    body.includes(`permalink: ${JSON.stringify(permalink)}`) ||
    body.includes(`permalink: ${permalink}\n`)
  )
    throw new Error("Permalink already exists: " + permalink);
}
await mkdir(`src/content/${type}`, { recursive: true });
const data = { title, permalink, ...(date ? { date } : {}), draft: true };
const path = `src/content/${type}/${slug}.md`;
await writeFile(
  path,
  "---\n" +
    Object.entries(data)
      .map(([key, value]) => `${key}: ${JSON.stringify(value)}`)
      .join("\n") +
    "\n---\n\n",
  { flag: "wx" },
);
console.log(
  `Created ${path} as a draft. Add the supplied content; set draft: false when ready for local preview.`,
);
