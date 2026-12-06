import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir, access } from "node:fs/promises";
import { resolve } from "node:path";
import { createHash } from "node:crypto";
import { load } from "cheerio";
const inventory = JSON.parse(
  await readFile("migration/inventory.json", "utf8"),
);
const htmlFor = (route) =>
  readFile(resolve("dist", route.slice(1), "index.html"), "utf8");

test("all original media and CV bytes are unchanged", async () => {
  for (const asset of inventory.assets) {
    const bytes = await readFile(resolve("dist", asset.file.slice(1)));
    assert.equal(
      createHash("sha256").update(bytes).digest("hex"),
      asset.sha256,
      asset.file,
    );
  }
});

test("all legacy export aliases lead to a built canonical page", async () => {
  for (const [alias, target] of Object.entries(inventory.aliases)) {
    const html = await readFile(resolve("dist", alias.slice(1)), "utf8");
    assert.ok(html.includes(`url=/new${target}`), alias);
    await htmlFor(target);
  }
});

test("all internal content links and images resolve or are recorded missing in the original export", async () => {
  const missing = new Set(inventory.unresolved.map((u) => new URL(u).pathname));
  const files = await readdir("dist", { recursive: true });
  const pages = files.filter(
    (x) =>
      x.endsWith(".html") &&
      !x.includes("?") &&
      !/(^|\/)(feed|embed|wp-json)(\/|$)/.test(x),
  );
  for (const page of pages) {
    const $ = load(await readFile(resolve("dist", page), "utf8"));
    for (const el of $(
      "main a[href], main img[src], header img[src]",
    ).toArray()) {
      const raw = $(el).attr("href") || $(el).attr("src");
      if (!raw?.startsWith("/") || raw.startsWith("//")) continue;
      const url = new URL(raw, "http://local");
      const path = decodeURIComponent(url.pathname).replace(/^\/new(?=\/)/, "");
      if (missing.has(path)) continue;
      const dest = path.endsWith("/") ? path + "index.html" : path;
      await assert.doesNotReject(
        access(resolve("dist", dest.slice(1))),
        page + " -> " + raw,
      );
    }
  }
});

test("every original named page has a readable main heading", async () => {
  for (const entry of inventory.entries) {
    const $ = load(await htmlFor(entry.route));
    assert.equal($("main h1").length, 1, entry.route);
    assert.ok($("main h1").text().trim(), entry.route);
    assert.equal($("main").length, 1, entry.route);
  }
});

test("shared layout has no WordPress theme scripts or production domain deployment file", async () => {
  const html = await htmlFor("/");
  assert.doesNotMatch(html, /jquery|wp-emoji|twentyseventeen/);
  await assert.rejects(access("dist/CNAME"));
});
