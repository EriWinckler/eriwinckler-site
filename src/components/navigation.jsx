import { use, useEffect, useRef, useState } from "react";
import { LANGS } from "../content/index";
import { ContentContext } from "../content/context";
import { useSearch } from "../hooks/useSearch";
import logo from "../images/icon-48x48.png";
import { BrazilFlag, CloseIcon, MenuIcon, UsFlag } from "./icons";
import styles from "./navigation.module.scss";

// [section id, nav label key]. The contact section's id is "get-in-touch" (see contact.jsx).
const SECTIONS = [
  ["about", "about"],
  ["experience", "experience"],
  ["skills", "skills"],
  ["education", "education"],
  ["get-in-touch", "contact"],
];

const Navigation = () => {
  const { lang, ui } = use(ContentContext);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef(null);
  const other = LANGS[LANGS[lang].other];
  // The prerendered link has no query; after hydration it keeps ?cv= when switching language.
  const search = useSearch();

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
        <a href="#home" className={styles.brand}>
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
          {SECTIONS.map(([id, label]) => (
            <li key={id}>
              <a href={`#${id}`} onClick={() => setOpen(false)}>
                {ui.nav.links[label]}
              </a>
            </li>
          ))}
        </ul>
        {/* Outside the collapsible list, so it shows at every width. */}
        <a
          className={styles.language}
          href={other.path + search}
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
