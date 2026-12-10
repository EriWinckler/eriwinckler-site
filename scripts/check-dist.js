// Checks the built site (run after `npm run build`): each language's static HTML carries its own
// head tags and the full page text without JavaScript, the blog pages exist for exactly the
// published posts, and the generated sitemap, llms.txt, feeds and Markdown copies are well formed.
// Nothing private or unpublished leaks. Exits 1 with every failure listed. `npm run check:dist`.

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { CONTENT_UPDATED, LANGS, LINKS, SITE_URL, getContent } from "../src/content/index.js";
import { PERSON_ID, feedUrl } from "../src/head.js";
import { renderFeed, renderLlmsTxt, renderPageMarkdown, renderSitemap } from "../src/llms.js";
import { loadPosts } from "../src/posts/load.js";
import { blogPath, formatDate, pageStamp, pagesFor, postPath } from "../src/posts/pages.js";

const root = fileURLToPath(new URL("..", import.meta.url));
const dist = `${root}dist`;
const failures = [];
const check = (ok, message) => {
  if (!ok) failures.push(message);
};
const read = (path) => readFileSync(`${dist}${path}`, "utf8");
const count = (text, needle) => text.split(needle).length - 1;
const DASHES = /[–—]/;
// The published posts, as the build saw them, and the drafts, which must appear nowhere in dist/.
const posts = loadPosts();
const drafts = loadPosts({ includeDrafts: true }).filter((post) => post.draft);

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const decode = (text) =>
  text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (entity, code) => {
    if (code[0] === "#") {
      const hex = code[1] === "x" || code[1] === "X";
      return String.fromCodePoint(parseInt(code.slice(hex ? 2 : 1), hex ? 16 : 10));
    }
    return ENTITIES[code] ?? entity;
  });

