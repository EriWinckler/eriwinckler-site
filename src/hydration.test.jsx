import { StrictMode, act } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import { loadPostHtml } from "virtual:posts";
import App from "./App";

// jsdom has no canvas or ResizeObserver, which the particles need.
vi.mock("nebula-particles/react", () => ({ NebulaParticles: () => <div data-testid="particles" /> }));

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const app = (lang, page) => (
  <StrictMode>
    <App lang={lang} page={page} />
  </StrictMode>
);

/** Renders the HTML as the build does: no matchMedia, no query string. */
function serverHtml(lang, page) {
  const { matchMedia } = window;
  window.matchMedia = undefined;
  window.history.replaceState({}, "", "/");
  try {
    return renderToString(app(lang, page));
  } finally {
    window.matchMedia = matchMedia;
  }
}

let root;
let container;
const stubMatchMedia = window.matchMedia;

afterEach(() => {
  act(() => root?.unmount());
  container?.remove();
  root = undefined;
  window.matchMedia = stubMatchMedia;
  window.history.replaceState({}, "", "/");
  vi.restoreAllMocks();
});

describe.each(["en", "pt"])("%s page hydrates the prerendered HTML", (lang) => {
  test.each([
    ["", false],
    ["", true],
    ["?cv=backend", false],
    ["?cv=backend", true],
  ])("search %j, reduced motion %s: no recoverable error, no console error", (search, reduced) => {
    const html = serverHtml(lang);
    container = document.createElement("div");
    container.innerHTML = html;
    document.body.appendChild(container);

    window.matchMedia = (query) => ({
      matches: reduced && query.includes("reduce"),
      media: query,
      addEventListener() {},
      removeEventListener() {},
    });
    window.history.replaceState({}, "", `/${search}`);
    const onRecoverableError = vi.fn();
    const consoleError = vi.spyOn(console, "error");

    act(() => {
      root = hydrateRoot(container, app(lang), { onRecoverableError });
    });

    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(consoleError).not.toHaveBeenCalled();
    // After hydration the page shows the requested variant and the real motion preference.
    expect(container.querySelectorAll("[data-testid=particles]")).toHaveLength(reduced ? 0 : 1);
    if (search) {
      const languageLink = container.querySelector("nav a[hreflang]");
      expect(languageLink.getAttribute("href")).toMatch(/\?cv=backend$/);
    }
  });

  test("a stored pause hydrates cleanly and never mounts the animation", () => {
    localStorage.setItem("hero-animation", "paused");
    try {
      const html = serverHtml(lang);
      container = document.createElement("div");
      container.innerHTML = html;
      document.body.appendChild(container);
      const onRecoverableError = vi.fn();
      const consoleError = vi.spyOn(console, "error");
      act(() => {
        root = hydrateRoot(container, app(lang), { onRecoverableError });
      });
      expect(onRecoverableError).not.toHaveBeenCalled();
      expect(consoleError).not.toHaveBeenCalled();
      expect(container.querySelector("[data-testid=particles]")).toBeNull();
      expect(container.querySelector("header button").getAttribute("aria-label")).toMatch(/Play|Reproduzir/);
    } finally {
      localStorage.removeItem("hero-animation");
    }
  });

  test("the static HTML holds the default variant", () => {
    const html = serverHtml(lang);
    expect(html).not.toContain("data-testid=\"particles\"");
    expect(html).not.toContain("?cv=");
  });
});

// Blog pages, from the fixtures: the post body is the same string on both sides, loaded first.
describe.each(["en", "pt"])("%s blog pages hydrate the prerendered HTML", (lang) => {
  test.each([
    ["the list", async () => ({ type: "blog" })],
    ["a post", async () => ({ type: "post", slug: "fixture-three", html: await loadPostHtml("fixture-three", lang) })],
  ])("%s: no recoverable error, no console error", async (_, makePage) => {
    const page = await makePage();
    container = document.createElement("div");
    container.innerHTML = serverHtml(lang, page);
    document.body.appendChild(container);
    window.history.replaceState({}, "", "/?cv=backend");
    const onRecoverableError = vi.fn();
    const consoleError = vi.spyOn(console, "error");

    act(() => {
      root = hydrateRoot(container, app(lang, page), { onRecoverableError });
    });

    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(consoleError).not.toHaveBeenCalled();
    expect(container.querySelectorAll("h1")).toHaveLength(1);
    // Only the home page keeps ?cv= on the language link.
    expect(container.querySelector("nav a[hreflang]").getAttribute("href")).not.toContain("?cv=");
  });
});
