import { resolve } from "node:path";
import { describe, expect, test } from "vitest";
import { loadPosts } from "./load.js";
import { formatDate, pageFromPath, pageFromStamp, pageStamp, pagesFor, pathOf } from "./pages.js";

const FIXTURES = loadPosts({ dir: resolve(import.meta.dirname, "../__fixtures__/posts") });

describe("pagesFor", () => {
  const paths = pagesFor(FIXTURES).map((entry) => entry.path);

  test("home, list and every post page in each language", () => {
    expect(paths).toEqual([
      "/",
      "/blog/",
      "/blog/fixture-english-only/",
      "/blog/fixture-four/",
      "/blog/fixture-three/",
      "/blog/fixture-two/",
      "/blog/fixture-one/",
      "/pt/",
      "/pt/blog/",
      "/pt/blog/fixture-four/",
      "/pt/blog/fixture-three/",
      "/pt/blog/fixture-two/",
      "/pt/blog/fixture-one/",
    ]);
  });

  // AC5: an English-only post builds, with no Portuguese page; drafts get no page at all.
  test("no Portuguese page for an English-only post, no page for a draft", () => {
    expect(paths).toContain("/blog/fixture-english-only/");
    expect(paths).not.toContain("/pt/blog/fixture-english-only/");
    expect(paths.some((path) => path.includes("fixture-draft"))).toBe(false);
  });

  test("with no posts: the two homes and the two (empty) lists", () => {
    expect(pagesFor([]).map((entry) => entry.path)).toEqual(["/", "/blog/", "/pt/", "/pt/blog/"]);
  });

  test("each entry's path matches its page", () => {
    for (const { lang, path, page } of pagesFor(FIXTURES)) expect(pathOf(lang, page)).toBe(path);
  });
});

describe("page stamps", () => {
  test.each([
    [{ type: "home" }, "home"],
    [{ type: "blog" }, "blog"],
    [{ type: "post", slug: "a-post" }, "post:a-post"],
  ])("%j round-trips as %j", (page, stamp) => {
    expect(pageStamp(page)).toBe(stamp);
    expect(pageFromStamp(stamp)).toEqual(page);
  });

  test.each([undefined, "", "post:", "other"])("%j is the home page", (stamp) => {
    expect(pageFromStamp(stamp)).toEqual({ type: "home" });
  });
});

describe("pageFromPath (dev server)", () => {
  test.each([
    ["/", "en", { type: "home" }],
    ["/pt/", "pt", { type: "home" }],
    ["/pt", "pt", { type: "home" }],
    ["/blog/", "en", { type: "blog" }],
    ["/blog", "en", { type: "blog" }],
    ["/pt/blog", "pt", { type: "blog" }],
    ["/blog/fixture-three/", "en", { type: "post", slug: "fixture-three" }],
    ["/blog/fixture-three", "en", { type: "post", slug: "fixture-three" }],
    ["/pt/blog/fixture-three/", "pt", { type: "post", slug: "fixture-three" }],
    ["/blog/no-such-post/", "en", { type: "blog" }],
    ["/pt/blog/fixture-english-only/", "pt", { type: "blog" }],
    ["/blog/fixture-three/extra/", "en", { type: "home" }],
    ["/ptx/", "en", { type: "home" }],
  ])("%s", (path, lang, page) => {
    expect(pageFromPath(path, FIXTURES)).toEqual({ lang, page });
  });
});

describe("formatDate", () => {
  // Midnight UTC is the evening before in Brazil (UTC-3): the date must still be the 16th.
  test.each([
    ["en", "December 16, 2026"],
    ["pt", "16 de dezembro de 2026"],
  ])("%s", (lang, expected) => {
    expect(formatDate("2026-12-16", lang)).toBe(expected);
  });
});
