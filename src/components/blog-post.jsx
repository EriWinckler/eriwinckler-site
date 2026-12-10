import { use } from "react";
import { POSTS } from "virtual:posts";
import { ContentContext } from "../content/context";
import { LANGS } from "../content/index";
import { blogPath, formatDate, postPath } from "../posts/pages";
import styles from "./blog-post.module.scss";

/**
 * One post: title (the page's only h1), date and reading time, the body, then the LinkedIn
 * discussion, the other language and the list. `html` is the body as rendered by src/posts/load.js
 * at build time, the same string on the server and the client.
 */
const BlogPost = ({ slug, html }) => {
  const { lang, ui } = use(ContentContext);
  const post = POSTS.find((entry) => entry.slug === slug);
  const { title, minutes } = post.langs[lang];
  const other = LANGS[lang].other;

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.info}>
        <time dateTime={post.date}>{formatDate(post.date, lang)}</time>
        <span aria-hidden="true"> • </span>
        {ui.blog.readingTime.replace("{minutes}", minutes)}
        {post.draft && (
          <>
            <span aria-hidden="true"> • </span>
            <strong>{ui.blog.draft}</strong>
          </>
        )}
      </p>
      <div className={styles.body} dangerouslySetInnerHTML={{ __html: html }} />
      <ul className={styles.after}>
        {post.linkedin && (
          <li>
            <a href={post.linkedin} target="_blank" rel="noopener noreferrer">
              {ui.blog.discuss}
            </a>
          </li>
        )}
        {post.langs[other] && (
          <li>
            <a href={postPath(other, slug)} hrefLang={LANGS[other].htmlLang}>
              {ui.blog.readInOther}
            </a>
          </li>
        )}
        <li>
          <a href={blogPath(lang)}>{ui.blog.allPosts}</a>
        </li>
      </ul>
    </div>
  );
};

export default BlogPost;
