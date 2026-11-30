// jsdom has no window.matchMedia or IntersectionObserver. Guarded so test files that run in the
// node environment (no window) can share this setup file.
if (typeof window !== "undefined") {
  // Default to "no reduced motion". Tests can override it.
  window.matchMedia = (query) => ({
    matches: false,
    media: query,
    addEventListener() {},
    removeEventListener() {},
  });

  // Everything is in view straight away, so the skill bars fill on mount.
  window.IntersectionObserver = class IntersectionObserver {
    constructor(callback) {
      this.callback = callback;
    }
    observe(target) {
      this.callback([{ isIntersecting: true, target }], this);
    }
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  };
}
