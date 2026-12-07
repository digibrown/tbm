import { readFile, readdir, access } from "node:fs/promises";
import { resolve } from "node:path";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { load } from "cheerio";
import { stripKnownArchiveInjection } from "./archive-script-safety.mjs";
const docs = resolve(process.argv[2] || "");
const retiredArchive = process.argv.includes("--retired-archive");
assert.ok(docs.endsWith("/docs"), "Supply the staged CHECKOUT/docs directory");
const archive = JSON.parse(
  await readFile("migration/wordpress-archive-manifest.json", "utf8"),
);
const redirects = JSON.parse(
  await readFile("migration/preview-redirects.json", "utf8"),
);
const inventory = JSON.parse(
  await readFile("migration/inventory.json", "utf8"),
);
const missing = new Set([
  ...archive.missing,
  ...inventory.unresolved.map((url) => new URL(url).pathname),
]);
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");
const requests = new Set(["/", "/new/"]);
if (!retiredArchive) requests.add("/archive/");
for (const file of await readdir("dist", {
  recursive: true,
  withFileTypes: true,
})) {
  if (!file.isFile()) continue;
  const path = resolve(file.parentPath, file.name).slice(
    resolve("dist").length + 1,
  );
  assert.equal(
    hash(await readFile(resolve(docs, path))),
    hash(await readFile(resolve("dist", path))),
    path,
  );
}
assert.equal(
  (await readFile(resolve(docs, "CNAME"), "utf8")).trim(),
  "trevorbrownmusic.com",
);
if (retiredArchive) {
  await assert.rejects(access(resolve(docs, "archive")), { code: "ENOENT" });
  const robots = await readFile(resolve(docs, "robots.txt"), "utf8");
  assert.doesNotMatch(robots, /^\s*Disallow:\s*\/archive(?:\/|\s|$)/im);
}
for (const file of retiredArchive ? [] : archive.files) {
  const path = resolve(docs, "archive", file.file);
  const bytes = await readFile(path);
  assert.equal(hash(bytes), file.archiveSha256, file.file);
  assert.equal(stripKnownArchiveInjection(bytes, file.file), bytes, "Unsafe archive script: " + file.file);
  requests.add(
    "/archive/" + file.file.split("/").map(encodeURIComponent).join("/"),
  );
  if (file.isPage) {
    const $ = load(bytes.toString());
    assert.equal($("[data-archive-banner]").length, 1, file.file);
    assert.equal(
      $('meta[name="robots"]').attr("content"),
      "noindex, follow",
      file.file,
    );
    for (const form of $("form").toArray())
      assert.equal($(form).attr("data-archive-readonly"), "true");
  }
}
for (const redirect of redirects) {
  const html = await readFile(resolve(docs, redirect.from.slice(1)), "utf8");
  assert.ok(html.includes("url=" + redirect.to), redirect.from);
  const target = redirect.to.endsWith("/")
    ? redirect.to + "index.html"
    : redirect.to;
  await access(resolve(docs, target.slice(1)));
  requests.add(redirect.from.split("/").map(encodeURIComponent).join("/"));
}
for (const [root, prefix] of [
  [docs, ""],
  ...(retiredArchive ? [] : [[resolve(docs, "archive"), "/archive"]]),
]) {
  const entries = await readdir(root, { recursive: true, withFileTypes: true });
  for (const entry of entries.filter(
    (entry) => entry.isFile() && entry.name.endsWith(".html"),
  )) {
    const file = resolve(entry.parentPath, entry.name);
    const relative = file.slice(root.length + 1);
    if (!prefix && /^(archive|new)\//.test(relative)) continue;
    const html = await readFile(file, "utf8");
    if (!/^\s*<!doctype html|^\s*<html[\s>]/i.test(html)) continue;
    const $ = load(html);
    const urls = [];
    $("[href],[src],[poster],[srcset]").each((_, el) => {
      for (const attribute of ["href", "src", "poster"])
        if ($(el).attr(attribute)) urls.push($(el).attr(attribute));
      if ($(el).attr("srcset"))
        urls.push(
          ...$(el)
            .attr("srcset")
            .split(",")
            .map((source) => source.trim().split(/\s+/)[0]),
        );
    });
    for (const raw of urls) {
      if (!raw.startsWith("/") || raw.startsWith("//")) continue;
      const url = new URL(raw, "https://trevorbrownmusic.com/");
      const path = decodeURIComponent(url.pathname);
      if (prefix && path !== "/")
        assert.ok(
          path.startsWith("/archive/"),
          "Archive escapes to main: " + raw,
        );
      if (!prefix)
        assert.ok(
          !path.startsWith("/new/"),
          "Production still points to preview: " + raw,
        );
      if (retiredArchive) assert.ok(!/^\/archive(?:\/|$)/.test(path), "Link to retired archive: " + raw);
      const original = path.replace(/^\/archive(?=\/)/, "");
      if (missing.has(original + url.search) || missing.has(original)) continue;
      const destination = path.endsWith("/") ? path + "index.html" : path;
      await assert.doesNotReject(
        access(resolve(docs, destination.slice(1))),
        relative + " -> " + raw,
      );
      requests.add(raw.split("#")[0]);
    }
  }
}
await readFile(resolve(docs, "index.html"), "utf8").then((html) => {
  const $ = load(html);
  assert.equal($('meta[name="robots"]').attr("content"), "index, follow");
  assert.equal(
    $('link[rel="canonical"]').attr("href"),
    "https://trevorbrownmusic.com/",
  );
});
await import("node:fs/promises").then((fs) =>
  fs.writeFile(
    "review/cutover-urls.json",
    JSON.stringify([...requests], null, 2) + "\n",
  ),
);
console.log(
  `Cutover verified: ${retiredArchive ? "archive offline" : archive.files.length + " archive files"}, ${redirects.length} preview redirects, unchanged deployment domain, all production files and ${requests.size} resolvable URLs.`,
);
