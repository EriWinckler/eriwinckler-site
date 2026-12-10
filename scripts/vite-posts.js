// Vite plugin for the blog posts (src/posts/load.js reads them).
//   virtual:posts             POSTS: every post's metadata, newest first, no bodies (main bundle)
//                             loadPostHtml(slug, lang): a promise of that post's body HTML
//   virtual:post/<slug>/<lang>  one module per post and language holding its HTML (own chunk)
// Drafts are in only on the dev server. Tests read src/__fixtures__/posts/ instead of real posts.
// On the dev server, editing a post reloads the page.

import { resolve } from "node:path";
import { POSTS_DIR, loadPosts } from "../src/posts/load.js";

const LIST_ID = "virtual:posts";
const POST_PREFIX = "virtual:post/";
const FIXTURES_DIR = resolve(import.meta.dirname, "../src/__fixtures__/posts");

export default function posts() {
  let options;
  const read = () => loadPosts(options);

  return {
    name: "posts",
    configResolved({ command, mode }) {
      // Vitest runs with command "serve" and mode "test".
      options = {
        dir: mode === "test" ? FIXTURES_DIR : POSTS_DIR,
        includeDrafts: command === "serve" && mode !== "test",
      };
    },
    resolveId(id) {
      if (id === LIST_ID || id.startsWith(POST_PREFIX)) return `\0${id}`;
      return undefined;
    },
    load(id) {
      if (id === `\0${LIST_ID}`) {
        const all = read();
        const withoutHtml = (fields) => Object.fromEntries(Object.entries(fields).filter(([key]) => key !== "html"));
        const meta = all.map((post) => ({
          ...post,
          langs: Object.fromEntries(Object.entries(post.langs).map(([lang, fields]) => [lang, withoutHtml(fields)])),
        }));
        // A literal map of the modules that exist, so a draft left out of the build has no chunk.
        const loaders = all
          .flatMap((post) => Object.keys(post.langs).map((lang) => `${post.slug}:${lang}`))
          .map((key) => {
            const [slug, lang] = key.split(":");
            return `  ${JSON.stringify(key)}: () => import(${JSON.stringify(`${POST_PREFIX}${slug}/${lang}`)}),`;
          })
          .join("\n");
        return `export const POSTS = ${JSON.stringify(meta)};
const MODULES = {
${loaders}
};
export function loadPostHtml(slug, lang) {
  const key = slug + ":" + lang;
  if (!Object.hasOwn(MODULES, key)) return Promise.reject(new Error("No post " + key));
  return MODULES[key]().then((module) => module.default);
}
`;
      }
      if (id.startsWith(`\0${POST_PREFIX}`)) {
        const [slug, lang] = id.slice(POST_PREFIX.length + 1).split("/");
        const html = read().find((post) => post.slug === slug)?.langs[lang]?.html;
        if (html === undefined) throw new Error(`virtual:posts: no post ${slug} in ${lang}`);
        return `export default ${JSON.stringify(html)};`;
      }
      return undefined;
    },
    configureServer(server) {
      server.watcher.add(options.dir);
      server.watcher.on("all", (_event, file) => {
        if (!file.startsWith(options.dir) || !file.endsWith(".md")) return;
        for (const environment of Object.values(server.environments)) {
          const graph = environment.moduleGraph;
          for (const [id, module] of graph.idToModuleMap) {
            if (id.startsWith(`\0${LIST_ID}`) || id.startsWith(`\0${POST_PREFIX}`)) graph.invalidateModule(module);
          }
        }
        server.ws.send({ type: "full-reload" });
      });
    },
  };
}
