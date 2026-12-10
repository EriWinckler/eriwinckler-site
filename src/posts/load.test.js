import { resolve } from "node:path";
import { describe, expect, test } from "vitest";
import { loadPosts, parseFrontMatter, parsePost } from "./load.js";

const FIXTURES = resolve(import.meta.dirname, "../__fixtures__/posts");
const FILE = "src/posts/example/en.md";

const post = (front, body = "A paragraph.\n") => `---\n${front}\n---\n\n${body}`;
const VALID = "title: A Title\ndate: 2026-12-16\nsummary: A summary.";

describe("parsePost", () => {
  test("parses the front matter and renders the body", () => {
    const result = parsePost(
      post(
        `${VALID}\nupdated: 2026-12-20\nlinkedin: https://www.linkedin.com/posts/x`,
        "Some **bold** text, [a page](/blog/) and [a site](https://example.com/).\n\n## A heading\n\n```\n/plugin install a --b c\n```\n"
      ),
      FILE
    );
    expect(result).toMatchObject({
      title: "A Title",
      date: "2026-12-16",
      summary: "A summary.",
      updated: "2026-12-20",
      linkedin: "https://www.linkedin.com/posts/x",
      draft: false,
      minutes: 1,
    });
    expect(result.html).toContain("<strong>bold</strong>");
    expect(result.html).toContain("<h2>A heading</h2>");
    expect(result.html).toContain("<pre><code>/plugin install a --b c\n</code></pre>");
    // External links get rel; links on this site do not.
    expect(result.html).toContain('<a rel="noopener noreferrer" href="https://example.com/">a site</a>');
    expect(result.html).toContain('<a href="/blog/">a page</a>');
  });

  test("a bare URL becomes an external link", () => {
    expect(parsePost(post(VALID, "Code: https://github.com/a/b\n"), FILE).html).toContain(
      '<a rel="noopener noreferrer" href="https://github.com/a/b">https://github.com/a/b</a>'
    );
  });

  test("draft: true marks a draft", () => {
    expect(parsePost(post(`${VALID}\ndraft: true`), FILE).draft).toBe(true);
  });

  test("reading time is words / 200, rounded up, at least 1", () => {
    const words = (n) => `${Array.from({ length: n }, () => "word").join(" ")}\n`;
    expect(parsePost(post(VALID, words(3)), FILE)).toMatchObject({ words: 3, minutes: 1 });
    expect(parsePost(post(VALID, words(200)), FILE).minutes).toBe(1);
    expect(parsePost(post(VALID, words(201)), FILE).minutes).toBe(2);
  });

  // Each failure names the file, so the build error says which post to fix.
  test.each([
    ["no front matter", "Just a body.\n", /must start with a front matter block/],
    ["an unknown key", post(`${VALID}\ntags: ai`), /unknown front matter key "tags"/],
    ["a misspelled key", post("titel: A Title\ndate: 2026-12-16\nsummary: A summary."), /unknown front matter key "titel"/],
    ["a missing title", post("date: 2026-12-16\nsummary: A summary."), /"title" is missing/],
    ["a missing summary", post("title: A Title\ndate: 2026-12-16"), /"summary" is missing/],
    ["a missing date", post("title: A Title\nsummary: A summary."), /"date" is missing/],
    ["a bad date", post("title: A Title\ndate: 16/12/2026\nsummary: A summary."), /date "16\/12\/2026" is not a YYYY-MM-DD date/],
    ["an impossible date", post("title: A Title\ndate: 2026-02-30\nsummary: A summary."), /not a YYYY-MM-DD date/],
    ["a bad updated date", post(`${VALID}\nupdated: soon`), /updated "soon"/],
    ["a draft value other than true", post(`${VALID}\ndraft: yes`), /draft must be "true"/],
    ["a linkedin value that is not https", post(`${VALID}\nlinkedin: http://x.com/a`), /linkedin must be an https URL/],
    ["a duplicate key", post(`${VALID}\ntitle: Again`), /"title" appears twice/],
    ["a line that is not key: value", post(`${VALID}\njust words`), /not "key: value"/],
    ["an empty body", post(VALID, "\n"), /body is empty/],
    ["an H1 in the body", post(VALID, "# Title again\n\nText.\n"), /en\.md: line 7 is an H1/],
    ["an underlined H1 in the body", post(VALID, "Title again\n===\n\nText.\n"), /the body has an H1/],
    ["the private notes marker", post(VALID, "Text.\n\n## Publishing notes (not part of the post)\n"), /contains "Publishing notes"/],
    ["the private notes heading", post(VALID, "Text.\n\n# Publishing notes\n"), /Publishing notes/],
    ["an em dash in the body", post(VALID, "One — two.\n"), /em or en dash in the body/],
    ["an en dash in the title", post("title: A – B\ndate: 2026-12-16\nsummary: A summary."), /em or en dash in the title/],
    ["an em dash in the summary", post("title: A\ndate: 2026-12-16\nsummary: A — B."), /em or en dash in the summary/],
    ["a script block", post(VALID, "Text.\n\n<script>alert(1)</script>\n"), /raw HTML is not allowed/],
    ["an inline script tag", post(VALID, "Text <script>alert(1)</script> here.\n"), /raw HTML is not allowed/],
    ["an iframe", post(VALID, '<iframe src="https://example.com"></iframe>\n'), /raw HTML is not allowed/],
    ["any other raw HTML", post(VALID, "Some <b>bold</b>.\n"), /raw HTML is not allowed/],
    ["a javascript: link", post(VALID, "[click](javascript:alert(1))\n"), /link "javascript:alert\(1\)"/],
  ])("%s fails with the file path", (_, text, message) => {
    expect(() => parsePost(text, FILE)).toThrow(message);
    expect(() => parsePost(text, FILE)).toThrow(FILE);
  });

  test("pt.md takes only title, date and summary", () => {
    expect(() => parsePost(post(`${VALID}\ndraft: true`), "src/posts/x/pt.md", "pt")).toThrow(
      /src\/posts\/x\/pt\.md: front matter key "draft" belongs in en\.md/
    );
    expect(parsePost(post(VALID), "src/posts/x/pt.md", "pt").title).toBe("A Title");
  });

  test("code may show an HTML tag as text", () => {
    expect(parsePost(post(VALID, "Never use `<script>` here.\n"), FILE).html).toContain("<code>&lt;script&gt;</code>");
  });
});

