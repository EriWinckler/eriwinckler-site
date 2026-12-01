import About from "./components/about";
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

const App = ({ lang = "en" }) => {
  const value = contentValue(lang);
  const variant = selectVariant(useSearch(), value.lang);

  return (
    <ContentContext value={value}>
      <a className="skip-link" href="#main">
        {value.ui.skipLink}
      </a>
      <Navigation />
      {/* One article holding the whole CV, hero included: reader views (Safari Reader, Firefox
          Reader View) show a single article, so this is what makes them show the full page. */}
      <main id="main">
        <article>
          <Header variant={variant} />
          <About variant={variant} />
          <Experience />
          <Skills />
          <Education />
          <Contact />
        </article>
      </main>
      <Footer />
    </ContentContext>
  );
};

export default App;
