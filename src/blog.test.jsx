import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeAll, describe, expect, test, vi } from "vitest";
import { loadPostHtml } from "virtual:posts";
import App from "./App";
import { getContent } from "./content/index";

// The blog pages, rendered from the fixtures in src/__fixtures__/posts/ (scripts/vite-posts.js in
// test mode): four bilingual posts, one English-only post and one draft.
vi.mock("nebula-particles/react", () => ({ NebulaParticles: () => <div data-testid="particles" /> }));

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let root;
let container;
const html = {};

beforeAll(async () => {
  for (const key of ["fixture-three:en", "fixture-three:pt", "fixture-english-only:en"]) {
    const [slug, lang] = key.split(":");
    html[key] = await loadPostHtml(slug, lang);
  }
});

function render(lang, page) {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => root.render(<App lang={lang} page={page} />));
  return container;
}
const post = (slug, lang) => ({ type: "post", slug, html: html[`${slug}:${lang}`] });

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

const texts = (el, selector) => Array.from(el.querySelectorAll(selector), (node) => node.textContent.trim());
const hrefs = (el, selector) => Array.from(el.querySelectorAll(selector), (node) => node.getAttribute("href"));

describe("home page", () => {
  test.each(["en", "pt"])("%s: the three newest posts, before Contact, and a link to the list", (lang) => {
    const page = render(lang, { type: "home" });
    const section = page.querySelector("main > article > section#blog");
    expect(section.nextElementSibling.id).toBe("get-in-touch");
    expect(section.querySelectorAll("li")).toHaveLength(3);
    expect(hrefs(section, "h3 a")).toEqual([
      "/blog/fixture-english-only/",
      `${lang === "pt" ? "/pt" : ""}/blog/fixture-four/`,
      `${lang === "pt" ? "/pt" : ""}/blog/fixture-three/`,
    ]);
    expect(section.textContent).toContain(getContent(lang).ui.blog.seeAll);
    expect(hrefs(section, "a").at(-1)).toBe(lang === "pt" ? "/pt/blog/" : "/blog/");
    expect(page.textContent).not.toContain("Fixture Post Draft");
  });
});

describe.each(["en", "pt"])("%s blog list", (lang) => {
  const { ui } = getContent(lang);
  const prefix = lang === "pt" ? "/pt" : "";

  test("every published post, newest first, with date and summary; no draft", () => {
    const page = render(lang, { type: "blog" });
    expect(page.querySelectorAll("article")).toHaveLength(1);
    expect(page.querySelector("main > article")).not.toBeNull();
    expect(texts(page, "h1")).toEqual([ui.blog.heading]);
    expect(hrefs(page, "article h2 a")).toEqual([
      "/blog/fixture-english-only/",
      `${prefix}/blog/fixture-four/`,
      `${prefix}/blog/fixture-three/`,
      `${prefix}/blog/fixture-two/`,
      `${prefix}/blog/fixture-one/`,
    ]);
    expect(page.textContent).not.toContain("Fixture Post Draft");
    expect(page.textContent).not.toContain(ui.blog.draft);
    const three = page.querySelectorAll("article li")[2];
    expect(three.querySelector("time").getAttribute("datetime")).toBe("2026-03-10");
    expect(three.textContent).toContain(lang === "pt" ? "10 de março de 2026" : "March 10, 2026");
    expect(three.textContent).toContain(lang === "pt" ? "O resumo do post de teste três." : "The summary of fixture post three.");
  });

  test("an English-only post: English title and page, labeled on the Portuguese list (AC5)", () => {
    const item = render(lang, { type: "blog" }).querySelector("article li");
    expect(item.querySelector("a").getAttribute("href")).toBe("/blog/fixture-english-only/");
    expect(item.textContent).toContain("Fixture Post English Only");
    if (lang === "pt") {
      expect(item.textContent).toContain("em inglês");
      expect(item.querySelector("h2").getAttribute("lang")).toBe("en");
    } else {
      expect(item.textContent).not.toContain(ui.blog.inEnglish);
    }
  });

  test("nav: section links lead back to the home page; the language link goes to the other list", () => {
    const page = render(lang, { type: "blog" });
    const home = lang === "pt" ? "/pt/" : "/";
    expect(hrefs(page, "nav li a")).toEqual([
      `${home}#about`,
      `${home}#experience`,
      `${home}#skills`,
      `${home}#education`,
      `${home}blog/`,
      `${home}#get-in-touch`,
    ]);
    expect(page.querySelector("nav a img").closest("a").getAttribute("href")).toBe(home);
    expect(page.querySelector("nav a[hreflang]").getAttribute("href")).toBe(lang === "pt" ? "/blog/" : "/pt/blog/");
    expect(page.querySelector("footer a").getAttribute("href")).toBe("#main");
  });
});

describe.each(["en", "pt"])("%s post page", (lang) => {
  const { ui } = getContent(lang);
  const other = lang === "pt" ? "" : "/pt";

  test("title, date, reading time, body and the links after it", () => {
    const page = render(lang, post("fixture-three", lang));
    expect(page.querySelectorAll("article")).toHaveLength(1);
    expect(texts(page, "h1")).toEqual([lang === "pt" ? "Post de teste três" : "Fixture Post Three"]);
    expect(page.querySelector("main > article time").getAttribute("datetime")).toBe("2026-03-10");
    expect(page.querySelector("main > article").textContent).toContain(ui.blog.readingTime.replace("{minutes}", "1"));
    expect(page.querySelector("main > article h2").textContent).toBe(lang === "pt" ? "Uma seção" : "A section heading");
    expect(page.querySelector('article a[href="https://example.com/' + (lang === "pt" ? "pagina" : "page") + '"]').rel).toBe(
      "noopener noreferrer"
    );
    const after = Array.from(page.querySelectorAll("article ul:last-child a"));
    expect(after.map((a) => [a.textContent, a.getAttribute("href")])).toEqual([
      [ui.blog.discuss, "https://www.linkedin.com/feed/update/urn:li:activity:1/"],
      [ui.blog.readInOther, `${other}/blog/fixture-three/`],
      [ui.blog.allPosts, lang === "pt" ? "/pt/blog/" : "/blog/"],
    ]);
  });

  test("nav: back to the home sections; the language link goes to the same post", () => {
    const page = render(lang, post("fixture-three", lang));
    expect(hrefs(page, "nav li a")[0]).toBe(lang === "pt" ? "/pt/#about" : "/#about");
    expect(page.querySelector("nav a[hreflang]").getAttribute("href")).toBe(`${other}/blog/fixture-three/`);
  });
});

test("an English-only post: no LinkedIn line, no other-language link, the language link goes to the Portuguese list", () => {
  const page = render("en", post("fixture-english-only", "en"));
  const after = texts(page, "article ul:last-child a");
  expect(after).toEqual(["All posts"]);
  expect(page.querySelector("nav a[hreflang]").getAttribute("href")).toBe("/pt/blog/");
});
