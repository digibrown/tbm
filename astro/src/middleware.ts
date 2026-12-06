import { defineMiddleware } from "astro:middleware";
import { rewriteHtml, withBase } from "./lib/base-path.mjs";

// Runs during static rendering and local development. Content stays portable;
// previews and published pages receive the same prefix, including Markdown HTML.
export const onRequest = defineMiddleware(async (_context, next) => {
  const response = await next();
  const headers = new Headers(response.headers);
  const base = import.meta.env.BASE_URL;
  const location = headers.get("location");
  if (location) headers.set("location", withBase(location, base));
  if (!headers.get("content-type")?.includes("text/html")) return response;
  const html = rewriteHtml(await response.text(), base);
  headers.delete("content-length");
  return new Response(html, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
});
