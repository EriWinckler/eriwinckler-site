// The site's pages and their paths: home, the blog list and one page per post and language. Plain
// JS with no Node imports: the components, scripts/prerender.js and scripts/check-dist.js share it.
// A page is { type: "home" }, { type: "blog" } or { type: "post", slug }.

import { LANGS } from "../content/index.js";

export const HOME = { type: "home" };
export const BLOG = { type: "blog" };

/** Path of a language's blog list ("/blog/", "/pt/blog/"). */
export const blogPath = (lang) => `${LANGS[lang].path}blog/`;

/** Path of a post in a language ("/blog/<slug>/", "/pt/blog/<slug>/"). */
export const postPath = (lang, slug) => `${blogPath(lang)}${slug}/`;

/** Path of any page. */
export const pathOf = (lang, page) =>
  page.type === "post" ? postPath(lang, page.slug) : page.type === "blog" ? blogPath(lang) : LANGS[lang].path;

/**
 * Every page to build, for each language: home, the blog list, and the posts that exist in that
 * language (an English-only post has no Portuguese page). [{ lang, path, page }], where a post's
 * page also carries `post`, its metadata.
 */
export function pagesFor(posts) {
  return Object.keys(LANGS).flatMap((lang) => [
    { lang, path: LANGS[lang].path, page: HOME },
    { lang, path: blogPath(lang), page: BLOG },
    ...posts
      .filter((post) => post.langs[lang])
      .map((post) => ({ lang, path: postPath(lang, post.slug), page: { type: "post", slug: post.slug, post } })),
  ]);
}

/** The value prerender stamps on #root (data-page) so the client renders the same page. */
export const pageStamp = (page) => (page.type === "post" ? `post:${page.slug}` : page.type);

/** The page a data-page stamp names; anything unknown is the home page. */
export function pageFromStamp(stamp = "") {
  if (stamp === "blog") return BLOG;
  if (stamp.startsWith("post:") && stamp.length > 5) return { type: "post", slug: stamp.slice(5) };
  return HOME;
}

/**
 * The language and page of a path, for the dev server (which has no prerendered pages). A missing
 * trailing slash is fine; a post that does not exist in that language gives the blog list.
 */
export function pageFromPath(pathname, posts) {
  const pt = /^\/pt(\/|$)/.test(pathname);
  const lang = pt ? "pt" : "en";
  const rest = (pt ? pathname.slice(3) : pathname).replace(/\/+$/, "");
  const match = rest.match(/^\/blog(?:\/([^/]+))?$/);
  if (!match) return { lang, page: HOME };
  const slug = match[1];
  const exists = slug && posts.some((post) => post.slug === slug && post.langs[lang]);
  return { lang, page: exists ? { type: "post", slug } : BLOG };
}

/** A post date (YYYY-MM-DD) as the page language writes it. UTC, so it never shows the day before. */
export function formatDate(date, lang) {
  return new Intl.DateTimeFormat(LANGS[lang].htmlLang, { timeZone: "UTC", dateStyle: "long" }).format(
    new Date(`${date}T00:00:00Z`)
  );
}
