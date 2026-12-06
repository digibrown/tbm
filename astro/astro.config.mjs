import { defineConfig } from "astro/config";
import { readFileSync } from "node:fs";
import previewPaths from "./scripts/preview-paths.mjs";
import { withBase } from "./src/lib/base-path.mjs";
const base = "/new/";
const aliases = JSON.parse(
  readFileSync(
    new URL("./src/data/legacy-routes.json", import.meta.url),
    "utf8",
  ),
);

// Vite otherwise interprets encoded '?' export filenames as query strings.
function legacyUrls(server) {
  server.middlewares.use((req, res, next) => {
    let path;
    try {
      path = decodeURIComponent(new URL(req.url, "http://local").pathname);
    } catch {
      return next();
    }
    if (path.startsWith(base)) path = "/" + path.slice(base.length);
    const target =
      aliases[path] || aliases[path.endsWith("/") ? path + "index.html" : path];
    if (!target) return next();
    res.statusCode = 302;
    res.setHeader("Location", withBase(target, base));
    res.end();
  });
}

// This static preview is published beneath the existing Pages site at /new/.
export default defineConfig({
  output: "static",
  base,
  build: { assets: "assets" },
  integrations: [previewPaths(base)],
  trailingSlash: "always",
  server: { host: "0.0.0.0", port: 4321 },
  redirects: { "/author/tbm/": withBase("/blog/", base) },
  vite: {
    plugins: [
      {
        name: "legacy-export-urls",
        configureServer: legacyUrls,
        configurePreviewServer: legacyUrls,
      },
    ],
  },
});
