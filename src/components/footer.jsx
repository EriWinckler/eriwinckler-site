import { use } from "react";
import { LINKS } from "../content/index";
import { ContentContext } from "../content/context";
import { ChevronUpIcon, GitHubIcon, LinkedInIcon } from "./icons";
import styles from "./footer.module.scss";

const Footer = () => {
  const { content, ui } = use(ContentContext);
  return (
    <footer className={styles.footer}>
      <a className={styles.top} href="#home" aria-label={ui.footer.backToTop}>
        <ChevronUpIcon size={26} />
      </a>
      <ul className={styles.social}>
        <li>
          <a href={LINKS.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
            <LinkedInIcon size={28} />
          </a>
        </li>
        <li>
          <a href={LINKS.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
            <GitHubIcon size={28} />
          </a>
        </li>
      </ul>
      <p>
        &copy; {__BUILD_YEAR__} {content.name}
      </p>
    </footer>
  );
};

export default Footer;
