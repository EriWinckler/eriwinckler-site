import en from "./en.js";
import pt from "./pt.js";

export const SITE_URL = "https://eriwinckler.netlify.app";

// Day of the last change to the copy in src/content/*.js. Feeds the sitemap <lastmod> and the
// JSON-LD dateModified; bump it whenever the copy changes (npm run check:dist fails if it is older
// than the last commit touching src/content).
export const CONTENT_UPDATED = "2026-12-01";

export const LINKS = {
  linkedin: "https://www.linkedin.com/in/eridan-winckler",
  github: "https://github.com/EriWinckler",
  email: "efwinckler@gmail.com",
};

// Per-language page settings. `other` is the language the switch links to.
export const LANGS = {
  en: { htmlLang: "en", path: "/", ogLocale: "en_US", ogImage: "/og-image.png", other: "pt" },
  pt: { htmlLang: "pt-BR", path: "/pt/", ogLocale: "pt_BR", ogImage: "/og-image-pt.png", other: "en" },
};

const CONTENT = { en, pt };

/** The copy for a language key ("en" or "pt"); anything else gives English. */
export function getContent(lang) {
  return CONTENT[lang] ?? en;
}

const VARIANT_KEYS = ["backend", "platform"];

/**
 * Picks the copy for a ?cv= link parameter. Only whitelisted keys are honored; anything else,
 * including a missing parameter, gives the default. The parameter value is never rendered.
 * A variant without its own resume URL falls back to its language's default; a Portuguese one
 * falls back to the English resume of the same variant, then to the English default.
 */
export function selectVariant(search, lang = "en", urls = getContent(lang).resumeUrls) {
  const requested = new URLSearchParams(search).get("cv")?.trim().toLowerCase();
  const key = VARIANT_KEYS.includes(requested) ? requested : "default";
  const resumeUrl =
    lang === "pt"
      ? (urls[key] ?? en.resumeUrls[key] ?? en.resumeUrls.default)
      : (urls[key] ?? urls.default);
  return { key, ...getContent(lang).variants[key], resumeUrl };
}
