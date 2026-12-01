// Generated text files for crawlers and AI assistants, built from the same copy as the page:
// /sitemap.xml, /llms.txt (https://llmstxt.org) and a Markdown copy of each language's page
// (/index.html.md, /pt/index.html.md). Only text that is on the visible page goes in them.
// Plain JS: imported by scripts/prerender.js and scripts/check-dist.js.

import { CONTENT_UPDATED, LANGS, LINKS, SITE_URL, getContent } from "./content/index.js";
import { pageUrl } from "./head.js";

const LANG_KEYS = Object.keys(LANGS);

/** sitemap.xml: one <url> per language, each listing every alternate (itself included). */
export function renderSitemap() {
  const alternates = [
    ...LANG_KEYS.map((lang) => [LANGS[lang].htmlLang, pageUrl(lang)]),
    ["x-default", pageUrl("en")],
  ]
    .map(
      ([hreflang, href]) =>
        `    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${href}"/>`
    )
    .join("\n");
  const urls = LANG_KEYS.map(
    (lang) => `  <url>
    <loc>${pageUrl(lang)}</loc>
    <lastmod>${CONTENT_UPDATED}</lastmod>
${alternates}
  </url>`
  ).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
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

/** /llms.txt, in English, pointing at both Markdown copies. */
export function renderLlmsTxt() {
  const { meta, variants } = getContent("en");
  return `# ${getContent("en").content.name}

> ${meta.description}

${variants.default.headline}. ${variants.default.intro}

## CV page

- [English](${SITE_URL}/index.html.md): Markdown version of ${pageUrl("en")}
- [Português (Brasil)](${SITE_URL}/pt/index.html.md): versão Markdown de ${pageUrl("pt")}

## Profiles and resume

- [LinkedIn](${LINKS.linkedin})
- [GitHub](${LINKS.github})
- [Resume PDF](${defaultResumeUrl("en")})
`;
}
