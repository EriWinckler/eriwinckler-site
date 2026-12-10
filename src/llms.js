// Generated text files for crawlers, feed readers and AI assistants, built from the same copy as
// the page: /sitemap.xml, /llms.txt (https://llmstxt.org), a Markdown copy of each language's home
// page (/index.html.md, /pt/index.html.md) and an RSS feed per language (/feed.xml, /pt/feed.xml).
// Only text that is on the visible pages goes in them.
// Plain JS: imported by scripts/prerender.js and scripts/check-dist.js, which pass the posts
// (src/posts/load.js); with no posts they describe the home pages and the empty blog lists.

import { CONTENT_UPDATED, LANGS, LINKS, SITE_URL, getContent } from "./content/index.js";
import { feedUrl, pageUrl } from "./head.js";
import { BLOG, HOME, pathOf } from "./posts/pages.js";

const LANG_KEYS = Object.keys(LANGS);

const XML_ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" };
const escapeXml = (value) => String(value).replace(/[&<>"']/g, (c) => XML_ESCAPES[c]);

/** The day a post last changed. */
const lastChanged = (post) => post.updated ?? post.date;

/**
 * sitemap.xml: the home pages, the blog lists and every post page, each listing the alternates
 * that exist (itself included) plus x-default (English).
 */
export function renderSitemap(posts = []) {
  const newest = posts.map(lastChanged).sort().at(-1) ?? CONTENT_UPDATED;
  const pages = [
    [HOME, LANG_KEYS, CONTENT_UPDATED],
    [BLOG, LANG_KEYS, newest],
    ...posts.map((post) => [
      { type: "post", slug: post.slug },
      LANG_KEYS.filter((lang) => post.langs[lang]),
      lastChanged(post),
    ]),
  ];
  const urls = pages.flatMap(([page, langs, lastmod]) => {
    const alternates = [...langs.map((lang) => [LANGS[lang].htmlLang, lang]), ["x-default", "en"]]
      .map(
        ([hreflang, lang]) =>
          `    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${SITE_URL}${pathOf(lang, page)}"/>`
      )
      .join("\n");
    return langs.map(
      (lang) => `  <url>
    <loc>${SITE_URL}${pathOf(lang, page)}</loc>
    <lastmod>${lastmod}</lastmod>
${alternates}
  </url>`
    );
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join("\n")}
</urlset>
`;
}

/**
 * The RSS 2.0 feed of a language: its posts (those with a version in that language), newest
 * first, each with the full body in content:encoded and every link absolute.
 */
export function renderFeed(lang, posts) {
  const { meta, ui } = getContent(lang);
  const items = posts
    .filter((post) => post.langs[lang])
    .map((post) => {
      const { title, summary, html } = post.langs[lang];
      const url = SITE_URL + pathOf(lang, { type: "post", slug: post.slug });
      // Links to this site become absolute; "]]>" cannot appear inside CDATA, so it is split.
      const body = html.replace(/(href|src)="\//g, `$1="${SITE_URL}/`).replaceAll("]]>", "]]]]><![CDATA[>");
      return `    <item>
      <title>${escapeXml(title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${new Date(`${post.date}T00:00:00Z`).toUTCString()}</pubDate>
      <description>${escapeXml(summary)}</description>
      <content:encoded><![CDATA[${body}]]></content:encoded>
    </item>`;
    });
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>${escapeXml(ui.blog.feedTitle)}</title>
    <link>${SITE_URL}${pathOf(lang, BLOG)}</link>
    <description>${escapeXml(meta.blogDescription)}</description>
    <language>${LANGS[lang].htmlLang}</language>
    <atom:link href="${feedUrl(lang)}" rel="self" type="application/rss+xml"/>
${items.map((item) => `${item}\n`).join("")}  </channel>
</rss>
`;
}

/** The resume link of the default variant, with the same fallback as the page. */
function defaultResumeUrl(lang) {
  return getContent(lang).resumeUrls.default ?? getContent("en").resumeUrls.default;
}

/** The page of one language as Markdown, default variant, in the page's section order. */
export function renderPageMarkdown(lang) {
  const { ui, variants, content } = getContent(lang);
  const variant = variants.default;
  const { employer, employerLocation, roles } = content.experience;
  const list = (items) => items.map((item) => `- ${item}`).join("\n");

  return `# ${content.name}

${variant.headline}

${content.location}

## ${ui.about.heading}

${variant.intro}

${list(variant.highlights)}

### ${ui.about.contactHeading}

${content.name}, ${content.contactLocation}, [${LINKS.email}](mailto:${LINKS.email})

- [${ui.about.downloadResume}](${defaultResumeUrl(lang)})
- [LinkedIn](${LINKS.linkedin})
- [GitHub](${LINKS.github})

## ${ui.experience.heading}

**${employer}**, ${employerLocation}

${roles
  .map(
    (role) => `### ${role.title}

${role.dates}

${list(role.bullets)}`
  )
  .join("\n\n")}

## ${ui.skills.heading}

### ${ui.skills.coreHeading}

${list(content.coreSkills)}

### ${ui.skills.groupsHeading}

${list(content.skillGroups.map((group) => `**${group.label}**: ${group.items}`))}

## ${ui.education.heading}

### ${ui.education.education}

${list(
  content.education.map(
    (entry) =>
      `**${entry.school}**: ${entry.course}, ${entry.years}${entry.description ? `. ${entry.description}` : ""}`
  )
)}

### ${ui.education.certifications}

${list(content.certifications.map((cert) => `[${cert.title}](${cert.url}), ${cert.issuer}, ${cert.date}`))}

## ${ui.contact.heading}

${content.contactText}

- [${ui.contact.email}](mailto:${LINKS.email})
- [LinkedIn](${LINKS.linkedin})
`;
}

/** /llms.txt, in English, pointing at both Markdown copies and listing the English posts. */
export function renderLlmsTxt(posts = []) {
  const { meta, variants } = getContent("en");
  return `# ${getContent("en").content.name}

> ${meta.description}

${variants.default.headline}. ${variants.default.intro}

## CV page

- [English](${SITE_URL}/index.html.md): Markdown version of ${pageUrl("en")}
- [Português (Brasil)](${SITE_URL}/pt/index.html.md): versão Markdown de ${pageUrl("pt")}
${
  posts.length
    ? `
## Blog

${posts
  .map((post) => `- [${post.langs.en.title}](${SITE_URL}${pathOf("en", { type: "post", slug: post.slug })}): ${post.langs.en.summary}`)
  .join("\n")}
`
    : ""
}
## Profiles and resume

- [LinkedIn](${LINKS.linkedin})
- [GitHub](${LINKS.github})
- [Resume PDF](${defaultResumeUrl("en")})
`;
}
