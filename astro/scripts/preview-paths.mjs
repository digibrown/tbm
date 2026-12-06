import { readFile, writeFile, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { rewriteHtml } from "../src/lib/base-path.mjs";

// Public legacy redirect files do not pass through Astro middleware. Process
// those too, after copying; repeated application is deliberately idempotent.
export default function previewPaths(base) {
  return {
    name: "preview-paths",
    hooks: {
      "astro:build:done": async ({ dir }) => {
        const root = fileURLToPath(dir);
        for (const file of await readdir(root, { recursive: true })) {
          if (!file.endsWith(".html")) continue;
          const path = resolve(root, file);
          const html = await readFile(path, "utf8");
          if (!/<!doctype html|<html[\s>]/i.test(html)) continue;
          const rewritten = rewriteHtml(html, base);
          if (rewritten !== html) await writeFile(path, rewritten);
        }
      },
    },
  };
}