/** The text a client that runs no JavaScript gets from #root. */
function bodyText(html) {
  const body = html.slice(html.indexOf('<div id="root"'), html.lastIndexOf("</body>"));
  return decode(body.replace(/<!--.*?-->/gs, "").replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}
const normalize = (text) => text.replace(/\s+/g, " ").trim();

/** Every string leaf of an object, minus URLs. */
function strings(value) {
  if (typeof value === "string") return /^(https?:|mailto:)/.test(value) ? [] : [value];
  if (value && typeof value === "object") return Object.values(value).flatMap(strings);
  return [];
}

// Reader views show one article. Safari Reader (Apple's ReaderArticleFinder), Firefox Reader View
// (Mozilla Readability) and Chrome's Reading mode (rule-based distiller) were each run against the
// home page on 2026-11-30; these are the structural rules that made all three keep the whole CV:
// - one <article> directly in <main>, holding the hero and every section;
// - inside it, no class or id containing a word their heuristics treat as page chrome
//   (Safari's NegativeRegEx and Firefox's unlikely/negative lists);
// - no <dl>: Chrome keeps only headings, paragraphs, list items, images and tables.
// The blog pages follow the same rules.
const CHROME_WORDS = /advertisement|banner|breadcrumb|combx|comment|com-|contact|disqus|footer|gdpr|header|hidden|link|masthead|media|menu|meta|promo|related|scroll|share|shoutbox|sidebar|skyscraper|social|sponsor|subscribe|tags|widget/i;
function checkReaderView(where, html) {
  check(count(html, "<article") === 1 && /<main id="main"><article>/.test(html), `${where}: the page must be one <article> directly in <main>`);
  const article = html.slice(html.indexOf("<article>"), html.indexOf("</article>"));
  const chromeWords = [...article.matchAll(/ (?:class|id)="([^"]*)"/g)].map((m) => m[1]).filter((v) => CHROME_WORDS.test(v));
  check(chromeWords.length === 0, `${where}: class/id values that reader views skip: ${JSON.stringify(chromeWords.slice(0, 5))}`);
  check(!/<dl[\s>]/.test(article), `${where}: no <dl> in the article (Chrome's Reading mode drops its text)`);
}

const rssLink = (lang) =>
  new RegExp(`<link rel="alternate" type="application/rss\\+xml" title="[^"]+" href="${feedUrl(lang).replace(/\./g, "\\.")}" />`);

const metaContent = (html, attr, name) =>
  html.match(new RegExp(`<meta ${attr}="${name}" content="([^"]*)"`))?.[1];

const GA = `<script>
    window.dataLayer = window.dataLayer || [];
    function gtag() { dataLayer.push(arguments); }
    gtag('js', new Date());

    gtag('config', 'G-1V1ED957D4');

    addEventListener('load', function () {
      var later = window.requestIdleCallback || function (run) { setTimeout(run, 1); };
      later(function () {
        var tag = document.createElement('script');
        tag.async = true;
        tag.src = 'https://www.googletagmanager.com/gtag/js?id=G-1V1ED957D4';
        document.head.appendChild(tag);
      }, { timeout: 3000 });
    });
  </script>`;

const htmlByLang = {};
for (const [lang, settings] of Object.entries(LANGS)) {
  const file = `${settings.path}index.html`;
  const where = `dist${file}`;
  if (!existsSync(`${dist}${file}`)) {
    failures.push(`${where} is missing`);
    continue;
  }
  const html = read(file);
  htmlByLang[lang] = html;
  const { meta, ui, content, variants } = getContent(lang);
  const url = SITE_URL + settings.path;

  // AC1: language, head tags, hreflang, JSON-LD.
  check(html.includes(`<html lang="${settings.htmlLang}">`), `${where}: <html lang="${settings.htmlLang}">`);
  check(decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "") === meta.title, `${where}: <title>`);
  check(decode(metaContent(html, "name", "description") ?? "") === meta.description, `${where}: description`);
  const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
  check(canonical === url, `${where}: canonical is ${canonical}, expected ${url} (never a query)`);
  check(metaContent(html, "property", "og:url") === url, `${where}: og:url`);
  check(decode(metaContent(html, "property", "og:title") ?? "") === meta.title, `${where}: og:title`);
  check(decode(metaContent(html, "property", "og:description") ?? "") === meta.description, `${where}: og:description`);
  check(metaContent(html, "property", "og:image") === SITE_URL + settings.ogImage, `${where}: og:image`);
  check(decode(metaContent(html, "property", "og:image:alt") ?? "") === meta.ogImageAlt, `${where}: og:image:alt`);
  check(metaContent(html, "property", "og:locale") === settings.ogLocale, `${where}: og:locale`);
  check(
    metaContent(html, "property", "og:locale:alternate") === LANGS[settings.other].ogLocale,
    `${where}: og:locale:alternate`
  );
  check(count(html, "hreflang=") === 3, `${where}: expected 3 hreflang links, got ${count(html, "hreflang=")}`);
  for (const [hreflang, href] of [
    ["en", `${SITE_URL}/`],
    ["pt-BR", `${SITE_URL}/pt/`],
    ["x-default", `${SITE_URL}/`],
  ]) {
    check(
      html.includes(`<link rel="alternate" hreflang="${hreflang}" href="${href}" />`),
      `${where}: hreflang ${hreflang}`
    );
  }
  check(!html.includes("<!--app-"), `${where}: a placeholder was not filled`);
  check(html.includes(GA), `${where}: Google tag G-1V1ED957D4 missing or changed`);
  check(!/<script[^>]*src="https:\/\/www\.googletagmanager\.com/.test(html), `${where}: the Google tag must load after the page, not from a <script src> in the HTML`);
  check(!html.includes("<noscript>"), `${where}: <noscript> should be gone (D10)`);

  // AC1 / AC5: the whole default-variant page text is in the HTML.
  const text = bodyText(html);
  const visibleUi = [
    ui.skipLink,
    // The Blog link shows only when a post is published (D18).
    ...Object.entries(ui.nav.links)
      .filter(([key]) => key !== "blog" || posts.length > 0)
      .map(([, label]) => label),
    ui.nav.switchCode,
    ui.header.resume,
    ui.about.heading,
    ui.about.contactHeading,
    ui.about.downloadResume,
    ui.experience.heading,
    ui.skills.heading,
    ui.skills.coreHeading,
    ui.skills.groupsHeading,
    ui.education.heading,
    ui.education.education,
    ui.education.certifications,
    ui.contact.heading,
    ui.contact.email,
  ];
  const missing = [...strings(variants.default), ...strings(content), ...visibleUi].filter(
    (s) => !text.includes(normalize(s))
  );
  check(missing.length === 0, `${where}: text missing without JavaScript: ${JSON.stringify(missing.slice(0, 5))}`);
  for (const id of ["home", "about", "experience", "skills", "education", "get-in-touch"]) {
    check(html.includes(` id="${id}"`), `${where}: section #${id} missing`);
  }
  check(html.includes('<div id="root" data-page="home">'), `${where}: #root data-page="home"`);

  // The latest-posts section: the three newest posts, before Contact; with no posts, no section
  // and no Blog link (D18).
  if (posts.length) {
    check(/ id="blog"[\s\S]* id="get-in-touch"/.test(html), `${where}: section #blog missing or not before Contact`);
    check(html.includes(`href="${blogPath(lang)}"`), `${where}: no link to ${blogPath(lang)}`);
    const section = html.slice(html.indexOf(' id="blog"'), html.indexOf(' id="get-in-touch"'));
    for (const [index, post] of posts.entries()) {
      const shown = post.langs[lang] ? lang : "en";
      const listed = section.includes(`href="${postPath(shown, post.slug)}"`);
      check(listed === index < 3, `${where}: post ${post.slug} ${index < 3 ? "missing from" : "should not be in"} the latest posts`);
    }
  } else {
    check(!html.includes(' id="blog"'), `${where}: section #blog with no published posts`);
    check(!html.includes(`href="${blogPath(lang)}"`), `${where}: Blog link with no published posts`);
  }
  check(rssLink(lang).test(html), `${where}: RSS alternate link`);

  check(!html.includes('<link rel="preload" as="image"'), `${where}: no image preload (fonts first)`);
  for (const font of ["open-sans-latin-400-normal", "open-sans-latin-700-normal", "libre-baskerville-latin-400-normal"]) {
    check(new RegExp(`<link rel="preload" as="font" type="font/woff2" href="/assets/${font}-`).test(html), `${where}: ${font} preload`);
  }

  // Reader views: see checkReaderView.
  checkReaderView(where, html);

  // AC13.
  check(
    html.includes(`<link rel="alternate" type="text/markdown" href="${settings.path}index.html.md" />`),
    `${where}: Markdown alternate link`
  );
  check(html.includes('<meta name="robots" content="max-image-preview:large" />'), `${where}: robots meta`);

  // AC11: JSON-LD.
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => m[1]);
  check(blocks.length === 1, `${where}: expected one JSON-LD block, got ${blocks.length}`);
  for (const block of blocks) {
    let data;
    try {
      data = JSON.parse(block);
    } catch (error) {
      failures.push(`${where}: JSON-LD does not parse (${error.message})`);
      continue;
    }
    const graph = data["@graph"] ?? [];
    const of = (type) => graph.filter((node) => node["@type"] === type);
    const [profile] = of("ProfilePage");
    check(of("ProfilePage").length === 1, `${where}: one ProfilePage`);
    check(profile?.inLanguage === settings.htmlLang, `${where}: ProfilePage inLanguage`);
    check(profile?.dateModified === CONTENT_UPDATED, `${where}: ProfilePage dateModified`);
    check(profile?.mainEntity?.["@id"] === `${SITE_URL}/#person`, `${where}: ProfilePage mainEntity`);
    const [person] = of("Person");
    check(of("Person").length === 1 && !("inLanguage" in person), `${where}: one Person, without inLanguage`);
    check(of("WebSite").length === (lang === "en" ? 1 : 0), `${where}: WebSite only on the English page`);
    if (person?.image) {
      const path = person.image.replace(SITE_URL, "");
      check(existsSync(`${dist}${path}`), `${where}: JSON-LD image ${path} is not in dist/`);
    }
  }
}

