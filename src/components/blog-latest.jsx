import { use } from "react";
import { POSTS } from "virtual:posts";
import { ContentContext } from "../content/context";
import { blogPath } from "../posts/pages";
import { PostItems } from "./blog-list";
import styles from "./blog-latest.module.scss";

/** The home page's section with the three newest posts. Not rendered when there are none. */
const BlogLatest = () => {
  const { lang, ui } = use(ContentContext);
  if (!POSTS.length) return null;
  return (
    <section id="blog" className="section section--surface">
      <div className="container">
        <h2 className="section-title">
          <span>{ui.blog.latestHeading}</span>
        </h2>
        <PostItems posts={POSTS.slice(0, 3)} level={3} />
        <p className={styles.more}>
          <a className="btn btn--dark" href={blogPath(lang)}>
            {ui.blog.seeAll}
          </a>
        </p>
      </div>
    </section>
  );
};

export default BlogLatest;
