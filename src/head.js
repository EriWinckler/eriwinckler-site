// The <head> tags of each language's page, as an HTML string. scripts/prerender.js puts it at
// <!--app-head--> in index.html (and the dev server does the same for English). React 19 cannot
// hoist <title>/<meta> into <head> when it only renders #root, so these are templated instead.
// Plain JS with no JSX or CSS imports: vite.config.js and the Node scripts import it directly. It
// never reads the posts itself: callers pass a post's metadata in `page`.

import { CONTENT_UPDATED, LANGS, LINKS, SITE_URL, getContent } from "./content/index.js";
import { HOME, pathOf } from "./posts/pages.js";

const ATTR_ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
const escapeAttr = (value) => String(value).replace(/[&<>"]/g, (c) => ATTR_ESCAPES[c]);

/** Absolute URL of a language's page, always without a query string. */
export const pageUrl = (lang) => SITE_URL + LANGS[lang].path;

export const PERSON_ID = `${SITE_URL}/#person`;

/** Absolute URL of a language's RSS feed. */
export const feedUrl = (lang) => `${SITE_URL}${LANGS[lang].path}feed.xml`;

/**
 * The schema.org graph for a page: a ProfilePage about the Person (plus the WebSite on the English
 * page only, since site names are not supported for subdirectories). Only facts shown on the page.
 */
export function structuredData(lang, { image } = {}) {
  const { meta, content } = getContent(lang);
  const url = pageUrl(lang);
  const person = {
    "@type": "Person",
    "@id": PERSON_ID,
    name: content.name,
    url,
    jobTitle: meta.jobTitle,
    description: meta.description,
    worksFor: { "@type": "Organization", name: content.experience.employer },
    alumniOf: content.education.map((entry) => ({
      "@type": "CollegeOrUniversity",
      name: entry.school,
    })),
    knowsAbout: content.coreSkills,
    address: { "@type": "PostalAddress", addressCountry: "BR" },
    sameAs: [LINKS.linkedin, LINKS.github],
    ...(image ? { image } : {}),
  };
  const graph = [
    {
      "@type": "ProfilePage",
      "@id": `${url}#profile`,
      url,
      name: meta.title,
      inLanguage: LANGS[lang].htmlLang,
      dateModified: CONTENT_UPDATED,
      mainEntity: { "@id": PERSON_ID },
    },
    person,
  ];
  if (lang === "en") {
    graph.push({ "@type": "WebSite", name: content.name, url: `${SITE_URL}/` });
  }
  return { "@context": "https://schema.org", "@graph": graph };
}

/** The languages a page exists in: every one, except for a post without a translation. */
const langsOf = (page) => Object.keys(LANGS).filter((lang) => page.type !== "post" || page.post.langs[lang]);

/** What differs between the home page, the blog list and a post page. */
function pageHead(lang, page, image) {
  const { meta, content } = getContent(lang);
  const url = SITE_URL + pathOf(lang, page);
  if (page.type === "home") {
    return { title: meta.title, ogTitle: meta.title, description: meta.description, url, type: "website", data: structuredData(lang, { image }) };
  }
  if (page.type === "blog") {
    const data = {
      "@context": "https://schema.org",
      "@type": "Blog",
      "@id": `${url}#blog`,
      url,
      name: meta.blogTitle,
      description: meta.blogDescription,
      inLanguage: LANGS[lang].htmlLang,
    };
    return { title: meta.blogTitle, ogTitle: meta.blogTitle, description: meta.blogDescription, url, type: "website", data };
  }
  const { post } = page;
  const { title, summary } = post.langs[lang];
  const data = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#post`,
    url,
    mainEntityOfPage: url,
    headline: title,
    description: summary,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    inLanguage: LANGS[lang].htmlLang,
    image: SITE_URL + LANGS[lang].ogImage,
    author: { "@type": "Person", "@id": PERSON_ID, name: content.name, url: pageUrl(lang) },
  };
  return {
    title: `${title} - ${content.name}`,
    ogTitle: title,
    description: summary,
    url,
    type: "article",
    article: { published_time: post.date, ...(post.updated ? { modified_time: post.updated } : {}) },
    data,
  };
}

/**
 * The head tags of a page in "en" or "pt". `page` is { type: "home" } (default), { type: "blog" }
 * or { type: "post", slug, post } with `post` that post's metadata. `image` is the absolute photo
 * URL for the home page's JSON-LD Person.
 */
export function renderHead(lang, { image, page = HOME } = {}) {
  const { meta, content, ui } = getContent(lang);
  const settings = LANGS[lang];
  const head = pageHead(lang, page, image);
  const langs = langsOf(page);
  const tag = (name, attrs) =>
    `<${name} ${Object.entries(attrs)
      .map(([key, value]) => `${key}="${escapeAttr(value)}"`)
      .join(" ")} />`;
  // JSON is safe inside <script> once "<" cannot start "</script>".
  const json = JSON.stringify(head.data).replace(/</g, "\\u003c");

  return [
    `<title>${escapeAttr(head.title)}</title>`,
    tag("meta", { name: "description", content: head.description }),
    tag("meta", { name: "robots", content: "max-image-preview:large" }),
    tag("link", { rel: "canonical", href: head.url }),
    // Only languages the page exists in, so no alternate ever points at a missing page.
    ...langs.map((code) =>
      tag("link", { rel: "alternate", hreflang: LANGS[code].htmlLang, href: SITE_URL + pathOf(code, page) })
    ),
    tag("link", { rel: "alternate", hreflang: "x-default", href: SITE_URL + pathOf("en", page) }),
    // The Markdown copies exist for the home pages only.
    ...(page.type === "home"
      ? [tag("link", { rel: "alternate", type: "text/markdown", href: `${settings.path}index.html.md` })]
      : []),
    tag("link", { rel: "alternate", type: "application/rss+xml", title: ui.blog.feedTitle, href: feedUrl(lang) }),
    tag("meta", { property: "og:type", content: head.type }),
    tag("meta", { property: "og:site_name", content: content.name }),
    tag("meta", { property: "og:title", content: head.ogTitle }),
    tag("meta", { property: "og:description", content: head.description }),
    tag("meta", { property: "og:url", content: head.url }),
    tag("meta", { property: "og:image", content: SITE_URL + settings.ogImage }),
    tag("meta", { property: "og:image:width", content: "1200" }),
    tag("meta", { property: "og:image:height", content: "630" }),
    tag("meta", { property: "og:image:alt", content: meta.ogImageAlt }),
    tag("meta", { property: "og:locale", content: settings.ogLocale }),
    ...langs
      .filter((code) => code !== lang)
      .map((code) => tag("meta", { property: "og:locale:alternate", content: LANGS[code].ogLocale })),
    ...Object.entries(head.article ?? {}).map(([key, value]) =>
      tag("meta", { property: `article:${key}`, content: value })
    ),
    tag("meta", { name: "twitter:card", content: "summary_large_image" }),
    `<script type="application/ld+json">${json}</script>`,
  ].join("\n  ");
}

