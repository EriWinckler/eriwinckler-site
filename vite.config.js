import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { renderHead } from "./src/head.js";

// The built pages get their <head> tags from scripts/prerender.js; in dev, fill the same
// placeholder (English) so the tab has a title.
const devHead = () => ({
  name: "dev-head",
  apply: "serve",
  transformIndexHtml: (html) => html.replace("<!--app-head-->", renderHead("en")),
});

// https://vite.dev/config/
export default defineConfig(({ mode, isSsrBuild }) => ({
  plugins: [react(), devHead()],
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
