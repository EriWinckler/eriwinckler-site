import About from "./components/about";
import BlogLatest from "./components/blog-latest";
import BlogList from "./components/blog-list";
import BlogPost from "./components/blog-post";
import Contact from "./components/contact";
import Education from "./components/education";
import Experience from "./components/experience";
import Footer from "./components/footer";
import Header from "./components/header";
import Navigation from "./components/navigation";
import Skills from "./components/skills";
import { ContentContext, contentValue } from "./content/context";
import { selectVariant } from "./content/index";
import { useSearch } from "./hooks/useSearch";
import { HOME } from "./posts/pages";

/**
 * The whole page in "en" or "pt". `page` is { type: "home" }, { type: "blog" } or
 * { type: "post", slug, html } with the post body already loaded (src/main.jsx and
 * src/entry-server.jsx load it before rendering, so server and client render the same HTML).
 */
const App = ({ lang = "en", page = HOME }) => {
  const value = contentValue(lang);
  const variant = selectVariant(useSearch(), value.lang);

  return (
    <ContentContext value={value}>
      <a className="skip-link" href="#main">
        {value.ui.skipLink}
      </a>
      <Navigation page={page} />
      {/* One article holding the whole page, hero included: reader views (Safari Reader, Firefox
          Reader View) show a single article, so this is what makes them show the full page. */}
      <main id="main">
        <article>
          {page.type === "post" ? (
            <BlogPost slug={page.slug} html={page.html} />
          ) : page.type === "blog" ? (
            <BlogList />
          ) : (
            <>
              <Header variant={variant} />
              <About variant={variant} />
              <Experience />
              <Skills />
              <Education />
              <BlogLatest />
              <Contact />
            </>
          )}
        </article>
      </main>
      <Footer top={page.type === "home" ? "#home" : "#main"} />
    </ContentContext>
  );
};

export default App;
