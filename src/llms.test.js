import { expect, test } from "vitest";
import { renderLlmsTxt, renderPageMarkdown, renderSitemap } from "./llms.js";

// Reviewed output: any change to the copy or the format shows up here.
test("llms.txt", () => expect(renderLlmsTxt()).toMatchSnapshot());
test("English Markdown copy", () => expect(renderPageMarkdown("en")).toMatchSnapshot());
test("Portuguese Markdown copy", () => expect(renderPageMarkdown("pt")).toMatchSnapshot());
test("sitemap.xml", () => expect(renderSitemap()).toMatchSnapshot());
