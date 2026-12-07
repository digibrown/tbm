// Prepare a read-only archive from an immutable exported snapshot.
// Usage: node scripts/archive-wordpress.mjs SOURCE CHECKOUT/docs/archive MANIFEST
import { readFile, writeFile, readdir, mkdir, access } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { createHash } from "node:crypto";
import { load } from "cheerio";
import { stripKnownArchiveInjection } from "./archive-script-safety.mjs";
const [sourceArg, targetArg, manifestArg] = process.argv.slice(2);
if (!sourceArg || !targetArg || !manifestArg)
  throw Error("Supply source, archive destination and manifest paths.");
const source = resolve(sourceArg),
  target = resolve(targetArg);
if (!target.endsWith("/docs/archive"))
  throw Error("Destination must be CHECKOUT/docs/archive");
try {
  await access(target);
  throw Error(
    "Archive destination already exists; inspect it before repeating.",
  );
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
const entries = (
  await readdir(source, { recursive: true, withFileTypes: true })
).filter((entry) => entry.isFile());
const files = entries.map((entry) =>
  resolve(entry.parentPath, entry.name).slice(source.length + 1),
);
const known = new Set(files);
const hosts = new Set([
  "trevorbrownmusic.com",
  "www.trevorbrownmusic.com",
  "35.168.253.218",
]);
const missing = new Set();
let repaired = 0;
const encodePath = (path) => path.split("/").map(encodeURIComponent).join("/");
function archiveUrl(raw, page) {
  if (!raw || /^(#|mailto:|tel:|data:|javascript:)/i.test(raw)) return raw;
  let url;
  try {
    url = new URL(raw, "https://trevorbrownmusic.com/" + page);
  } catch {
    return raw;
  }
  if (!hosts.has(url.hostname)) return raw;
  let path;
  try {
    path = decodeURIComponent(url.pathname).replace(/^\//, "");
  } catch {
    return raw;
  }
  const candidates = [
    path + (path.endsWith("/") || !path ? "index.html" : ""),
    path + url.search,
  ];
  if (url.searchParams.has("p"))
    candidates.push(
      "index.html?p=" +
        url.searchParams.get("p").replace(/\.html$/, "") +
        ".html",
    );
  if (url.search)
    candidates.push(
      path +
        url.search +
        (path.endsWith(".css") ? ".css" : path.endsWith(".js") ? ".js" : ""),
    );
  const match = candidates.find((candidate) => known.has(candidate));
  repaired++;
  if (match) return "/archive/" + encodePath(match) + url.hash;
  missing.add("/" + path + url.search);
  return "/archive/" + encodePath(path) + url.search + url.hash;
}
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
const manifest = {
  sourceCommit: "becc1d00824f9c9b5eb2883a4dd573716f0bec96",
  files: [],
  missing: [],
  rewrittenReferences: 0,
};
for (const file of files) {
  if (file === "CNAME") continue; // Keep domain configuration solely at the live docs root.
  const original = await readFile(resolve(source, file));
  let output = stripKnownArchiveInjection(original, file);
  const html = output.toString("utf8");
  const isPage = /^\s*<!doctype html|^\s*<html[\s>]/i.test(html);
  let expectedText, expectedPlayers;
  if (isPage) {
    const $ = load(html);
    expectedText = $("body").text().replace(/\s+/g, "");
    expectedPlayers = $("iframe")
      .toArray()
      .map((el) => $(el).attr("src"))
      .filter((src) => {
        try {
          return !hosts.has(
            new URL(src, "https://trevorbrownmusic.com/").hostname,
          );
        } catch {
          return true;
        }
      });
    $("[href],[src],[poster],[action],[srcset],[style]").each((_, el) => {
      const node = $(el);
      for (const attr of ["href", "src", "poster", "action"])
        if (node.attr(attr)) node.attr(attr, archiveUrl(node.attr(attr), file));
      if (node.attr("srcset"))
        node.attr(
          "srcset",
          node
            .attr("srcset")
            .split(",")
            .map((part) => {
              const [url, ...size] = part.trim().split(/\s+/);
              return [archiveUrl(url, file), ...size].join(" ");
            })
            .join(", "),
        );
      if (node.attr("style"))
        node.attr(
          "style",
          node
            .attr("style")
            .replace(
              /url\((['"]?)(.*?)\1\)/g,
              (_, quote, url) =>
                "url(" + quote + archiveUrl(url, file) + quote + ")",
            ),
        );
    });
    $('meta[name="robots"]').remove();
    $("head").append('<meta name="robots" content="noindex, follow">');
    $("body").prepend(
      '<aside data-archive-banner style="position:relative;z-index:9999;background:#17241d;color:#fff;padding:12px 20px;text-align:center;font:14px/1.5 Arial,sans-serif">Archived WordPress site · <a href="/" style="color:#d5ed86;text-decoration:underline">Visit the current Trevor Brown Music site</a></aside>',
    );
    $("form").each((_, el) => {
      const form = $(el);
      form
        .removeAttr("action")
        .attr("onsubmit", "return false;")
        .attr("data-archive-readonly", "true");
      form
        .find('button,input[type="submit"],input[type="button"]')
        .attr("disabled", "disabled");
      form.prepend(
        "<p data-archive-form-note>Forms are inactive in this read-only archive.</p>",
      );
    });
    output = Buffer.from($.html());
    const check = load(output.toString());
    check("[data-archive-banner],[data-archive-form-note]").remove();
    if (check("body").text().replace(/\s+/g, "") !== expectedText)
      throw Error("Archive wording changed: " + file);
    const players = check("iframe")
      .toArray()
      .map((el) => check(el).attr("src"))
      .filter((src) => {
        try {
          return (
            !hosts.has(
              new URL(src, "https://trevorbrownmusic.com/").hostname,
            ) && !src.startsWith("/archive/")
          );
        } catch {
          return true;
        }
      });
    if (JSON.stringify(players) !== JSON.stringify(expectedPlayers))
      throw Error("External players changed: " + file);
  }
  const dest = resolve(target, file);
  await mkdir(dirname(dest), { recursive: true });
  await writeFile(dest, output);
  manifest.files.push({
    file,
    isPage,
    originalSha256: sha(original),
    archiveSha256: sha(output),
  });
}
manifest.missing = [...missing];
manifest.rewrittenReferences = repaired;
await writeFile(resolve(manifestArg), JSON.stringify(manifest, null, 2) + "\n");
console.log(
  `Archived ${manifest.files.length} files, including ${manifest.files.filter((file) => file.isPage).length} HTML pages; rewrote ${repaired} local references.`,
);
