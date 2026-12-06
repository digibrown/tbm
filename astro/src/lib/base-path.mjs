/** Prefix only local absolute URLs, preserving external embeds and fragment links.
 * @param {string} url
 * @param {string} base
 */
export function withBase(url, base) {
  if (!url.startsWith("/") || url.startsWith("//") || base === "/") return url;
  if (url === base.slice(0, -1) || url.startsWith(base)) return url;
  return base + url.slice(1);
}

/** Rewrite the complete rendered page so Markdown HTML and shared components
 * obey the same deployment base. External iframe URLs are never altered.
 * @param {string} html
 * @param {string} base
 */
export function rewriteHtml(html, base) {
  if (base === "/") return html;
  return html
    .replace(
      /\b(href|src|poster|action)=(['"])(\/[^'"<>]*)\2/gi,
      (_, attribute, quote, url) =>
        `${attribute}=${quote}${withBase(url, base)}${quote}`,
    )
    .replace(/\bsrcset=(['"])([^'"]*)\1/gi, (_, quote, value) => {
      const sources = value
        .split(",")
        .map((source) => {
          const [url, ...size] = source.trim().split(/\s+/);
          return [withBase(url, base), ...size].join(" ");
        })
        .join(", ");
      return `srcset=${quote}${sources}${quote}`;
    })
    .replace(
      /(\bcontent=(['"])\d+;\s*url=)(\/[^'"<>]*)(\2)/gi,
      (_, before, _quote, url, after) => before + withBase(url, base) + after,
    );
}
