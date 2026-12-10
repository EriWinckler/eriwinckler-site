// Build-time entry (vite build --ssr). scripts/prerender.js imports the bundle built from this file
// to write the static HTML of each language.
import { StrictMode } from "react";
import { prerenderToNodeStream } from "react-dom/static";
import { loadPostHtml } from "virtual:posts";
import App from "./App";
import { HOME } from "./posts/pages";
import me from "./images/me.jpg";

export { renderHead } from "./head.js";

// The photo's built URL (hashed under /assets), for the JSON-LD Person image.
export const PHOTO_URL = me;

/**
 * The body HTML of a page in "en" or "pt", default ?cv variant. `page` is { type: "home" },
 * { type: "blog" } or { type: "post", slug }; a post's body is loaded first, as the client does.
 */
export async function render(lang, page = HOME) {
  const loaded = page.type === "post" ? { type: "post", slug: page.slug, html: await loadPostHtml(page.slug, lang) } : page;
  const { prelude } = await prerenderToNodeStream(
    <StrictMode>
      <App lang={lang} page={loaded} />
    </StrictMode>
  );
  let html = "";
  for await (const chunk of prelude) html += chunk;
  return html;
}
