import { use } from "react";
import { POSTS } from "virtual:posts";
import { ContentContext } from "../content/context";
import { LANGS } from "../content/index";
import { formatDate, postPath } from "../posts/pages";
import styles from "./blog-list.module.scss";

/**
 * Posts as a list: title, date and summary. On the Portuguese pages a post with no translation shows
 * its English title, labeled, and links to the English page. `level` is the title's heading level.
 */
export const PostItems = ({ posts, level }) => {
  const { lang, ui } = use(ContentContext);
  const Title = `h${level}`;
  return (
    <ul className={styles.posts}>
      {posts.map((post) => {
        const own = Boolean(post.langs[lang]);
        const shown = own ? lang : "en";
        const { title, summary } = post.langs[shown];
        const foreign = own ? {} : { lang: LANGS.en.htmlLang };
        return (
          <li key={post.slug} className={styles.post}>
            <Title className={styles.title} {...foreign}>
              <a href={postPath(shown, post.slug)} {...(own ? {} : { hrefLang: LANGS.en.htmlLang })}>
                {title}
              </a>
            </Title>
            <p className={styles.info}>
              <time dateTime={post.date}>{formatDate(post.date, lang)}</time>
              {!own && (
                <>
                  <span aria-hidden="true"> • </span>
                  {ui.blog.inEnglish}
                </>
              )}
              {post.draft && (
                <>
                  <span aria-hidden="true"> • </span>
                  <strong>{ui.blog.draft}</strong>
                </>
              )}
            </p>
            <p className={styles.summary} {...foreign}>
              {summary}
            </p>
          </li>
        );
      })}
    </ul>
  );
};

/** The blog list page (/blog/, /pt/blog/): every post, newest first. */
const BlogList = () => {
  const { ui } = use(ContentContext);
  return (
    <section className={`section ${styles.page}`}>
      <div className="container">
        <h1 className="section-title">
          <span>{ui.blog.heading}</span>
        </h1>
        {POSTS.length ? <PostItems posts={POSTS} level={2} /> : <p className={styles.none}>{ui.blog.empty}</p>}
      </div>
    </section>
  );
};

export default BlogList;
