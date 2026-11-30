import { describe, expect, test } from "vitest";
import { getContent } from "./content/index.js";
import { renderHead } from "./head.js";

const jsonLd = (head) =>
  JSON.parse(head.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
const types = (data) => data["@graph"].map((node) => node["@type"]);

describe("renderHead", () => {
  test("Portuguese page: its own canonical, locale and preview card", () => {
    const head = renderHead("pt");
    expect(head).toContain('<link rel="canonical" href="https://eriwinckler.netlify.app/pt/" />');
    expect(head).toContain('<meta property="og:locale" content="pt_BR" />');
    expect(head).toContain('<meta property="og:locale:alternate" content="en_US" />');
    expect(head).toContain('<meta property="og:image" content="https://eriwinckler.netlify.app/og-image-pt.png" />');
    expect(head).toContain('<link rel="alternate" type="text/markdown" href="/pt/index.html.md" />');
    expect(head).toContain(`<title>${getContent("pt").meta.title}</title>`);
  });

  test.each(["en", "pt"])("%s lists all three hreflang alternates", (lang) => {
    const head = renderHead(lang);
    expect(head.match(/hreflang=/g)).toHaveLength(3);
    expect(head).toContain('hreflang="en" href="https://eriwinckler.netlify.app/"');
    expect(head).toContain('hreflang="pt-BR" href="https://eriwinckler.netlify.app/pt/"');
    expect(head).toContain('hreflang="x-default" href="https://eriwinckler.netlify.app/"');
  });

  test("escapes attribute values", () => {
    expect(renderHead("en")).toContain(
      '<meta property="og:image:alt" content="Eridan Winckler, Backend &amp; Platform Engineer" />'
    );
  });

  test("JSON-LD: ProfilePage + Person (+ WebSite on English only), Person without inLanguage", () => {
    const en = jsonLd(renderHead("en", { image: "https://eriwinckler.netlify.app/assets/me.jpg" }));
    const pt = jsonLd(renderHead("pt"));
    expect(types(en)).toEqual(["ProfilePage", "Person", "WebSite"]);
    expect(types(pt)).toEqual(["ProfilePage", "Person"]);
    expect(en["@graph"][0].inLanguage).toBe("en");
    expect(pt["@graph"][0].inLanguage).toBe("pt-BR");
    for (const data of [en, pt]) {
      const person = data["@graph"][1];
      expect(person).not.toHaveProperty("inLanguage");
      expect(person["@id"]).toBe("https://eriwinckler.netlify.app/#person");
      expect(data["@graph"][0].mainEntity["@id"]).toBe(person["@id"]);
    }
    expect(en["@graph"][1].image).toBe("https://eriwinckler.netlify.app/assets/me.jpg");
    expect(pt["@graph"][1]).not.toHaveProperty("image");
    expect(pt["@graph"][1].jobTitle).toBe("Engenheiro de Software");
  });

  test("JSON-LD cannot close its <script> early", () => {
    expect(renderHead("en").match(/<\/script>/g)).toHaveLength(1);
  });
});
