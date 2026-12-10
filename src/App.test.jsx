import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, test, vi } from "vitest";
import App from "./App";
import { LINKS, getContent } from "./content/index";

// jsdom has no canvas, which the particles need.
// The mock can be told to fail while mounting, like a browser that refuses a canvas context.
vi.mock("nebula-particles/react", async () => {
  const { useEffect } = await import("react");
  return {
    NebulaParticles: () => {
      useEffect(() => {
        if (globalThis.__particlesFail) throw new Error("canvas blocked");
      }, []);
      return <div data-testid="particles" />;
    },
  };
});

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let root;
let container;

function render(path = "/", lang = "en") {
  window.history.replaceState({}, "", path);
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => root.render(<App lang={lang} />));
  return container;
}

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  window.history.replaceState({}, "", "/");
});

const texts = (el, selector) =>
  Array.from(el.querySelectorAll(selector), (node) => node.textContent.trim());

describe.each(["en", "pt"])("%s page", (lang) => {
  const { content: CONTENT, ui, variants: VARIANTS, resumeUrls } = getContent(lang);
  const show = (path = "/") => render(path, lang);
  const defaultResume = lang === "en" ? resumeUrls.default : (resumeUrls.default ?? getContent("en").resumeUrls.default);

  test("shows the resume copy in recruiter order", () => {
    const page = show();
    const text = page.textContent;

    [
      CONTENT.name,
      VARIANTS.default.headline,
      CONTENT.location,
      VARIANTS.default.intro,
      ...VARIANTS.default.highlights,
      CONTENT.contactLocation,
      CONTENT.experience.employer,
      CONTENT.experience.employerLocation,
      CONTENT.contactText,
      ...CONTENT.experience.roles.flatMap((role) => [role.title, role.dates, ...role.bullets]),
      ...CONTENT.skillGroups.flatMap((group) => [group.label, group.items]),
      ...CONTENT.education.flatMap((entry) => [entry.school, entry.course, entry.years]),
    ].forEach((expected) => expect(text).toContain(expected));

    // One article holds the whole CV (hero first) so reader views show all of it.
    expect(page.querySelectorAll("article")).toHaveLength(1);
    expect(page.querySelector("main > article > header#home")).not.toBeNull();
    expect(Array.from(page.querySelectorAll("main > article > section"), (s) => s.id)).toEqual([
      "about",
      "experience",
      "skills",
      "education",
      "blog",
      "get-in-touch",
    ]);
    // Blog is listed because the fixtures (src/__fixtures__/posts/) have published posts.
    expect(texts(page, "nav li a")).toEqual(Object.values(ui.nav.links));
    expect(texts(page, "nav li a")).toContain("Blog");
    expect(page.querySelectorAll("h1")).toHaveLength(1);
  });

  test("shows the fixed labels, headings and accessible names", () => {
    const page = show();
    const text = page.textContent;
    [
      ui.about.heading,
      ui.about.contactHeading,
      ui.experience.heading,
      ui.skills.heading,
      ui.skills.groupsHeading,
      ui.education.heading,
      ui.education.education,
      ui.education.certifications,
      ui.contact.heading,
      ui.header.resume,
      ui.about.downloadResume,
      ui.contact.email,
      "LinkedIn",
      "GitHub",
      "Anthropic Academy",
      ...CONTENT.certifications.map((cert) => cert.date),
      CONTENT.experience.employer,
      CONTENT.experience.employerLocation,
      `© ${__BUILD_YEAR__} Eridan Winckler`,
    ].forEach((expected) => expect(text).toContain(expected));
    expect(page.querySelector('a[href="#home"] img').alt).toBe(ui.nav.logoAlt);
    expect(page.querySelector("#about img").alt).toBe(ui.about.photoAlt);
    [ui.header.scrollDown, ui.footer.backToTop, ui.nav.menu, "LinkedIn", "GitHub"].forEach((label) =>
      expect(page.querySelector(`[aria-label="${label}"]`)).not.toBeNull()
    );
    expect(page.querySelector("nav").getAttribute("aria-label")).toBe(ui.nav.label);
  });

  test("links to the other language with a plain link that keeps ?cv", () => {
    const expected =
      lang === "en"
        ? { href: "/pt/", hrefLang: "pt-BR", text: "PT", name: "PT, Português" }
        : { href: "/", hrefLang: "en", text: "EN", name: "EN, English" };
    const link = Array.from(show().querySelectorAll("nav a")).find(
      (a) => a.getAttribute("hreflang") === expected.hrefLang
    );
    expect(link.getAttribute("href")).toBe(expected.href);
    expect(link.getAttribute("lang")).toBe(expected.hrefLang);
    expect(link.textContent).toBe(expected.text);
    // The accessible name starts with the visible code, then names the language (WCAG 2.5.3).
    expect(link.getAttribute("aria-label")).toBe(expected.name);
    expect(link.querySelector("svg[aria-hidden=true]")).not.toBeNull();
    // Outside the collapsible menu, so it shows at every width.
    expect(link.closest("#nav-menu")).toBeNull();
    act(() => root.unmount());
    container.remove();

    const withCv = Array.from(show("/?cv=backend").querySelectorAll("nav a")).find(
      (a) => a.getAttribute("hreflang") === expected.hrefLang
    );
    expect(withCv.getAttribute("href")).toBe(`${expected.href}?cv=backend`);
  });

  // Every visible string, so a change to any copy in src/content/ has to be reviewed here.
  test("page text matches the reviewed copy", () => {
    expect(show().textContent).toMatchSnapshot();
  });

  test("never shows removed, invented or private text", () => {
    const text = show().textContent;
    [
      "United States",
      "CareerDevs",
      "Eri Winckler",
      "React, Java and Python",
      "Monkeytype",
      "Pontifical",
      "On-line Classes Completed",
      "Built and maintained",
      "Seeking",
      "C2C",
      "1099",
      "Would you like to work with me",
      "2019",
      "Sênior",
      "SRE",
      "—", // em dash
      "–", // en dash
    ].forEach((removed) => expect(text).not.toContain(removed));
    // No phone numbers of any shape.
    expect(text).not.toMatch(/\+\d{1,3}[\s-]?\d{2,3}[\s-]\d{3,5}-\d{4}/);
    expect(text).not.toMatch(/\b\d{3}-\d{4}\b/);
  });

  test("shows the core skills as a plain list, in order, with no ratings", () => {
    const page = show();
    expect(texts(page, "#skills h3")[0]).toBe(ui.skills.coreHeading);
    expect(texts(page, "#skills ul:first-of-type li")).toEqual([
      "Java",
      "Spring Boot",
      "GitLab CI/CD",
      "Linux",
      "Docker",
      "Ansible",
      "AWS",
      "SQL",
    ]);
    expect(page.querySelectorAll("#skills [role=meter], #skills [aria-valuenow]")).toHaveLength(0);
    expect(page.querySelector("#skills").textContent).not.toMatch(/\d+\s*%/);
  });

  test("links to the resume, profiles and verifiable certificates", () => {
    const page = show();
    const hrefs = Array.from(page.querySelectorAll("a[href]"), (a) => a.getAttribute("href"));
    expect(hrefs.filter((h) => h === defaultResume)).toHaveLength(2);
    expect(hrefs).toContain(LINKS.linkedin);
    expect(hrefs).toContain(LINKS.github);
    expect(hrefs).toContain(`mailto:${LINKS.email}`);
    expect(hrefs.filter((h) => h.startsWith("https://verify.skilljar.com/"))).toHaveLength(4);
    expect(texts(page, "#education h4 a")).toEqual(CONTENT.certifications.map((c) => c.title));
    expect(hrefs.filter((h) => h.includes("instagram"))).toEqual([]);
  });

  test("every icon-only link has an accessible name", () => {
    const page = show();
    Array.from(page.querySelectorAll("a"))
      .filter((a) => a.textContent.trim() === "")
      .forEach((a) =>
        expect(a.getAttribute("aria-label") || a.querySelector("img[alt]")?.alt).toBeTruthy()
      );
  });

  test("element ids are unique and ASCII", () => {
    const ids = Array.from(show().querySelectorAll("[id]"), (el) => el.id);
    expect(new Set(ids).size).toBe(ids.length);
    ids.forEach((id) => expect(id).toMatch(/^[a-z0-9-]+$/));
  });

  test("shows the particles hero when motion is allowed", () => {
    expect(show().querySelector("[data-testid=particles]")).not.toBeNull();
  });

  test("?cv=platform switches the headline and summary", () => {
    const text = show("/?cv=platform").textContent;
    expect(text).toContain(VARIANTS.platform.headline);
    expect(text).toContain(VARIANTS.platform.intro);
    VARIANTS.platform.highlights.forEach((point) => expect(text).toContain(point));
    expect(text).not.toContain(VARIANTS.default.headline);
  });

  test("?cv=platform page text matches the reviewed copy", () => {
    expect(show("/?cv=platform").textContent).toMatchSnapshot();
  });

  test("?cv=backend page text matches the reviewed copy", () => {
    expect(show("/?cv=backend").textContent).toMatchSnapshot();
  });

  test("a failing animation costs only the animation, never the page", () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    globalThis.__particlesFail = true;
    try {
      const page = show();
      expect(page.querySelector("[data-testid=particles]")).toBeNull();
      expect(page.querySelector("h1").textContent).toBe(CONTENT.name);
      expect(page.querySelector("#about").textContent).toContain(VARIANTS.default.intro);
      // Nothing is moving any more, so there is nothing to pause.
      expect(page.querySelector(`button[aria-label="${ui.header.pauseAnimation}"]`)).toBeNull();
    } finally {
      globalThis.__particlesFail = false;
      consoleError.mockRestore();
    }
  });

  test("the animation can be paused and played again, and the choice is remembered", () => {
    localStorage.clear();
    let page = show();
    const button = () => page.querySelector(`button[aria-label="${ui.header.pauseAnimation}"], button[aria-label="${ui.header.playAnimation}"]`);
    expect(button().getAttribute("aria-label")).toBe(ui.header.pauseAnimation);
    act(() => button().click());
    expect(page.querySelector("[data-testid=particles]")).toBeNull();
    expect(button().getAttribute("aria-label")).toBe(ui.header.playAnimation);

    // A new visit keeps it paused.
    act(() => root.unmount());
    container.remove();
    page = show();
    expect(page.querySelector("[data-testid=particles]")).toBeNull();
    act(() => button().click());
    expect(page.querySelector("[data-testid=particles]")).not.toBeNull();
    expect(localStorage.getItem("hero-animation")).toBeNull();
  });

  test("pausing still works when the browser refuses to save the choice", () => {
    localStorage.clear();
    const setItem = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("full", "QuotaExceededError");
    });
    try {
      const page = show();
      act(() => page.querySelector(`button[aria-label="${ui.header.pauseAnimation}"]`).click());
      expect(page.querySelector("[data-testid=particles]")).toBeNull();
      expect(page.querySelector(`button[aria-label="${ui.header.playAnimation}"]`)).not.toBeNull();
      act(() => page.querySelector(`button[aria-label="${ui.header.playAnimation}"]`).click());
      expect(page.querySelector("[data-testid=particles]")).not.toBeNull();
    } finally {
      setItem.mockRestore();
    }
  });

  test("reduced motion removes the particles", () => {
    const original = window.matchMedia;
    window.matchMedia = (query) => ({
      matches: query.includes("reduce"),
      media: query,
      addEventListener() {},
      removeEventListener() {},
    });
    try {
      const page = show();
      expect(page.querySelector("[data-testid=particles]")).toBeNull();
      // The system setting already stops the motion, so there is nothing to pause.
      expect(page.querySelector(`button[aria-label="${ui.header.pauseAnimation}"]`)).toBeNull();
    } finally {
      window.matchMedia = original;
    }
  });
});
