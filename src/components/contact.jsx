import { use } from "react";
import { LINKS } from "../content/index";
import { ContentContext } from "../content/context";
import { LinkedInIcon, MailIcon } from "./icons";
import styles from "./contact.module.scss";

const Contact = () => {
  const { content, ui } = use(ContentContext);
  return (
    // The id avoids the word "contact": Safari Reader and Firefox Reader View drop blocks whose id or
    // class contains it. The nav links here with #get-in-touch.
    <section id="get-in-touch" className={styles.contact}>
      <div className="container">
        <h2 className={`section-title ${styles.title}`}>
          <span>{ui.contact.heading}</span>
        </h2>
        <p className={styles.text}>{content.contactText}</p>
        <div className="button-row">
          <a className={`btn ${styles.button}`} href={`mailto:${LINKS.email}`}>
            <MailIcon />
            {ui.contact.email}
          </a>
          <a
            className={`btn ${styles.button}`}
            href={LINKS.linkedin}
            target="_blank"
            rel="noopener noreferrer"
          >
            <LinkedInIcon />
            LinkedIn
          </a>
        </div>
      </div>
    </section>
  );
};

export default Contact;