describe("parseFrontMatter", () => {
  test("splits on the first colon, so values may hold colons", () => {
    const { data, body } = parseFrontMatter(post("title: Why: a question\nlinkedin: https://x.com/a:b"), FILE);
    expect(data).toEqual({ title: "Why: a question", linkedin: "https://x.com/a:b" });
    expect(body).toBe("\nA paragraph.\n");
  });

  test("accepts Windows line endings", () => {
    expect(parseFrontMatter("---\r\ntitle: A\r\n---\r\nBody\r\n", FILE).data).toEqual({ title: "A" });
  });
});

describe("loadPosts (fixtures)", () => {
  test("published posts, newest first, drafts left out", () => {
    const posts = loadPosts({ dir: FIXTURES });
    expect(posts.map((p) => p.slug)).toEqual([
      "fixture-english-only",
      "fixture-four",
      "fixture-three",
      "fixture-two",
      "fixture-one",
    ]);
    expect(posts.every((p) => !p.draft)).toBe(true);
  });

  test("includeDrafts adds the draft, marked", () => {
    const posts = loadPosts({ dir: FIXTURES, includeDrafts: true });
    expect(posts[0]).toMatchObject({ slug: "fixture-draft", draft: true });
    expect(posts).toHaveLength(6);
  });

  test("an English-only post has no pt", () => {
    const only = loadPosts({ dir: FIXTURES }).find((p) => p.slug === "fixture-english-only");
    expect(Object.keys(only.langs)).toEqual(["en"]);
  });

  test("a bilingual post carries both languages and the post-level fields", () => {
    const three = loadPosts({ dir: FIXTURES }).find((p) => p.slug === "fixture-three");
    expect(Object.keys(three.langs)).toEqual(["en", "pt"]);
    expect(three).toMatchObject({
      date: "2026-03-10",
      linkedin: "https://www.linkedin.com/feed/update/urn:li:activity:1/",
      langs: { en: { title: "Fixture Post Three" }, pt: { title: "Post de teste três" } },
    });
    expect(three.langs.pt.html).toContain("<h2>Uma seção</h2>");
    expect(Object.keys(three.langs.en).sort()).toEqual(["html", "minutes", "summary", "title", "words"]);
  });

  test("the real posts folder loads (build input)", () => {
    expect(() => loadPosts()).not.toThrow();
    expect(() => loadPosts({ includeDrafts: true })).not.toThrow();
  });
});

describe("TL;DR box", () => {
  const post = (body) => `---\ntitle: T\ndate: 2026-12-16\nsummary: S\n---\n\n${body}`;

  test("wraps a leading ## TL;DR heading and its list in a section", () => {
    const { html } = parsePost(post("## TL;DR\n\n- one\n- two\n\nThe text.\n\n## Next\n\nMore."), "en.md");
    expect(html.startsWith('<section class="tldr"><h2>TL;DR</h2>')).toBe(true);
    const box = html.slice(0, html.indexOf("</section>"));
    expect(box).toContain("<li>one</li>");
    expect(box).not.toContain("The text.");
    expect(html).toContain("<p>The text.</p>");
    expect(html).toContain("<h2>Next</h2>");
  });

  test("leaves a post without a leading TL;DR as plain Markdown", () => {
    const { html } = parsePost(post("Intro.\n\n## TL;DR\n\n- late"), "en.md");
    expect(html).not.toContain("tldr");
  });
});
