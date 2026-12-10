import { createHash } from "node:crypto";
import { relative } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import posts from "./scripts/vite-posts.js";
import { renderHead } from "./src/head.js";

// The built pages get their <head> tags from scripts/prerender.js; in dev, fill the same
// placeholder (English) so the tab has a title.
const devHead = () => ({
  name: "dev-head",
  apply: "serve",
  transformIndexHtml: (html) => html.replace("<!--app-head-->", renderHead("en")),
});

// Built CSS-module class names carry no words: names like "banner" or "contact" make reader views
// (Safari Reader, Firefox Reader View) drop that part of the page. Deterministic, so the client and
// server bundles agree. Dev and tests keep Vite's readable names.
const opaqueClassName = (name, filename) =>
  "c" +
  createHash("sha256")
    .update(`${relative(import.meta.dirname, filename.split("?")[0])}:${name}`)
    .digest("hex")
    .slice(0, 7);

// https://vite.dev/config/
export default defineConfig(({ command, mode, isSsrBuild }) => ({
  plugins: [react(), devHead(), posts()],
  css: command === "build" ? { modules: { generateScopedName: opaqueClassName } } : {},
  define: {
    // One footer year for the server and client bundles (no hydration mismatch). Fixed in tests so
    // the page-text snapshots do not break on New Year's Day.
    __BUILD_YEAR__: JSON.stringify(mode === "test" ? "2026" : String(new Date().getFullYear())),
  },
  build: {
    // The server bundle (dist-ssr/) only renders HTML; public/ belongs in dist/ alone.
    copyPublicDir: !isSsrBuild,
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test-setup.js"],
  },
}));
