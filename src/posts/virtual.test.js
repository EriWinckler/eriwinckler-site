import { POSTS, loadPostHtml } from "virtual:posts";
import { describe, expect, test } from "vitest";

// scripts/vite-posts.js in test mode: the fixtures, without drafts.
describe("virtual:posts", () => {
  test("lists the published fixtures, newest first, without bodies", () => {
    expect(POSTS.map((post) => post.slug)).toEqual([
      "fixture-english-only",
      "fixture-four",
      "fixture-three",
      "fixture-two",
      "fixture-one",
    ]);
    for (const post of POSTS) {
      for (const fields of Object.values(post.langs)) expect(fields).not.toHaveProperty("html");
    }
  });

  test("loadPostHtml gives a post's body in one language", async () => {
    expect(await loadPostHtml("fixture-three", "pt")).toContain("<h2>Uma seção</h2>");
    expect(await loadPostHtml("fixture-three", "en")).toContain("<h2>A section heading</h2>");
  });

  test.each([
    ["fixture-english-only", "pt"],
    ["fixture-draft", "en"],
    ["toString", "en"],
    ["../fixture-one", "en"],
  ])("loadPostHtml(%j, %j) rejects", async (slug, lang) => {
    await expect(loadPostHtml(slug, lang)).rejects.toThrow(/No post/);
  });
});
