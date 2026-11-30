// Build-time entry (vite build --ssr). scripts/prerender.js imports the bundle built from this file
// to write the static HTML of each language.
import { StrictMode } from "react";
import { prerenderToNodeStream } from "react-dom/static";
import App from "./App";
import me from "./images/me.jpg";

export { renderHead } from "./head.js";

// The photo's built URL (hashed under /assets), for the JSON-LD Person image.
export const PHOTO_URL = me;

/** The body HTML of the page in "en" or "pt", default ?cv variant. */
export async function render(lang) {
  const { prelude } = await prerenderToNodeStream(
    <StrictMode>
      <App lang={lang} />
    </StrictMode>
  );
  let html = "";
  for await (const chunk of prelude) html += chunk;
  return html;
}