// The Portuguese page shows no English label: every heading, link and button text, aria-label and
// alt must not be one of the English UI strings that differ in Portuguese. Exact matches on single
// elements, since a whole-text search hits "Skills" inside the certificate title "Agent Skills".
// Titles of posts with no translation are shown in English on purpose (labeled "em inglês").
const englishOnlyTitles = new Set(posts.filter((post) => !post.langs.pt).map((post) => post.langs.en.title));
function checkPortugueseLabels(where, html, minimum) {
  const englishOnly = new Set(
    strings(getContent("en").ui).filter((label) => !strings(getContent("pt").ui).includes(label))
  );
  const labels = [
    ...[...html.matchAll(/<(h[1-6]|a|button)\b[^>]*>(.*?)<\/\1>/gs)].map((m) =>
      bodyText(`<div id="root">${m[2]}</body>`)
    ),
    ...[...html.matchAll(/ (?:aria-label|alt)="([^"]*)"/g)].map((m) => decode(m[1])),
  ].filter((label) => !englishOnlyTitles.has(label));
  const leaks = labels.filter((label) => englishOnly.has(label));
  check(leaks.length === 0, `${where}: English labels ${JSON.stringify(leaks)}`);
  check(labels.length >= minimum, `${where}: only ${labels.length} labels found, the check is not reading the page`);
}
if (htmlByLang.pt) checkPortugueseLabels("dist/pt/index.html", htmlByLang.pt, 30);

