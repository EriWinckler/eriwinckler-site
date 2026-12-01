// Checks the built site (run after `npm run build`): each language's static HTML carries its own
// head tags and the full page text without JavaScript, and the generated sitemap, llms.txt and
// Markdown copies are well formed. Exits 1 with every failure listed. `npm run check:dist`.

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { CONTENT_UPDATED, LANGS, LINKS, SITE_URL, getContent } from "../src/content/index.js";
import { renderLlmsTxt, renderPageMarkdown, renderSitemap } from "../src/llms.js";

const root = fileURLToPath(new URL("..", import.meta.url));
const dist = `${root}dist`;
const failures = [];
const check = (ok, message) => {
  if (!ok) failures.push(message);
};
const read = (path) => readFileSync(`${dist}${path}`, "utf8");
const count = (text, needle) => text.split(needle).length - 1;
const DASHES = /[–—]/;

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
  const body = html.slice(html.indexOf('<div id="root">'), html.lastIndexOf("</body>"));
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
    ...Object.values(ui.nav.links),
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

  check(!html.includes('<link rel="preload" as="image"'), `${where}: no image preload (fonts first)`);
  for (const font of ["open-sans-latin-400-normal", "open-sans-latin-700-normal", "libre-baskerville-latin-400-normal"]) {
    check(new RegExp(`<link rel="preload" as="font" type="font/woff2" href="/assets/${font}-`).test(html), `${where}: ${font} preload`);
  }

  // Reader views show one article. Safari Reader (Apple's ReaderArticleFinder), Firefox Reader View
  // (Mozilla Readability) and Chrome's Reading mode (rule-based distiller) were each run against this
  // page on 2026-11-30; these are the structural rules that made all three keep the whole CV:
  // - one <article> directly in <main>, holding the hero and every section;
  // - inside it, no class or id containing a word their heuristics treat as page chrome
  //   (Safari's NegativeRegEx and Firefox's unlikely/negative lists);
  // - no <dl>: Chrome keeps only headings, paragraphs, list items, images and tables.
  check(count(html, "<article") === 1 && /<main id="main"><article>/.test(html), `${where}: the CV must be one <article> directly in <main>`);
  const article = html.slice(html.indexOf("<article>"), html.indexOf("</article>"));
  const chromeWords = [...article.matchAll(/ (?:class|id)="([^"]*)"/g)]
    .map((m) => m[1])
    .filter((v) => /advertisement|banner|breadcrumb|combx|comment|com-|contact|disqus|footer|gdpr|header|hidden|link|masthead|media|menu|meta|promo|related|scroll|share|shoutbox|sidebar|skyscraper|social|sponsor|subscribe|tags|widget/i.test(v));
  check(chromeWords.length === 0, `${where}: class/id values that reader views skip: ${JSON.stringify(chromeWords.slice(0, 5))}`);
  check(!/<dl[\s>]/.test(article), `${where}: no <dl> in the article (Chrome's Reading mode drops its text)`);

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
if (htmlByLang.pt) {
  const html = htmlByLang.pt;
  const englishOnly = new Set(
    strings(getContent("en").ui).filter((label) => !strings(getContent("pt").ui).includes(label))
  );
  const labels = [
    ...[...html.matchAll(/<(h[1-6]|a|button)\b[^>]*>(.*?)<\/\1>/gs)].map((m) =>
      bodyText(`<div id="root">${m[2]}</body>`)
    ),
    ...[...html.matchAll(/ (?:aria-label|alt)="([^"]*)"/g)].map((m) => decode(m[1])),
  ];
  const leaks = labels.filter((label) => englishOnly.has(label));
  check(leaks.length === 0, `dist/pt/index.html: English labels ${JSON.stringify(leaks)}`);
  check(labels.length >= 30, `dist/pt/index.html: only ${labels.length} labels found, the check is not reading the page`);
}

// AC9: generated sitemap (and the hand-written one is gone).
check(!existsSync(`${root}public/sitemap.xml`), "public/sitemap.xml should not exist (generated)");
const sitemap = existsSync(`${dist}/sitemap.xml`) ? read("/sitemap.xml") : "";
check(sitemap === renderSitemap(), "dist/sitemap.xml differs from renderSitemap()");
check(sitemap.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"'), "sitemap: xhtml namespace");
const urls = sitemap.split("<url>").slice(1);
check(urls.length === 2, `sitemap: expected 2 <url>, got ${urls.length}`);
for (const entry of urls) {
  check(count(entry, "<xhtml:link") === 3, "sitemap: each <url> has 3 alternates");
  check(entry.includes(`<lastmod>${CONTENT_UPDATED}</lastmod>`), "sitemap: <lastmod> = CONTENT_UPDATED");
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
check(llms === renderLlmsTxt(), "dist/llms.txt differs from renderLlmsTxt()");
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
