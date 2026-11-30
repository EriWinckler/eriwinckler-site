import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  define: {
    // One footer year for the server and client bundles (no hydration mismatch). Fixed in tests so
    // the page-text snapshots do not break on New Year's Day.
    __BUILD_YEAR__: JSON.stringify(mode === "test" ? "2026" : String(new Date().getFullYear())),
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test-setup.js"],
  },
}));
