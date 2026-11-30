import { use } from "react";
import { LINKS } from "../content/index";
import { ContentContext } from "../content/context";
import me from "../images/me.jpg";
import { DownloadIcon, LinkedInIcon } from "./icons";
import styles from "./about.module.scss";

const About = ({ variant }) => {
  const { content, ui } = use(ContentContext);
  return (
    <section id="about" className="section section--surface">
      <div className={`container ${styles.about}`}>
        <img className={styles.photo} src={me} alt={ui.about.photoAlt} width="140" height="140" loading="lazy" />
        <h2 className={styles.heading}>{ui.about.heading}</h2>
        <p className={styles.intro}>{variant.intro}</p>
        <ul className={styles.highlights}>
          {variant.highlights.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>

        <h2 className={styles.heading}>{ui.about.contactHeading}</h2>
        <p className={styles.text}>
          {content.name}
          <br />
          {content.contactLocation}
          <br />
          <a href={`mailto:${LINKS.email}`}>{LINKS.email}</a>
        </p>

        <div className="button-row">
          <a className="btn btn--dark" href={variant.resumeUrl} target="_blank" rel="noopener noreferrer">
            <DownloadIcon />
            {ui.about.downloadResume}
          </a>
          <a className="btn btn--dark" href={LINKS.linkedin} target="_blank" rel="noopener noreferrer">
            <LinkedInIcon />
            LinkedIn
          </a>
        </div>
      </div>
    </section>
  );
};

export default About;
