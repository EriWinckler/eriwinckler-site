import { resolve } from "node:path";
import { expect, test } from "vitest";
import { renderFeed, renderLlmsTxt, renderPageMarkdown, renderSitemap } from "./llms.js";
import { loadPosts } from "./posts/load.js";

// Reviewed output: any change to the copy or the format shows up here.
test("llms.txt", () => expect(renderLlmsTxt()).toMatchSnapshot());
test("English Markdown copy", () => expect(renderPageMarkdown("en")).toMatchSnapshot());
test("Portuguese Markdown copy", () => expect(renderPageMarkdown("pt")).toMatchSnapshot());
test("sitemap.xml", () => expect(renderSitemap()).toMatchSnapshot());

// From the fixtures (src/__fixtures__/posts/): four bilingual posts, one English-only, one draft.
const FIXTURES = loadPosts({ dir: resolve(import.meta.dirname, "__fixtures__/posts") });

test("sitemap.xml with posts", () => expect(renderSitemap(FIXTURES)).toMatchSnapshot());
test("llms.txt with posts", () => expect(renderLlmsTxt(FIXTURES)).toMatchSnapshot());
test.each(["en", "pt"])("%s RSS feed", (lang) => expect(renderFeed(lang, FIXTURES)).toMatchSnapshot());

test("sitemap: an English-only post has no Portuguese URL or alternate; lastmod is updated, else date", () => {
  const sitemap = renderSitemap(FIXTURES);
  expect(sitemap.split("<url>")).toHaveLength(1 + 2 + 2 + 9);
  expect(sitemap).not.toContain("/pt/blog/fixture-english-only/");
  expect(sitemap).not.toContain("fixture-draft");
  const entry = (loc) => sitemap.split("<url>").find((url) => url.includes(`<loc>${loc}</loc>`));
  expect(entry("https://eriwinckler.netlify.app/blog/fixture-english-only/").match(/<xhtml:link/g)).toHaveLength(2);
  expect(entry("https://eriwinckler.netlify.app/blog/fixture-two/")).toContain("<lastmod>2026-02-20</lastmod>");
  expect(entry("https://eriwinckler.netlify.app/blog/fixture-one/")).toContain("<lastmod>2026-01-10</lastmod>");
  expect(entry("https://eriwinckler.netlify.app/pt/blog/")).toContain("<lastmod>2026-05-10</lastmod>");
});

test("feeds: their language's posts only, absolute links, full body", () => {
  const en = renderFeed("en", FIXTURES);
  const pt = renderFeed("pt", FIXTURES);
  expect(en.match(/<item>/g)).toHaveLength(5);
  expect(pt.match(/<item>/g)).toHaveLength(4);
  expect(pt).not.toContain("fixture-english-only");
  expect(en).not.toContain("fixture-draft");
  expect(en).toContain('<a href="https://eriwinckler.netlify.app/blog/">link to the site</a>');
  expect(en).not.toMatch(/href="\//);
  expect(en).toContain("<pubDate>Sun, 10 May 2026 00:00:00 GMT</pubDate>");
});

test("feed: titles are escaped and CDATA cannot be closed early", () => {
  const post = {
    slug: "x",
    date: "2026-12-16",
    langs: { en: { title: "Tom & Jerry's <tag>", summary: "S", html: "<pre><code>a ]]> b</code></pre>" } },
  };
  const feed = renderFeed("en", [post]);
  expect(feed).toContain("<title>Tom &amp; Jerry&apos;s &lt;tag&gt;</title>");
  expect(feed).toContain("a ]]]]><![CDATA[> b");
});
