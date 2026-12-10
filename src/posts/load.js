// Reads the blog posts: one folder per post under src/posts/<slug>/ with en.md (required) and pt.md
// (optional), each a front matter block plus a Markdown body. The single source for the Vite plugin
// (scripts/vite-posts.js), scripts/prerender.js and scripts/check-dist.js. Build time only: it uses
// node:fs and marked, and never ships to the browser. Every rule it enforces fails the build with
// the file path in the message.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { Marked, Renderer } from "marked";

export const POSTS_DIR = import.meta.dirname;
const ROOT = resolve(POSTS_DIR, "../..");

const REQUIRED = ["title", "date", "summary"];
const OPTIONAL = ["draft", "linkedin", "updated"];
// draft, linkedin and updated describe the post, not one language, so they live in en.md only.
const PT_KEYS = REQUIRED;
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const DASHES = /[–—]/;
// Links a post may contain: other sites over https or http, email, and paths on this site.
const SAFE_HREF = /^(https?:\/\/|mailto:|\/|#)/i;

const isDate = (value) =>
  DATE.test(value) && new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value;

const fail = (file, message) => {
  throw new Error(`${file}: ${message}`);
};

// External links get rel="noopener noreferrer"; everything else is marked's default output.
const marked = new Marked({ gfm: true, async: false }).use({
  renderer: {
    link(token) {
      const html = Renderer.prototype.link.call(this, token);
      return /^https?:\/\//i.test(token.href) ? html.replace(/^<a /, '<a rel="noopener noreferrer" ') : html;
    },
  },
});

// A post that opens with a "## TL;DR" heading gets that heading and the block right after it (the
// summary list) wrapped in <section class="tldr">, which the post page draws as a box. Anything else
// renders as plain Markdown.
const isTldr = (token) => token?.type === "heading" && token.depth === 2 && token.text.trim() === "TL;DR";

function renderBody(tokens) {
  const blocks = tokens.filter((token) => token.type !== "space");
  if (!isTldr(blocks[0]) || !blocks[1]) return marked.parser(tokens);
  const box = blocks.slice(0, 2);
  const rest = tokens.filter((token) => !box.includes(token));
  return `<section class="tldr">${marked.parser(box)}</section>\n${marked.parser(rest)}`;
}

/** The front matter of a post file as an object of strings, and the body after it. */
export function parseFrontMatter(text, file) {
  const source = text.replace(/\r\n/g, "\n");
  const match = source.match(/^---\n([\s\S]*?)\n---\n/);
  if (!match) fail(file, "must start with a front matter block between two --- lines");
  const data = {};
  for (const line of match[1].split("\n")) {
    if (!line.trim()) continue;
    const pair = line.match(/^([a-z]+):\s*(.*?)\s*$/);
    if (!pair) fail(file, `front matter line is not "key: value": ${JSON.stringify(line)}`);
    const [, key, value] = pair;
    if (key in data) fail(file, `front matter key "${key}" appears twice`);
    data[key] = value;
  }
  // bodyLine: the file line the body starts on, for error messages.
  return { data, body: source.slice(match[0].length), bodyLine: match[0].split("\n").length };
}

/** Plain text of rendered HTML, for the word count. */
const textOf = (html) => html.replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/gi, " ");

/**
 * One post file, parsed and checked: { title, date, summary, draft, linkedin, updated, html, words,
 * minutes }. `file` names the file in every error. `lang` "pt" allows only title, date and summary.
 */
