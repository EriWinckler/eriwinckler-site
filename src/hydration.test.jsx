import { StrictMode, act } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import App from "./App";

// jsdom has no canvas or ResizeObserver, which the particles need.
vi.mock("nebula-particles/react", () => ({ NebulaParticles: () => <div data-testid="particles" /> }));

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const app = (lang) => (
  <StrictMode>
    <App lang={lang} />
  </StrictMode>
);

/** Renders the HTML as the build does: no IntersectionObserver, no matchMedia, no query string. */
function serverHtml(lang) {
  const { IntersectionObserver, matchMedia } = window;
  window.IntersectionObserver = undefined;
  window.matchMedia = undefined;
  window.history.replaceState({}, "", "/");
  try {
    return renderToString(app(lang));
  } finally {
    window.IntersectionObserver = IntersectionObserver;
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
    expect(container.querySelector("#skills ul").dataset.inView).toBe("true");
  });

  test("the static HTML holds the default variant and empty skill bars", () => {
    const html = serverHtml(lang);
    expect(html).toContain('data-in-view="false"');
    expect(html).not.toContain("data-testid=\"particles\"");
    expect(html).not.toContain("?cv=");
  });
});
