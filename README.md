# eriwinckler-site

## TL;DR
Personal site of Eridan Winckler, in English at `/` and Brazilian Portuguese at `/pt/`. Built with Vite and
React and deployed by Netlify from `main` to https://eriwinckler.netlify.app (build settings in
`netlify.toml`, Node version in `.nvmrc`). Each language is prerendered to static HTML at build time, so
link previews, Google and AI assistants read the full page without running JavaScript. The tag and branch
`v1` hold the original design with updated content. The blog (`/blog/`, `/pt/blog/`) is Markdown files in
`src/posts/`, built into static pages the same way; see "Publishing a post" below.

## Publishing a post
1. Create a folder `src/posts/<slug>/`. The folder name is the URL (`/blog/<slug>/`, `/pt/blog/<slug>/`):
   lowercase letters, digits and single hyphens.
2. Write `en.md` (required) and, if there is a translation, `pt.md`. Each starts with a front matter block:

   ```
   ---
   title: The Post Title
   date: 2026-12-16
   summary: One sentence for the list, the link preview and the feed.
   ---

   The first paragraph...
   ```

   `title`, `date` (YYYY-MM-DD) and `summary` are required in both files, and `pt.md` must have the same
   `date`. Optional, in `en.md` only: `draft: true`, `updated: YYYY-MM-DD`, `linkedin: https://...`.
3. The body is Markdown: `##` headings, lists, links, bold, code. No `# ` heading (the title comes from the
   front matter), no raw HTML, no em or en dashes, never the words "Publishing notes": the build fails on
   any of these and names the file.
4. English can ship first. Without `pt.md`, the Portuguese pages list the post with "em inglês" and link to
   the English page; add `pt.md` later and the Portuguese page appears.
5. `draft: true` keeps the post out of every built file (pages, lists, feeds, sitemap, `llms.txt`). It shows
   on `npm run dev`, marked "Draft". Remove the line to publish.
6. After posting on LinkedIn, add one line to `en.md`, `linkedin: <the post's URL>`, and the post page shows
   "Discuss on LinkedIn".
7. Run `npm run verify` before pushing. Pushing `main` publishes.

## Commands
```bash
npm ci
npm run dev          # local dev server (English at /, Portuguese at /pt/)
npm run build        # production build into dist/ (three stages, see below)
npm run preview      # serve dist/ locally: the real built pages, both languages
npm test
npm run lint
npm run check:dist   # checks the built files (run after a build)
npm run verify       # lint + test + build + check:dist, what CI runs
```

## How this site is built

### Node and npm
Node 26 (`.nvmrc`; `package.json` `engines` says `>=26`) with the npm it bundles. `npm ci` installs exactly
what `package-lock.json` lists.

### What Vite does
[Vite](https://vite.dev) is the dev server and the bundler. In **dev** (`npm run dev`) it serves the source
files straight from `src/`, compiling JSX and Sass on request, and reloads the page when you save. In a
**build** it bundles, minifies and fingerprints everything into `dist/assets/` (file names carry a content
hash, so Netlify can cache them forever).

### The three build stages
`npm run build` runs, in order:

1. `vite build`: the browser bundle and `dist/index.html` (from the root `index.html`, which has two
   placeholders: `<!--app-head-->` and `<!--app-html-->`).
2. `vite build --ssr src/entry-server.jsx --outDir dist-ssr`: the same React app compiled for Node, so it can
   be rendered to HTML on the build machine.
3. `node scripts/prerender.js`: for each language and page (home, blog list, every published post) it
   renders the page with React, fills the placeholders (head tags from `src/head.js`, body from the app),
   sets `<html lang>` and stamps the page on `#root` (`data-page`), and writes `dist/index.html`,
   `dist/blog/index.html`, `dist/blog/<slug>/index.html` and their `dist/pt/` twins. It also writes the
   generated files below and deletes `dist-ssr/`.

Why: a plain React app ships an empty `<div id="root">` and fills it in the browser. Link-preview bots
(LinkedIn, WhatsApp), Google's first pass and most AI assistants do not run JavaScript, so they would see an
empty page and only English head tags. Prerendering gives every language its own complete HTML. In the
browser, React then *hydrates* that HTML (attaches to it instead of rebuilding it): `src/main.jsx` reads
the language from `<html lang>` and the page from `data-page` (loading a post's body first) so the client
renders exactly what the server did. The `?cv=backend` and
`?cv=platform` links swap the headline, About and resume link right after hydration; the static HTML always
holds the default variant.

### Where the copy lives
All text is in `src/content/en.js` and `src/content/pt.js`, which must have exactly the same shape (same keys,
same list lengths). Links, the site URL and per-language settings are in `src/content/index.js`.
Components never hold text; they read it with `use(ContentContext)`.

To add or change a string:
1. Change it in **both** `en.js` and `pt.js` (`npm test` fails if their shapes differ).
2. Bump `CONTENT_UPDATED` in `src/content/index.js` to today (it feeds the sitemap `<lastmod>` and the
   JSON-LD `dateModified`; `npm run check:dist` fails if it is older than the last commit to `src/content`).
3. Run `npm test`: the page-text snapshots in `src/__snapshots__/` show every changed string. Read the diff,
   then accept it with `npx vitest run -u`.

Copy rules: no em or en dashes (a test enforces it), US English, every fact the same in both languages.

### Where the posts live
`src/posts/<slug>/en.md` and `pt.md`, read by `src/posts/load.js` (front matter checks, Markdown to HTML
with [marked](https://marked.js.org) at build time only). `scripts/vite-posts.js` exposes them to the app
as `virtual:posts` (the list, without bodies) plus one lazily loaded module per post body. The tests use
the fixtures in `src/__fixtures__/posts/`, never the real posts.

### Generated files (never edit them by hand)
`scripts/prerender.js` writes these into `dist/` from the same copy as the page (`src/llms.js`):

- `sitemap.xml`: the home pages, the blog lists and every post page, each listing the alternates that
  exist plus `x-default`.
- `llms.txt`: a short English summary for AI assistants ([llmstxt.org](https://llmstxt.org)) that points to
  the Markdown copies and lists the English posts.
- `index.html.md` and `pt/index.html.md`: each home page as Markdown, linked from its `<head>`.
- `feed.xml` and `pt/feed.xml`: RSS feeds of each language's posts, full text.

They contain only text that is on the visible page. `netlify.toml` serves them as UTF-8.

### Viewing `/pt/` locally
`npm run dev` and open http://localhost:5173/pt/ for quick work, or, to see the real built pages:

```bash
npm run build && npm run preview   # then open http://localhost:4173/pt/
```

`vite preview` serves `/pt` (no slash) as the English page. Links always use `/pt/`.

### The particle animation
The hero animation is [`nebula-particles`](https://www.npmjs.com/package/nebula-particles), by the same
author. It is skipped for visitors who ask their system for reduced motion.

### Preview cards
`public/og-image.png` and `public/og-image-pt.png` are screenshots of `tools/og-card.html`; see `tools/README.md`.