export function parsePost(text, file, lang = "en") {
  if (text.includes("Publishing notes")) {
    fail(file, 'contains "Publishing notes": private notes must never reach the repo');
  }
  const { data, body, bodyLine } = parseFrontMatter(text, file);
  const allowed = lang === "pt" ? PT_KEYS : [...REQUIRED, ...OPTIONAL];
  for (const key of Object.keys(data)) {
    if (!allowed.includes(key)) {
      fail(
        file,
        OPTIONAL.includes(key)
          ? `front matter key "${key}" belongs in en.md (it applies to every language)`
          : `unknown front matter key "${key}" (allowed: ${allowed.join(", ")})`
      );
    }
  }
  for (const key of REQUIRED) {
    if (!data[key]) fail(file, `front matter key "${key}" is missing or empty`);
  }
  for (const key of ["date", "updated"]) {
    if (key in data && !isDate(data[key])) fail(file, `${key} "${data[key]}" is not a YYYY-MM-DD date`);
  }
  if ("draft" in data && data.draft !== "true") fail(file, `draft must be "true" (or the line left out), got "${data.draft}"`);
  if ("linkedin" in data && !/^https:\/\/\S+$/.test(data.linkedin)) fail(file, `linkedin must be an https URL`);
  if (!body.trim()) fail(file, "the post body is empty");
  for (const [name, value] of [["title", data.title], ["summary", data.summary], ["body", body]]) {
    if (DASHES.test(value)) fail(file, `em or en dash in the ${name}`);
  }
  const h1 = body.split("\n").findIndex((line) => line.startsWith("# "));
  if (h1 !== -1) fail(file, `line ${bodyLine + h1} is an H1 ("# "): the title comes from the front matter`);

  const tokens = marked.lexer(body);
  marked.walkTokens(tokens, (token) => {
    if (token.type === "html") fail(file, `raw HTML is not allowed in a post: ${JSON.stringify(token.raw.trim().slice(0, 40))}`);
    if (token.type === "heading" && token.depth === 1) fail(file, `the body has an H1 ("${token.text}"): the title comes from the front matter`);
    if ((token.type === "link" || token.type === "image") && !SAFE_HREF.test(token.href)) {
      fail(file, `link "${token.href}" must be https, http, mailto or a path on this site`);
    }
  });
  const html = renderBody(tokens);
  const words = textOf(html).split(/\s+/).filter(Boolean).length;

  return {
    title: data.title,
    date: data.date,
    summary: data.summary,
    draft: data.draft === "true",
    linkedin: data.linkedin,
    updated: data.updated,
    html,
    words,
    minutes: Math.max(1, Math.ceil(words / 200)),
  };
}

const LANG_FIELDS = ["title", "summary", "html", "words", "minutes"];
const pick = (post) => Object.fromEntries(LANG_FIELDS.map((key) => [key, post[key]]));

/**
 * Every post under `dir`, newest first: { slug, date, updated, draft, linkedin, langs: { en, pt? } },
 * each language { title, summary, html, words, minutes }. Drafts only with `includeDrafts`. Folders
 * whose names start with "_" are skipped.
 */
export function loadPosts({ dir = POSTS_DIR, includeDrafts = false } = {}) {
  const posts = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith("_")) continue;
    const slug = entry.name;
    const folder = join(dir, slug);
    const name = (file) => relative(ROOT, join(folder, file));
    if (!SLUG.test(slug)) fail(name(""), "the folder name is the slug: lowercase letters, digits and single hyphens");
    if (!existsSync(join(folder, "en.md"))) fail(name("en.md"), "missing (every post needs an English version)");
    for (const file of readdirSync(folder)) {
      if (!file.startsWith(".") && !["en.md", "pt.md"].includes(file)) fail(name(file), "unexpected file (a post folder holds en.md and pt.md only)");
    }
    const en = parsePost(readFileSync(join(folder, "en.md"), "utf8"), name("en.md"), "en");
    const langs = { en: pick(en) };
    if (existsSync(join(folder, "pt.md"))) {
      const pt = parsePost(readFileSync(join(folder, "pt.md"), "utf8"), name("pt.md"), "pt");
      if (pt.date !== en.date) fail(name("pt.md"), `date ${pt.date} differs from en.md (${en.date})`);
      langs.pt = pick(pt);
    }
    if (en.draft && !includeDrafts) continue;
    posts.push({ slug, date: en.date, updated: en.updated, draft: en.draft, linkedin: en.linkedin, langs });
  }
  return posts.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}
