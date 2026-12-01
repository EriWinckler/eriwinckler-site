import { describe, expect, test } from "vitest";
import en from "./en.js";
import { getContent, selectVariant } from "./index.js";
import pt from "./pt.js";

const RESUME_URLS = en.resumeUrls;
const VARIANTS = en.variants;
const DEFAULT_URL = RESUME_URLS.default;

describe("selectVariant", () => {
  test.each([
    ["?cv=backend", "backend"],
    ["?cv=PLATFORM", "platform"],
    ["?cv=Platform&utm_source=linkedin", "platform"],
    ["?utm_source=x&cv=backend", "backend"],
  ])("%s gives the %s copy", (search, key) => {
    const variant = selectVariant(search);
    expect(variant.key).toBe(key);
    expect(variant.headline).toBe(VARIANTS[key].headline);
    expect(variant.intro).toBe(VARIANTS[key].intro);
    expect(variant.highlights).toEqual(VARIANTS[key].highlights);
  });

  test.each(["", "?cv=bogus", "?cv=", "?lang=pt", "?cv=__proto__", "?cv=constructor", "?cv=toString"])(
    "%j gives the default copy",
    (search) => {
      const variant = selectVariant(search);
      expect(variant.key).toBe("default");
      expect(variant.headline).toBe(VARIANTS.default.headline);
      expect(variant.resumeUrl).toBe(DEFAULT_URL);
    }
  );

  test("a variant without its own resume URL falls back to the default resume", () => {
    expect(selectVariant("?cv=backend", "en", { ...RESUME_URLS, backend: null }).resumeUrl).toBe(
      DEFAULT_URL
    );
  });

  test("a variant with its own resume URL uses it", () => {
    const urls = { ...RESUME_URLS, platform: "https://example.com/platform.pdf" };
    expect(selectVariant("?cv=platform", "en", urls).resumeUrl).toBe(
      "https://example.com/platform.pdf"
    );
  });

  test("Portuguese gives the Portuguese copy of the same variant", () => {
    const variant = selectVariant("?cv=platform", "pt");
    expect(variant.key).toBe("platform");
    expect(variant.headline).toBe(pt.variants.platform.headline);
    expect(variant.highlights).toEqual(pt.variants.platform.highlights);
  });

  describe("Portuguese resume links", () => {
    const PT_BACKEND = "https://example.com/pt-backend.pdf";
    const PT_PLATAFORMA = "https://example.com/pt-plataforma.pdf";

    test("use the Portuguese PDF of the variant when there is one", () => {
      const urls = { default: PT_BACKEND, backend: PT_BACKEND, platform: PT_PLATAFORMA };
      expect(selectVariant("", "pt", urls).resumeUrl).toBe(PT_BACKEND);
      expect(selectVariant("?cv=backend", "pt", urls).resumeUrl).toBe(PT_BACKEND);
      expect(selectVariant("?cv=platform", "pt", urls).resumeUrl).toBe(PT_PLATAFORMA);
    });

    test("fall back to the English PDF of the same variant, then to the English default", () => {
      const none = { default: null, backend: null, platform: null };
      expect(selectVariant("?cv=platform", "pt", none).resumeUrl).toBe(
        RESUME_URLS.platform ?? DEFAULT_URL
      );
      expect(selectVariant("", "pt", none).resumeUrl).toBe(DEFAULT_URL);
      expect(selectVariant("?cv=backend", "pt", none).resumeUrl).toBe(
        RESUME_URLS.backend ?? DEFAULT_URL
      );
    });

    test("never fall back to another Portuguese variant", () => {
      const onlyBackend = { default: PT_BACKEND, backend: PT_BACKEND, platform: null };
      expect(selectVariant("?cv=platform", "pt", onlyBackend).resumeUrl).not.toBe(PT_BACKEND);
    });
  });
});

describe("resume links in use", () => {
  // Each PDF's first page was checked against the variant's headline on 2026-11-30.
  test.each([
    ["en", "", "https://drive.google.com/file/d/1j88L68SdmxFCfw7gL0LCt7gj7YNQPZqP/view?usp=sharing"], // Eridan-Winckler.pdf
    ["en", "?cv=backend", "https://drive.google.com/file/d/1ICLV2JQ46BJtcwjN_wlRuDhHZn_C6lup/view?usp=share_link"], // Resume-Backend
    ["en", "?cv=platform", "https://drive.google.com/file/d/1a4X80ecEB3_nJ1TcXmPK3sFbYqJ00mQw/view?usp=share_link"], // Resume-Platform
    ["pt", "", "https://drive.google.com/file/d/1W8j3niRljmbwpr6A0XaRMXGexxY8BNGJ/view?usp=share_link"], // Curriculo-Backend
    ["pt", "?cv=backend", "https://drive.google.com/file/d/1W8j3niRljmbwpr6A0XaRMXGexxY8BNGJ/view?usp=share_link"], // Curriculo-Backend
    ["pt", "?cv=platform", "https://drive.google.com/file/d/1Ld2JWAVQvjYuGbpB3wwECLdvxotzVCHF/view?usp=share_link"], // Curriculo-Plataforma
  ])("%s %j links the right PDF", (lang, search, url) => {
    expect(selectVariant(search, lang).resumeUrl).toBe(url);
  });
});

describe("getContent", () => {
  test("gives Portuguese for pt and English for anything else", () => {
    expect(getContent("pt")).toBe(pt);
    expect(getContent("en")).toBe(en);
    expect(getContent("fr")).toBe(en);
    expect(getContent(undefined)).toBe(en);
  });
});

// Same keys and the same array lengths at every level, so both pages have the same structure.
function shape(value) {
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, shape(value[key])])
    );
  }
  return "leaf";
}

function strings(value) {
  if (typeof value === "string") return [value];
  if (value && typeof value === "object") return Object.values(value).flatMap(strings);
  return [];
}

describe("English and Portuguese copy", () => {
  test("have exactly the same structure", () => {
    expect(shape(pt)).toEqual(shape(en));
  });

  test.each([
    ["en", en],
    ["pt", pt],
  ])("%s has no em or en dashes and no empty strings", (_lang, copy) => {
    const all = strings(copy);
    expect(all.filter((text) => /[–—]/.test(text))).toEqual([]);
    expect(all.filter((text) => text.trim() === "")).toEqual([]);
  });

  test("keep the language-independent facts identical", () => {
    expect(pt.content.coreSkills).toEqual(en.content.coreSkills);
    expect(pt.content.certifications.map((c) => [c.title, c.url, c.issuer])).toEqual(
      en.content.certifications.map((c) => [c.title, c.url, c.issuer])
    );
    expect(pt.content.name).toBe(en.content.name);
    expect(pt.content.experience.employer).toBe(en.content.experience.employer);
    expect(pt.content.education.map((e) => [e.school, e.years])).toEqual(
      en.content.education.map((e) => [e.school, e.years])
    );
  });

  test("Portuguese never uses the terms the resumes ruled out", () => {
    const text = strings(pt).join("\n");
    expect(text).not.toMatch(/\bSRE\b/);
    expect(text).not.toMatch(/(Desenvolveu|Construiu|Desenvolvi|Construí) integra/);
    expect(text).not.toMatch(/\bcontainers\b/i);
    expect(text).not.toMatch(/dados mestres/);
  });
});
