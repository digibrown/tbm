import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { load } from "cheerio";
const inventory = JSON.parse(
  await readFile("migration/inventory.json", "utf8"),
);
const htmlFor = (route) =>
  readFile(resolve("dist", route.slice(1), "index.html"), "utf8");
const text = (html) => load(html).text().replace(/\s+/g, "");

test("every imported entry keeps its route, wording, image references and players", async () => {
  for (const entry of inventory.entries) {
    // The original project directory is now a collection-driven layout.
    // Its curated source is retained, while the old presentation was intentionally replaced.
    if (entry.id === "14") {
      const markdown = await readFile(entry.contentPath, "utf8");
      const original = load(entry.baselineHtml);
      for (const image of original("img").toArray())
        assert.ok(markdown.includes(original(image).attr("src")));
      await htmlFor(entry.route);
      continue;
    }
    const html = await htmlFor(entry.route);
    const $ = load(html);
    const body =
      entry.route === "/"
        ? $("#biography .prose")
        : $(".content-section .prose").first();
    const expected = load(entry.baselineHtml);
    // The bio and the first Dronescapes paragraph deliberately use David's pilot edits.
    if (entry.id === "124") expected("p").first().remove();
    if (entry.id !== "10")
      assert.ok(
        text(body.html()).includes(text(expected.html())),
        "Wording changed: " + entry.route,
      );
    assert.deepEqual(
      body
        .find("iframe")
        .map((_, el) =>
          $(el)
            .attr("src")
            ?.replace(/^\/new(?=\/)/, ""),
        )
        .get(),
      entry.embeds,
      "Players changed: " + entry.route,
    );
    const expectedImages = expected("img")
      .map((_, el) => expected(el).attr("src"))
      .get();
    assert.deepEqual(
      body
        .find("img")
        .map((_, el) =>
          $(el)
            .attr("src")
            ?.replace(/^\/new(?=\/)/, ""),
        )
        .get(),
      expectedImages,
      "Images changed: " + entry.route,
    );
    for (const old of expected("iframe").toArray()) {
      const iframe = body
        .find("iframe")
        .toArray()
        .find(
          (el) =>
            $(el)
              .attr("src")
              ?.replace(/^\/new(?=\/)/, "") === expected(old).attr("src"),
        );
      for (const attr of [
        "allow",
        "allowfullscreen",
        "width",
        "height",
        "scrolling",
      ])
        assert.equal(
          $(iframe).attr(attr),
          expected(old).attr(attr),
          entry.route + " " + attr,
        );
    }
  }
});

test("bio draft is preserved exactly as Markdown; Dronescapes keeps the pilot introduction", async () => {
  // This is an import baseline; intentional future content edits can update these two checks.
  const bio = await readFile("src/content/pages/home.md", "utf8");
  const baseline = await readFile("migration/pilot-bio.md", "utf8");
  assert.equal(
    bio
      .split(/---\r?\n/)
      .slice(2)
      .join("---\n")
      .replace(/^\n/, ""),
    baseline,
  );
  const intro = await readFile("migration/pilot-dronescapes-intro.md", "utf8");
  assert.ok(
    (await readFile("src/content/projects/dronescapes.md", "utf8")).includes(
      intro.trim(),
    ),
  );
});