// The blog pages: the lists and one page per published post and language, each with its own head
// tags, the text without JavaScript, and the reader-view structure.
const textOf = (html) => bodyText(`<div id="root">${html}</body>`);
const builtPages = pagesFor(posts).filter(({ page }) => page.type !== "home");
for (const { lang, path, page } of builtPages) {
  const where = `dist${path}index.html`;
  if (!existsSync(`${dist}${path}index.html`)) {
    failures.push(`${where} is missing`);
    continue;
  }
  const html = read(`${path}index.html`);
  const settings = LANGS[lang];
  const { meta, ui } = getContent(lang);
  const url = SITE_URL + path;
  const post = page.post;
  const fields = post?.langs[lang];
  const langs = post ? Object.keys(post.langs) : Object.keys(LANGS);
  const text = bodyText(html);

  check(html.includes(`<html lang="${settings.htmlLang}">`), `${where}: <html lang="${settings.htmlLang}">`);
  check(html.includes(`<div id="root" data-page="${pageStamp(page)}">`), `${where}: #root data-page="${pageStamp(page)}"`);
  check(!html.includes("<!--app-"), `${where}: a placeholder was not filled`);
  check(html.includes(GA), `${where}: Google tag G-1V1ED957D4 missing or changed`);
  const title = post ? `${fields.title} - ${getContent(lang).content.name}` : meta.blogTitle;
  const description = post ? fields.summary : meta.blogDescription;
  check(decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "") === title, `${where}: <title>`);
  check(decode(metaContent(html, "name", "description") ?? "") === description, `${where}: description`);
  check(html.match(/<link rel="canonical" href="([^"]*)"/)?.[1] === url, `${where}: canonical`);
  check(metaContent(html, "property", "og:url") === url, `${where}: og:url`);
  check(metaContent(html, "property", "og:type") === (post ? "article" : "website"), `${where}: og:type`);
  check(metaContent(html, "property", "og:image") === SITE_URL + settings.ogImage, `${where}: og:image`);
  check(!html.includes("text/markdown"), `${where}: no Markdown alternate (blog pages have no .md copy)`);
  check(rssLink(lang).test(html), `${where}: RSS alternate link`);

  // D13: hreflang only for the languages the page exists in, plus x-default (English).
  const expected = [
    ...langs.map((code) => [LANGS[code].htmlLang, SITE_URL + (post ? postPath(code, post.slug) : blogPath(code))]),
    ["x-default", SITE_URL + (post ? postPath("en", post.slug) : blogPath("en"))],
  ];
  check(count(html, '<link rel="alternate" hreflang=') === expected.length, `${where}: expected ${expected.length} hreflang links, got ${count(html, '<link rel="alternate" hreflang=')}`);
  for (const [hreflang, href] of expected) {
    check(html.includes(`<link rel="alternate" hreflang="${hreflang}" href="${href}" />`), `${where}: hreflang ${hreflang}`);
  }
  const alternateLocale = metaContent(html, "property", "og:locale:alternate");
  check(
    alternateLocale === (langs.length > 1 ? LANGS[settings.other].ogLocale : undefined),
    `${where}: og:locale:alternate only when the other language exists`
  );

  // One article in main, one h1, the reader-view rules, no dashes anywhere in the page.
  checkReaderView(where, html);
  check(count(html, "<h1") === 1, `${where}: expected exactly one <h1>, got ${count(html, "<h1")}`);
  check(!DASHES.test(html), `${where}: em or en dash`);

  // JSON-LD.
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => m[1]);
  check(blocks.length === 1, `${where}: expected one JSON-LD block, got ${blocks.length}`);
  let data = {};
  try {
    data = JSON.parse(blocks[0] ?? "{}");
  } catch (error) {
    failures.push(`${where}: JSON-LD does not parse (${error.message})`);
  }

  if (post) {
    // AC2 / AC7: the whole post is in the HTML, with its links after it.
    check(text.includes(textOf(fields.html)), `${where}: post text missing without JavaScript`);
    check(text.includes(fields.title) && text.includes(formatDate(post.date, lang)), `${where}: title or date missing`);
    check(metaContent(html, "property", "article:published_time") === post.date, `${where}: article:published_time`);
    check(data["@type"] === "BlogPosting", `${where}: JSON-LD is not a BlogPosting`);
    check(data.datePublished === post.date, `${where}: BlogPosting datePublished`);
    check(data.dateModified === (post.updated ?? post.date), `${where}: BlogPosting dateModified`);
    check(data.headline === fields.title, `${where}: BlogPosting headline`);
    check(data.inLanguage === settings.htmlLang, `${where}: BlogPosting inLanguage`);
    check(data.author?.["@id"] === PERSON_ID, `${where}: BlogPosting author is not the site's Person`);
    check(html.includes(`href="${blogPath(lang)}"`) && text.includes(ui.blog.allPosts), `${where}: link to all posts`);
    const other = settings.other;
    if (post.langs[other]) {
      check(html.includes(`href="${postPath(other, post.slug)}"`) && text.includes(ui.blog.readInOther), `${where}: link to the ${other} version`);
    }
    check(text.includes(ui.blog.discuss) === Boolean(post.linkedin), `${where}: "${ui.blog.discuss}" only when linkedin is set`);
  } else {
    // AC1: every published post (title, date, summary) without JavaScript; English-only posts on
    // the Portuguese list are labeled and link to the English page.
    check(data["@type"] === "Blog" && data.url === url && data.inLanguage === settings.htmlLang, `${where}: JSON-LD Blog`);
    check(text.includes(posts.length ? ui.blog.heading : ui.blog.empty), `${where}: heading or empty state`);
    for (const entry of posts) {
      const shown = entry.langs[lang] ? lang : "en";
      const { title: postTitle, summary } = entry.langs[shown];
      check(html.includes(`href="${postPath(shown, entry.slug)}"`), `${where}: no link to ${entry.slug}`);
      check(text.includes(postTitle) && text.includes(summary) && text.includes(formatDate(entry.date, lang)), `${where}: ${entry.slug} title, summary or date missing`);
    }
    const labeled = count(text, ui.blog.inEnglish);
    check(labeled === (lang === "en" ? 0 : posts.filter((entry) => !entry.langs[lang]).length), `${where}: "${ui.blog.inEnglish}" labels`);
  }
  if (lang === "pt") checkPortugueseLabels(where, html, 10);
}

