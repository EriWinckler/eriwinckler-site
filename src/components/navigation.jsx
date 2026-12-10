import { use, useEffect, useRef, useState } from "react";
import { POSTS } from "virtual:posts";
import { LANGS } from "../content/index";
import { ContentContext } from "../content/context";
import { useSearch } from "../hooks/useSearch";
import { HOME, blogPath, postPath } from "../posts/pages";
import logo from "../images/logo.svg";
import { BrazilFlag, CloseIcon, MenuIcon, UsFlag } from "./icons";
import styles from "./navigation.module.scss";

// [section id, nav label key], in page order. The contact section's id is "get-in-touch" (see
// contact.jsx). "blog" is not a section link: it always goes to the blog list, and only shows when
// there are posts.
const SECTIONS = [
  ["about", "about"],
  ["experience", "experience"],
  ["skills", "skills"],
  ["education", "education"],
  ["blog", "blog"],
  ["get-in-touch", "contact"],
];

/** Where the language link goes: the same page in the other language, or its blog list. */
function otherLanguageHref(page, otherLang, search) {
  if (page.type === "home") return LANGS[otherLang].path + search;
  const post = page.type === "post" ? POSTS.find((entry) => entry.slug === page.slug) : undefined;
  return post?.langs[otherLang] ? postPath(otherLang, page.slug) : blogPath(otherLang);
}

const Navigation = ({ page = HOME }) => {
  const { lang, ui } = use(ContentContext);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef(null);
  const otherLang = LANGS[lang].other;
  const other = LANGS[otherLang];
  // The prerendered link has no query; after hydration it keeps ?cv= when switching language. Only
  // the home page has variants, so blog pages never carry it.
  const search = useSearch();
  // The section anchors exist only on the home page; elsewhere the links lead back to it.
  const home = page.type === "home" ? "" : LANGS[lang].path;
  const links = SECTIONS.filter(([id]) => id !== "blog" || POSTS.length > 0).map(([id, label]) => [
    id === "blog" ? blogPath(lang) : `${home}#${id}`,
    label,
  ]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <nav className={styles.nav} aria-label={ui.nav.label}>
      <div className={styles.inner}>
        <a href={home || "#home"} className={styles.brand}>
          <img src={logo} alt={ui.nav.logoAlt} width="40" height="40" />
        </a>
        <button
          ref={toggleRef}
          type="button"
          className={styles.toggle}
          aria-expanded={open}
          aria-controls="nav-menu"
          aria-label={ui.nav.menu}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <CloseIcon size={24} /> : <MenuIcon size={24} />}
        </button>
        <ul id="nav-menu" className={styles.menu} data-open={open}>
          {links.map(([href, label]) => (
            <li key={label}>
              <a href={href} onClick={() => setOpen(false)}>
                {ui.nav.links[label]}
              </a>
            </li>
          ))}
        </ul>
        {/* Outside the collapsible list, so it shows at every width. */}
        <a
          className={styles.language}
          href={otherLanguageHref(page, otherLang, search)}
          hrefLang={other.htmlLang}
          lang={other.htmlLang}
          // Starts with the visible code, so voice control users can say what they see (WCAG 2.5.3).
          aria-label={`${ui.nav.switchCode}, ${ui.nav.switchLanguage}`}
          title={ui.nav.switchLanguage}
        >
          {other.htmlLang === "pt-BR" ? <BrazilFlag /> : <UsFlag />}
          {ui.nav.switchCode}
        </a>
      </div>
    </nav>
  );
};

export default Navigation;
