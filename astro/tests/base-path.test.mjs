import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { load } from "cheerio";
import { rewriteHtml } from "../src/lib/base-path.mjs";

test("preview rewriting preserves embeds and is idempotent", () => {
  const html =
    '<a href="/projects/">Work</a><img src="/media/a.jpg" srcset="/media/a.jpg 1x, /media/b.jpg 2x"><iframe src="https://www.youtube.com/embed/id?feature=oembed" allow="autoplay"></iframe><a href="#content">Skip</a><a href="//example.com/file">External</a><meta http-equiv="refresh" content="0;url=/dronescapes/">';
  const rewritten = rewriteHtml(html, "/new/");
  assert.equal(rewriteHtml(rewritten, "/new/"), rewritten);
  assert.ok(rewritten.includes('href="/new/projects/"'));
  assert.ok(
    rewritten.includes('srcset="/new/media/a.jpg 1x, /new/media/b.jpg 2x"'),
  );
  assert.ok(
    rewritten.includes(
      'src="https://www.youtube.com/embed/id?feature=oembed" allow="autoplay"',
    ),
  );
  assert.ok(rewritten.includes('href="#content"'));
  assert.ok(rewritten.includes('href="//example.com/file"'));
  assert.ok(rewritten.includes('content="0;url=/new/dronescapes/"'));
});

test("all generated page links, images and scripts stay under /new/", async () => {
  const files = await readdir("dist", { recursive: true });
  for (const file of files.filter((file) => file.endsWith(".html"))) {
    const html = await readFile("dist/" + file, "utf8");
    if (!/<!doctype html|<html[\s>]/i.test(html)) continue;
    const $ = load(html);
    for (const element of $("[href], [src], [poster], [srcset]").toArray()) {
      for (const attribute of ["href", "src", "poster"]) {
        const value = $(element).attr(attribute);
        if (value?.startsWith("/") && !value.startsWith("//"))
          assert.ok(
            value.startsWith("/new/"),
            file + " " + attribute + " " + value,
          );
      }
      for (const source of ($(element).attr("srcset") || "").split(",")) {
        const url = source.trim().split(/\s+/)[0];
        if (url.startsWith("/") && !url.startsWith("//"))
          assert.ok(url.startsWith("/new/"), file + " srcset " + url);
      }
    }
  }
  const home = load(await readFile("dist/index.html", "utf8"));
  assert.equal(
    home('meta[name="robots"]').attr("content"),
    "noindex, nofollow",
  );
  assert.ok(
    home('link[rel="stylesheet"]').attr("href").startsWith("/new/assets/"),
  );
});
