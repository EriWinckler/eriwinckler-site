import { use } from "react";
import { ContentContext } from "../content/context";
import styles from "./education.module.scss";

const Education = () => {
  const { content, ui } = use(ContentContext);
  return (
    <section id="education" className="section">
      <div className="container">
        <h2 className="section-title">
          <span>{ui.education.heading}</span>
        </h2>

        <h3 className={styles.subheading}>{ui.education.education}</h3>
        <div className={styles.schools}>
          {content.education.map((entry) => (
            <div key={entry.school} className={styles.school}>
              <h4 className={styles.schoolName}>{entry.school}</h4>
              <p className={styles.info}>
                <em>{entry.course}</em>
                <span aria-hidden="true"> • </span>
                <span className={styles.years}>{entry.years}</span>
              </p>
              {entry.description && <p className={styles.description}>{entry.description}</p>}
            </div>
          ))}
        </div>

        <h3 className={styles.subheading}>{ui.education.certifications}</h3>
        <ul className={styles.certificates}>
          {content.certifications.map((cert) => (
            <li key={cert.url} className={styles.certificate}>
              <h4 className={styles.certificateTitle}>
                <a href={cert.url} target="_blank" rel="noopener noreferrer">
                  {cert.title}
                </a>
              </h4>
              <p>{cert.issuer}</p>
              <p className={styles.date}>{cert.date}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default Education;
