// One-time import. Normal builds never read or modify the old checkouts.
import {
  readFile,
  writeFile,
  readdir,
  mkdir,
  cp,
  access,
} from "node:fs/promises";
import { resolve, relative, dirname } from "node:path";
import { createHash } from "node:crypto";
import { load } from "cheerio";
import TurndownService from "turndown";
const source = resolve(process.argv[2] || "../tbm-editable-preview");
const docs = resolve(source, "docs");
try {
  await access("migration/inventory.json");
  throw Error("Already imported: edit src/content instead.");
} catch (e) {
  if (e.code !== "ENOENT") throw e;
}
const all = (await readdir(docs, { recursive: true, withFileTypes: true }))
  .filter((x) => x.isFile())
  .map((x) => relative(docs, resolve(x.parentPath, x.name)));
const htmlFiles = all.filter((x) => x.endsWith(".html"));
const sources = [];
const ids = new Map();
for (const file of htmlFiles.filter(
  (x) =>
    !x.includes("?") &&
    !/(^|\/)(feed|embed|author|comments|wp-json)(\/|$)/.test(x) &&
    x !== "blog/index.html",
)) {
  const $ = load(await readFile(resolve(docs, file), "utf8"));
  const article = $('article[id^="post-"]').first();
  if (!article.length) continue;
  const route =
    file === "index.html" ? "/" : "/" + file.replace(/index\.html$/, "");
  const id = article.attr("id").replace("post-", "");
  ids.set(id, route);
  const title = article.find(".entry-title").first().text().trim();
  sources.push({ file, route, id, title, $, article });
}
ids.set("13", "/blog/");
const aliases = {};
for (const file of htmlFiles) {
  if (file.includes("?")) {
    const $ = load(await readFile(resolve(docs, file), "utf8"));
    const id = $('article[id^="post-"]')
      .first()
      .attr("id")
      ?.replace("post-", "");
    if (ids.has(id)) aliases["/" + file] = ids.get(id);
  } else if (/\/embed\/index\.html$/.test(file))
    aliases["/" + file] = "/" + file.replace(/embed\/index\.html$/, "");
}
const unresolved = new Set();
function url(raw, file) {
  if (!raw || /^(#|mailto:|tel:|data:)/i.test(raw)) return raw;
  let u;
  try {
    u = new URL(raw, "https://trevorbrownmusic.com/" + file);
  } catch {
    return raw;
  }
  if (
    ![
      "trevorbrownmusic.com",
      "www.trevorbrownmusic.com",
      "35.168.253.218",
    ].includes(u.hostname)
  )
    return raw;
  let path;
  try {
    path = decodeURIComponent(u.pathname);
  } catch {
    return raw;
  }
  if (path === "/" && /^\?p=\d+/.test(u.search))
    return (ids.get(u.searchParams.get("p")) || "/") + u.hash;
  if (path.includes("?") && aliases[path]) return aliases[path] + u.hash;
  if (path.startsWith("/wp-content/uploads/")) {
    const normalized = path.slice(1);
    if (!all.includes(normalized)) unresolved.add(raw);
    return path.split("/").map(encodeURIComponent).join("/") + u.hash;
  }
  const canonical = sources.find(
    (x) => x.route === path || "/" + x.file === path,
  );
  if (canonical) return canonical.route + u.hash;
  if (path === "/blog/index.html" || path.startsWith("/author/tbm"))
    return "/blog/" + u.hash;
  if (path === "/index.html") return "/" + u.hash;
  if (path.startsWith("/wp-") || path.includes("xmlrpc")) {
    unresolved.add(raw);
    return raw;
  }
  return path + u.search + u.hash;
}
const td = new TurndownService({
  headingStyle: "atx",
  bulletListMarker: "-",
  codeBlockStyle: "fenced",
});
// Leave media markup intact: the URL parameters and player permissions matter.
td.keep([
  "iframe",
  "audio",
  "video",
  "source",
  "picture",
  "figure",
  "figcaption",
  "table",
  "script",
  "object",
  "embed",
]);
td.addRule("images", {
  filter: "img",
  replacement: (_, node) => node.outerHTML,
});
const inventory = {
  source: "tbm-editable-preview/docs (read only)",
  importedAt: new Date().toISOString(),
  entries: [],
  assets: [],
  aliases,
  unresolved: [],
};
for (const item of sources) {
  const { $, article, file, route, id } = item;
  const body = article.find(".entry-content").first();
  if (id === "10") body.html("<div data-pilot-bio></div>");
  const date = article.find("time.published").attr("datetime");
  // Include the existing comment as a read-only archive; there is no new comment service.
  const comments = $(".comment-list");
  if (comments.length) {
    const aside = $("<section><h2>Archived comments</h2></section>");
    comments.find(".comment-body").each((_, el) => {
      const c = $(el);
      aside.append(
        $("<blockquote></blockquote>")
          .append(c.find(".comment-content").html() || "")
          .append($("<p></p>").text(c.find(".fn").text())),
      );
    });
    body.append(aside);
  }
  body.find("[href], [src], [srcset]").each((_, el) => {
    const n = $(el);
    for (const attr of ["href", "src"])
      if (n.attr(attr)) n.attr(attr, url(n.attr(attr), file));
    if (n.attr("srcset"))
      n.attr(
        "srcset",
        n
          .attr("srcset")
          .split(",")
          .map((part) => {
            const [u, ...size] = part.trim().split(/\s+/);
            return [url(u, file), ...size].join(" ");
          })
          .join(", "),
      );
    if (n.is("iframe") && !n.attr("title"))
      n.attr("title", item.title + " — embedded media");
    if (n.is("a") && n.attr("target") === "_blank")
      n.attr("rel", "noopener noreferrer");
  });
  // WordPress-only classes/IDs aren't needed by the shared Astro design.
  body.find("*").removeAttr("class").removeAttr("id");
  const baselineHtml = body.html() || "";
  let markdown = td
    .turndown(baselineHtml)
    .replaceAll("</script>", "</script>\n\n");
  if (id === "10")
    markdown = await readFile(resolve(source, "content/bio.md"), "utf8");
  if (id === "124") {
    const intro = await readFile(
      resolve(source, "content/projects/dronescapes-intro.md"),
      "utf8",
    );
    const first = body.find("p").first();
    first.replaceWith("<div data-pilot-intro></div>");
    markdown = td
      .turndown(body.html() || "")
      .replace(/<div data-pilot-intro[^>]*><\/div>/, intro.trim());
    // Turndown removes empty divs: use the original first paragraph boundary instead.
    markdown =
      intro.trim() +
      "\n\n" +
      td.turndown(baselineHtml.replace(/^\s*<p>[\s\S]*?<\/p>/, ""));
  }
  const pageIds = ["10", "11", "12", "14", "63", "109", "169", "226"];
  const collection = date
    ? "news"
    : pageIds.includes(id)
      ? "pages"
      : "projects";
  const slug =
    route === "/"
      ? "home"
      : route.replace(/^\//, "").replace(/\/$/, "").replaceAll("/", "-");
  const contentPath = `src/content/${collection}/${slug}.md`;
  const thumb =
    article.find(".post-thumbnail img").attr("src") ||
    $(".single-featured-image-header img").attr("src");
  const data = {
    title: item.title,
    permalink: route,
    legacyId: id,
    ...(date ? { date: date.slice(0, 10) } : {}),
    ...(thumb ? { image: url(thumb, file) } : {}),
  };
  await writeFile(
    contentPath,
    "---\n" +
      Object.entries(data)
        .map(([k, v]) => k + ": " + JSON.stringify(v))
        .join("\n") +
      "\n---\n\n" +
      markdown.trimEnd() +
      "\n",
  );
  const text = body.text().replace(/\s+/g, " ").trim();
  const embeds = body
    .find("iframe")
    .map((_, el) => $(el).attr("src"))
    .get();
  inventory.entries.push({
    file,
    route,
    id,
    title: item.title,
    collection,
    contentPath,
    embeds,
    baselineHtml,
    text,
  });
}
const home = load(await readFile(resolve(docs, "index.html"), "utf8"));
function navList(list) {
  return list
    .children("li")
    .map((_, el) => {
      const n = home(el);
      const a = n.children("a").first();
      const children = navList(n.children("ul"));
      return {
        label: a.clone().find("svg").remove().end().text().trim(),
        href: url(a.attr("href"), "index.html"),
        ...(children.length ? { children } : {}),
      };
    })
    .get();
}
const navigation = navList(home("#top-menu"));
const social = home(".social-links-menu a")
  .map((_, el) => ({
    label: home(el).text().trim(),
    href: home(el).attr("href"),
  }))
  .get();
await writeFile(
  "src/data/navigation.json",
  JSON.stringify(navigation, null, 2) + "\n",
);
await writeFile("src/data/social.json", JSON.stringify(social, null, 2) + "\n");
await cp(resolve(docs, "wp-content/uploads"), "public/wp-content/uploads", {
  recursive: true,
});
for (const file of all.filter((x) => x.startsWith("wp-content/uploads/"))) {
  const bytes = await readFile(resolve(docs, file));
  inventory.assets.push({
    file: "/" + file,
    sha256: createHash("sha256").update(bytes).digest("hex"),
  });
}
for (const [from, to] of Object.entries(aliases)) {
  const path = resolve("public", from.slice(1));
  await mkdir(dirname(path), { recursive: true });
  await writeFile(
    path,
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta http-equiv="refresh" content="0;url=${to}"><title>Page moved — Trevor Brown</title></head><body><p>This page has moved. <a href="${to}">Continue to the page</a>.</p></body></html>`,
  );
}
// Preserve archive/API export files as compatibility resources, not templates.
for (const file of all.filter(
  (x) => /^(feed\/|comments\/|wp-json\/)/.test(x) || /\/feed\//.test(x),
)) {
  const target = resolve("public", file);
  await mkdir(dirname(target), { recursive: true });
  await cp(resolve(docs, file), target);
}
inventory.unresolved = [...unresolved];
await writeFile(
  "migration/inventory.json",
  JSON.stringify(inventory, null, 2) + "\n",
);
console.log(
  `Imported ${inventory.entries.length} entries, ${inventory.assets.length} assets, ${Object.keys(aliases).length} legacy aliases.`,
);
