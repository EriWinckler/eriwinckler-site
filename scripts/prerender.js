// Third build stage (after `vite build` and `vite build --ssr`): writes the static HTML of every
// page in each language from the built template and the server bundle, plus the generated text files.
//   dist/index.html             English home     dist/pt/index.html             Portuguese home
//   dist/blog/index.html        blog list        dist/pt/blog/index.html
//   dist/blog/<slug>/index.html one per post     dist/pt/blog/<slug>/index.html (if translated)
//   dist/sitemap.xml  dist/llms.txt  dist/feed.xml  dist/pt/feed.xml  dist/index.html.md  dist/pt/index.html.md
// Then deletes dist-ssr/. Run by `npm run build`.

import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { LANGS, SITE_URL } from "../src/content/index.js";
import { renderFeed, renderLlmsTxt, renderPageMarkdown, renderSitemap } from "../src/llms.js";
import { loadPosts } from "../src/posts/load.js";
import { pageStamp, pagesFor } from "../src/posts/pages.js";

process.env.NODE_ENV ??= "production"; // production React for the server render

const root = fileURLToPath(new URL("..", import.meta.url));
const dist = `${root}dist`;
const ssrDir = `${root}dist-ssr`;

const template = await readFile(`${dist}/index.html`, "utf8");
const server = await import(pathToFileURL(`${ssrDir}/entry-server.js`).href);

// Preload the fonts the first screen uses (body 400, h1 and buttons 700, headline serif 400),
// so the hero text does not swap late.
const assets = await readdir(`${dist}/assets`);
const fontPreloads = [
  "open-sans-latin-400-normal",
  "open-sans-latin-700-normal",
  "libre-baskerville-latin-400-normal",
].map((name) => {
  const file = assets.find((f) => f.startsWith(`${name}-`) && f.endsWith(".woff2"));
  if (!file) throw new Error(`prerender: no built font file for ${name}`);
  return `<link rel="preload" as="font" type="font/woff2" href="/assets/${file}" crossorigin />`;
});

function fill(html, placeholder, value) {
  if (!html.includes(placeholder)) throw new Error(`prerender: ${placeholder} missing in dist/index.html`);
  return html.replace(placeholder, () => value);
}

// Published posts only: drafts get no page, list entry, feed item or sitemap entry.
const posts = loadPosts();
const written = [];

for (const { lang, path, page } of pagesFor(posts)) {
  const settings = LANGS[lang];
  const head = [
    server.renderHead(lang, { image: SITE_URL + server.PHOTO_URL, page }),
    ...fontPreloads,
  ].join("\n  ");
  let html = fill(template, '<html lang="en">', `<html lang="${settings.htmlLang}">`);
  html = fill(html, "<!--app-head-->", head);
  // The page stamp tells the client which page to hydrate (src/main.jsx).
  html = fill(html, '<div id="root">', `<div id="root" data-page="${pageStamp(page)}">`);
  html = fill(html, "<!--app-html-->", await server.render(lang, page));

  const dir = `${dist}${path}`;
  await mkdir(dir, { recursive: true });
  await writeFile(`${dir}index.html`, html);
  if (page.type === "home") await writeFile(`${dir}index.html.md`, renderPageMarkdown(lang));
  written.push(`${path}index.html`);
}

for (const [lang, settings] of Object.entries(LANGS)) {
  await writeFile(`${dist}${settings.path}feed.xml`, renderFeed(lang, posts));
  written.push(`${settings.path}feed.xml`);
}
await writeFile(`${dist}/sitemap.xml`, renderSitemap(posts));
await writeFile(`${dist}/llms.txt`, renderLlmsTxt(posts));
await rm(ssrDir, { recursive: true, force: true });
console.log(`prerender: wrote ${written.join(", ")}`);