// AC9: generated sitemap (and the hand-written one is gone).
check(!existsSync(`${root}public/sitemap.xml`), "public/sitemap.xml should not exist (generated)");
const sitemap = existsSync(`${dist}/sitemap.xml`) ? read("/sitemap.xml") : "";
check(sitemap === renderSitemap(posts), "dist/sitemap.xml differs from renderSitemap()");
check(sitemap.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"'), "sitemap: xhtml namespace");
const urls = sitemap.split("<url>").slice(1);
const postPages = pagesFor(posts).filter(({ page }) => page.type === "post");
check(
  urls.length === 4 + postPages.length,
  `sitemap: expected ${4 + postPages.length} <url> (2 home, 2 blog lists, ${postPages.length} posts), got ${urls.length}`
);
const sitemapEntry = (path) => urls.find((entry) => entry.includes(`<loc>${SITE_URL}${path}</loc>`)) ?? "";
const newestPost = posts.map((post) => post.updated ?? post.date).sort().at(-1) ?? CONTENT_UPDATED;
for (const [lang, settings] of Object.entries(LANGS)) {
  const home = sitemapEntry(settings.path);
  check(count(home, "<xhtml:link") === 3, `sitemap: ${settings.path} has 3 alternates`);
  check(home.includes(`<lastmod>${CONTENT_UPDATED}</lastmod>`), `sitemap: ${settings.path} <lastmod> = CONTENT_UPDATED`);
  const list = sitemapEntry(blogPath(lang));
  check(count(list, "<xhtml:link") === 3, `sitemap: ${blogPath(lang)} has 3 alternates`);
  check(list.includes(`<lastmod>${newestPost}</lastmod>`), `sitemap: ${blogPath(lang)} <lastmod> = newest post (${newestPost})`);
}
for (const { path, page } of postPages) {
  const entry = sitemapEntry(path);
  const langs = Object.keys(page.post.langs);
  check(entry !== "", `sitemap: ${path} missing`);
  // D13: one alternate per language the post exists in, plus x-default.
  check(count(entry, "<xhtml:link") === langs.length + 1, `sitemap: ${path} has ${langs.length + 1} alternates`);
  check(entry.includes(`<lastmod>${page.post.updated ?? page.post.date}</lastmod>`), `sitemap: ${path} <lastmod>`);
}

// Preview cards: 1200x630 PNGs (width and height are bytes 16-23 of the IHDR).
for (const image of ["og-image.png", "og-image-pt.png"]) {
  const path = `${dist}/${image}`;
  if (!existsSync(path)) {
    failures.push(`dist/${image} is missing`);
    continue;
  }
  const png = readFileSync(path);
  check(png.readUInt32BE(16) === 1200 && png.readUInt32BE(20) === 630, `dist/${image} is not 1200x630`);
}

// AC12: llms.txt and the Markdown copies.
const llms = existsSync(`${dist}/llms.txt`) ? read("/llms.txt") : "";
check(llms === renderLlmsTxt(posts), "dist/llms.txt differs from renderLlmsTxt()");
const llmsLines = llms.split("\n");
check(llmsLines[0] === "# Eridan Winckler", "llms.txt: line 1");
check(llmsLines.slice(1).find((line) => line.trim())?.startsWith("> "), "llms.txt: summary blockquote");
const allowed = new Set([
  ...Object.values(LINKS),
  ...Object.keys(LANGS).flatMap((lang) => Object.values(getContent(lang).resumeUrls)),
]);
for (const [, href] of llms.matchAll(/\]\(([^)]*)\)/g)) {
  check(href.startsWith(`${SITE_URL}/`) || allowed.has(href), `llms.txt: link ${href} is not the site or a known profile/resume`);
}
check(!DASHES.test(llms), "llms.txt: em or en dash");
for (const [lang, settings] of Object.entries(LANGS)) {
  const file = `${settings.path}index.html.md`;
  if (!existsSync(`${dist}${file}`)) {
    failures.push(`dist${file} is missing`);
    continue;
  }
  const md = read(file);
  const { ui } = getContent(lang);
  check(md === renderPageMarkdown(lang), `dist${file} differs from renderPageMarkdown()`);
  for (const heading of [ui.about.heading, ui.experience.heading, ui.skills.heading, ui.education.heading, ui.contact.heading]) {
    check(md.includes(`## ${heading}\n`), `dist${file}: heading "${heading}"`);
  }
  for (const [, href] of md.matchAll(/\]\(([^)]*)\)/g)) {
    check(/^(https:\/\/|mailto:)/.test(href), `dist${file}: link ${href} is not absolute`);
  }
  check(!DASHES.test(md), `dist${file}: em or en dash`);
}

