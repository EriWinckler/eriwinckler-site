// Third build stage (after `vite build` and `vite build --ssr`): writes the static HTML of each
// language from the built template and the server bundle, plus the generated text files.
//   dist/index.html      English     dist/pt/index.html      Portuguese
//   dist/sitemap.xml     dist/llms.txt     dist/index.html.md     dist/pt/index.html.md
// Then deletes dist-ssr/. Run by `npm run build`.

import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { LANGS, SITE_URL } from "../src/content/index.js";
import { renderLlmsTxt, renderPageMarkdown, renderSitemap } from "../src/llms.js";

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

for (const [lang, settings] of Object.entries(LANGS)) {
  const head = [
    server.renderHead(lang, { image: SITE_URL + server.PHOTO_URL }),
    ...fontPreloads,
  ].join("\n  ");
  let html = fill(template, '<html lang="en">', `<html lang="${settings.htmlLang}">`);
  html = fill(html, "<!--app-head-->", head);
  html = fill(html, "<!--app-html-->", await server.render(lang));

  const dir = `${dist}${settings.path}`;
  await mkdir(dir, { recursive: true });
  await writeFile(`${dir}index.html`, html);
  await writeFile(`${dir}index.html.md`, renderPageMarkdown(lang));
}

await writeFile(`${dist}/sitemap.xml`, renderSitemap());
await writeFile(`${dist}/llms.txt`, renderLlmsTxt());
await rm(ssrDir, { recursive: true, force: true });
console.log(`prerender: wrote ${Object.values(LANGS).map((l) => `${l.path}index.html`).join(", ")}`);
