// The <head> tags of each language's page, as an HTML string. scripts/prerender.js puts it at
// <!--app-head--> in index.html (and the dev server does the same for English). React 19 cannot
// hoist <title>/<meta> into <head> when it only renders #root, so these are templated instead.
// Plain JS with no JSX or CSS imports: vite.config.js and the Node scripts import it directly.

import { CONTENT_UPDATED, LANGS, LINKS, SITE_URL, getContent } from "./content/index.js";

const ATTR_ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
const escapeAttr = (value) => String(value).replace(/[&<>"]/g, (c) => ATTR_ESCAPES[c]);

/** Absolute URL of a language's page, always without a query string. */
export const pageUrl = (lang) => SITE_URL + LANGS[lang].path;

export const PERSON_ID = `${SITE_URL}/#person`;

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
    knowsAbout: content.skillBars.map((skill) => skill.label),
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

/** The head tags for "en" or "pt". `image` is the absolute photo URL for the JSON-LD Person. */
export function renderHead(lang, { image } = {}) {
  const { meta, content } = getContent(lang);
  const settings = LANGS[lang];
  const other = settings.other;
  const url = pageUrl(lang);
  const tag = (name, attrs) =>
    `<${name} ${Object.entries(attrs)
      .map(([key, value]) => `${key}="${escapeAttr(value)}"`)
      .join(" ")} />`;
  // JSON is safe inside <script> once "<" cannot start "</script>".
  const json = JSON.stringify(structuredData(lang, { image })).replace(/</g, "\\u003c");

  return [
    `<title>${escapeAttr(meta.title)}</title>`,
    tag("meta", { name: "description", content: meta.description }),
    tag("meta", { name: "robots", content: "max-image-preview:large" }),
    tag("link", { rel: "canonical", href: url }),
    tag("link", { rel: "alternate", hreflang: LANGS.en.htmlLang, href: pageUrl("en") }),
    tag("link", { rel: "alternate", hreflang: LANGS.pt.htmlLang, href: pageUrl("pt") }),
    tag("link", { rel: "alternate", hreflang: "x-default", href: pageUrl("en") }),
    tag("link", { rel: "alternate", type: "text/markdown", href: `${settings.path}index.html.md` }),
    tag("meta", { property: "og:type", content: "website" }),
    tag("meta", { property: "og:site_name", content: content.name }),
    tag("meta", { property: "og:title", content: meta.title }),
    tag("meta", { property: "og:description", content: meta.description }),
    tag("meta", { property: "og:url", content: url }),
    tag("meta", { property: "og:image", content: SITE_URL + settings.ogImage }),
    tag("meta", { property: "og:image:width", content: "1200" }),
    tag("meta", { property: "og:image:height", content: "630" }),
    tag("meta", { property: "og:image:alt", content: meta.ogImageAlt }),
    tag("meta", { property: "og:locale", content: settings.ogLocale }),
    tag("meta", { property: "og:locale:alternate", content: LANGS[other].ogLocale }),
    tag("meta", { name: "twitter:card", content: "summary_large_image" }),
    `<script type="application/ld+json">${json}</script>`,
  ].join("\n    ");
}