// No trace of the old animation library.
const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? walk(`${dir}/${entry.name}`) : [`${dir}/${entry.name}`]
  );
for (const file of walk(dist).filter((f) => /\.(html|js|css|md|txt|xml)$/.test(f))) {
  check(!readFileSync(file, "utf8").includes("particles-bg"), `${file.replace(root, "")}: mentions particles-bg`);
}

// AC8: the RSS feeds, one per language, list exactly that language's published posts.
for (const [lang, settings] of Object.entries(LANGS)) {
  const file = `${settings.path}feed.xml`;
  if (!existsSync(`${dist}${file}`)) {
    failures.push(`dist${file} is missing`);
    continue;
  }
  const feed = read(file);
  check(feed === renderFeed(lang, posts), `dist${file} differs from renderFeed()`);
  const links = [...feed.matchAll(/<item>\s*<title>[^<]*<\/title>\s*<link>([^<]*)<\/link>/g)].map((m) => m[1]);
  const expected = posts.filter((post) => post.langs[lang]).map((post) => SITE_URL + postPath(lang, post.slug));
  check(JSON.stringify(links) === JSON.stringify(expected), `dist${file}: items ${JSON.stringify(links)}, expected ${JSON.stringify(expected)}`);
  check(!/(href|src)="\//.test(feed), `dist${file}: a relative link (feed readers need absolute ones)`);
  check(!DASHES.test(feed), `dist${file}: em or en dash`);
}

// Nothing private or unpublished ships: no "Publishing notes" (the private notes under the post
// drafts), and no draft's slug or title in any file name or file.
const distFiles = walk(dist);
for (const file of distFiles) {
  const name = file.replace(root, "");
  const isText = /\.(html|js|css|md|txt|xml|json)$/.test(file);
  const text = isText ? readFileSync(file, "utf8") : "";
  check(!text.includes("Publishing notes"), `${name}: contains "Publishing notes"`);
  for (const draft of drafts) {
    check(!name.includes(draft.slug), `${name}: file name has the draft slug ${draft.slug}`);
    check(!text.includes(draft.slug) && !text.includes(draft.langs.en.title), `${name}: contains the draft ${draft.slug}`);
  }
}

// Every link to a page of this site resolves to a built file (Netlify adds the trailing slash
// otherwise, but the pages always link with it).
for (const file of distFiles.filter((f) => f.endsWith(".html"))) {
  for (const [, href] of readFileSync(file, "utf8").matchAll(/ href="(\/[^"#?]*)/g)) {
    const target = href.endsWith("/") ? `${href}index.html` : href;
    check(existsSync(`${dist}${target}`), `${file.replace(root, "")}: link ${href} has no file in dist/`);
    if (/^\/(pt\/)?blog/.test(href)) check(href.endsWith("/"), `${file.replace(root, "")}: blog link ${href} needs a trailing slash`);
  }
}

// CONTENT_UPDATED must not be older than the last commit that changed the copy (skipped in
// shallow clones, where the history is not there to compare).
try {
  const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim();
  if (git("rev-parse", "--is-shallow-repository") === "false") {
    const last = git("log", "-1", "--format=%cs", "--", "src/content");
    check(!last || last <= CONTENT_UPDATED, `CONTENT_UPDATED (${CONTENT_UPDATED}) is older than the last copy commit (${last}): bump it in src/content/index.js`);
  }
} catch {
  // Not a git checkout (e.g. a source tarball): nothing to compare against.
}

if (failures.length) {
  console.error(`check:dist: ${failures.length} failure(s)\n- ${failures.join("\n- ")}`);
  process.exit(1);
}
console.log("check:dist: all checks passed");
