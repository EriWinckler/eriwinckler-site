// jsdom has no window.matchMedia. Guarded so test files that run in the node environment (no
// window) can share this setup file.
if (typeof window !== "undefined") {
  // Default to "no reduced motion". Tests can override it.
  window.matchMedia = (query) => ({
    matches: false,
    media: query,
    addEventListener() {},
    removeEventListener() {},
  });
}
