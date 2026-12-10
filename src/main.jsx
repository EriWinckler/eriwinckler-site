import "@fontsource/open-sans/latin-400.css";
import "@fontsource/open-sans/latin-400-italic.css";
import "@fontsource/open-sans/latin-700.css";
import "@fontsource/libre-baskerville/latin-400.css";
import "@fontsource/libre-baskerville/latin-400-italic.css";
import "./styles/global.scss";

import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { POSTS, loadPostHtml } from "virtual:posts";
import App from "./App";
import { pageFromPath, pageFromStamp } from "./posts/pages";

const root = document.getElementById("root");

// The language and page are the ones the server rendered (<html lang>, #root's data-page), so
// hydration always matches. The dev server has no prerendered pages, so there the path decides.
const fromPath = import.meta.env.DEV ? pageFromPath(window.location.pathname, POSTS) : null;
const lang = fromPath ? fromPath.lang : document.documentElement.lang === "pt-BR" ? "pt" : "en";
if (import.meta.env.DEV) document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";

async function start() {
  let page = fromPath ? fromPath.page : pageFromStamp(root.dataset.page);
  // A post's body is its own chunk; load it first so the first render matches the static HTML.
  if (page.type === "post") page = { ...page, html: await loadPostHtml(page.slug, lang) };
  const app = (
    <StrictMode>
      <App lang={lang} page={page} />
    </StrictMode>
  );
  // Built pages arrive prerendered; the dev server sends an empty #root.
  if (root.firstElementChild) hydrateRoot(root, app);
  else createRoot(root).render(app);
}

start();
