import { resolve } from "node:path";
import { describe, expect, test } from "vitest";
import { getContent } from "./content/index.js";
import { renderHead } from "./head.js";
import { loadPosts } from "./posts/load.js";

const jsonLd = (head) =>
  JSON.parse(head.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
const types = (data) => data["@graph"].map((node) => node["@type"]);

describe("renderHead", () => {
  test("Portuguese page: its own canonical, locale and preview card", () => {
    const head = renderHead("pt");
    expect(head).toContain('<link rel="canonical" href="https://eriwinckler.netlify.app/pt/" />');
    expect(head).toContain('<meta property="og:locale" content="pt_BR" />');
    expect(head).toContain('<meta property="og:locale:alternate" content="en_US" />');
    expect(head).toContain('<meta property="og:image" content="https://eriwinckler.netlify.app/og-image-pt.png" />');
    expect(head).toContain('<link rel="alternate" type="text/markdown" href="/pt/index.html.md" />');
    expect(head).toContain(`<title>${getContent("pt").meta.title}</title>`);
  });

  test.each(["en", "pt"])("%s lists all three hreflang alternates", (lang) => {
    const head = renderHead(lang);
    expect(head.match(/hreflang=/g)).toHaveLength(3);
    expect(head).toContain('hreflang="en" href="https://eriwinckler.netlify.app/"');
    expect(head).toContain('hreflang="pt-BR" href="https://eriwinckler.netlify.app/pt/"');
    expect(head).toContain('hreflang="x-default" href="https://eriwinckler.netlify.app/"');
  });

  test("escapes attribute values", () => {
    expect(renderHead("en")).toContain(
      '<meta property="og:image:alt" content="Eridan Winckler, Backend &amp; Platform Engineer" />'
    );
  });

  test("JSON-LD: ProfilePage + Person (+ WebSite on English only), Person without inLanguage", () => {
    const en = jsonLd(renderHead("en", { image: "https://eriwinckler.netlify.app/assets/me.jpg" }));
    const pt = jsonLd(renderHead("pt"));
    expect(types(en)).toEqual(["ProfilePage", "Person", "WebSite"]);
    expect(types(pt)).toEqual(["ProfilePage", "Person"]);
    expect(en["@graph"][0].inLanguage).toBe("en");
    expect(pt["@graph"][0].inLanguage).toBe("pt-BR");
    for (const data of [en, pt]) {
      const person = data["@graph"][1];
      expect(person).not.toHaveProperty("inLanguage");
      expect(person["@id"]).toBe("https://eriwinckler.netlify.app/#person");
      expect(data["@graph"][0].mainEntity["@id"]).toBe(person["@id"]);
    }
    expect(en["@graph"][1].image).toBe("https://eriwinckler.netlify.app/assets/me.jpg");
    expect(pt["@graph"][1]).not.toHaveProperty("image");
    expect(pt["@graph"][1].jobTitle).toBe("Engenheiro de Software");
  });

  test("JSON-LD cannot close its <script> early", () => {
    expect(renderHead("en").match(/<\/script>/g)).toHaveLength(1);
  });
});

describe("renderHead on blog pages (fixtures)", () => {
  const posts = loadPosts({ dir: resolve(import.meta.dirname, "__fixtures__/posts") });
  const postPage = (slug) => ({ type: "post", slug, post: posts.find((p) => p.slug === slug) });
  const SITE = "https://eriwinckler.netlify.app";

  test.each(["en", "pt"])("%s list: its title, canonical, 3 hreflang, website, Blog JSON-LD, RSS, no Markdown link", (lang) => {
    const { meta } = getContent(lang);
    const head = renderHead(lang, { page: { type: "blog" } });
    const url = `${SITE}${lang === "pt" ? "/pt" : ""}/blog/`;
    expect(head).toContain(`<title>${meta.blogTitle}</title>`);
    expect(head).toContain(`<meta name="description" content="${meta.blogDescription}" />`);
    expect(head).toContain(`<link rel="canonical" href="${url}" />`);
    expect(head.match(/hreflang=/g)).toHaveLength(3);
    expect(head).toContain(`hreflang="x-default" href="${SITE}/blog/"`);
    expect(head).toContain('<meta property="og:type" content="website" />');
    expect(head).not.toContain("text/markdown");
    expect(head).toContain(`type="application/rss+xml"`);
    expect(head).toContain(`href="${SITE}${lang === "pt" ? "/pt" : ""}/feed.xml"`);
    expect(jsonLd(head)).toMatchObject({ "@type": "Blog", url, inLanguage: lang === "pt" ? "pt-BR" : "en" });
  });

  test("post with a translation: article tags, both alternates, BlogPosting by the Person", () => {
    const head = renderHead("pt", { page: postPage("fixture-two") });
    const url = `${SITE}/pt/blog/fixture-two/`;
    expect(head).toContain("<title>Post de teste dois - Eridan Winckler</title>");
    expect(head).toContain('<meta property="og:title" content="Post de teste dois" />');
    expect(head).toContain('<meta name="description" content="O resumo do post de teste dois." />');
    expect(head).toContain(`<link rel="canonical" href="${url}" />`);
    expect(head).toContain('<meta property="og:type" content="article" />');
    expect(head).toContain('<meta property="article:published_time" content="2026-02-10" />');
    expect(head).toContain('<meta property="article:modified_time" content="2026-02-20" />');
    expect(head).toContain('<meta property="og:locale:alternate" content="en_US" />');
    expect(head).toContain(`<meta property="og:image" content="${SITE}/og-image-pt.png" />`);
    expect(head.match(/hreflang=/g)).toHaveLength(3);
    expect(head).toContain(`hreflang="en" href="${SITE}/blog/fixture-two/"`);
    expect(head).toContain(`hreflang="x-default" href="${SITE}/blog/fixture-two/"`);
    expect(head).not.toContain("text/markdown");
    expect(jsonLd(head)).toMatchObject({
      "@type": "BlogPosting",
      headline: "Post de teste dois",
      datePublished: "2026-02-10",
      dateModified: "2026-02-20",
      inLanguage: "pt-BR",
      author: { "@type": "Person", "@id": `${SITE}/#person`, name: "Eridan Winckler", url: `${SITE}/pt/` },
    });
  });

  test("English-only post: no Portuguese alternate or locale", () => {
    const head = renderHead("en", { page: postPage("fixture-english-only") });
    expect(head.match(/hreflang=/g)).toHaveLength(2);
    expect(head).not.toContain("/pt/");
    expect(head).not.toContain("og:locale:alternate");
    expect(head).not.toContain("article:modified_time");
    expect(jsonLd(head).dateModified).toBe("2026-05-10");
  });
});
