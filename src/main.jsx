import "@fontsource/open-sans/latin-400.css";
import "@fontsource/open-sans/latin-400-italic.css";
import "@fontsource/open-sans/latin-700.css";
import "@fontsource/libre-baskerville/latin-400.css";
import "@fontsource/libre-baskerville/latin-400-italic.css";
import "./styles/global.scss";

import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App";

// The language is the one the server rendered (<html lang>), so hydration always matches. The dev
// server has no prerendered /pt/ page, so there the path decides.
const isPt = import.meta.env.DEV
  ? window.location.pathname.startsWith("/pt")
  : document.documentElement.lang === "pt-BR";
const lang = isPt ? "pt" : "en";
if (import.meta.env.DEV) document.documentElement.lang = isPt ? "pt-BR" : "en";

const root = document.getElementById("root");
const app = (
  <StrictMode>
    <App lang={lang} />
  </StrictMode>
);

// Built pages arrive prerendered; the dev server sends an empty #root.
if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);
