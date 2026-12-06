import { defineConfig } from "astro/config";
import { readFileSync } from "node:fs";
import previewPaths from "./scripts/preview-paths.mjs";
import { withBase } from "./src/lib/base-path.mjs";
const base = "/";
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
    // Keep links to the retired preview useful during local development too.
    if (path === "/new" || path.startsWith("/new/")) {
      const oldPath = path === "/new" ? "/" : path.slice(4);
      const destination = aliases[oldPath] || oldPath;
      res.statusCode = 302;
      res.setHeader("Location", destination);
      return res.end();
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

// Production site. GitHub Pages still serves main:/docs on the same domain.
export default defineConfig({
  output: "static",
  site: "https://trevorbrownmusic.com",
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
