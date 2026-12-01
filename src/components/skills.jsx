import { use } from "react";
import { ContentContext } from "../content/context";
import styles from "./skills.module.scss";

const Skills = () => {
  const { content, ui } = use(ContentContext);

  return (
    <section id="skills" className="section section--surface">
      <div className={`container ${styles.skills}`}>
        <h2 className="section-title">
          <span>{ui.skills.heading}</span>
        </h2>

        <h3 className={styles.subheading}>{ui.skills.coreHeading}</h3>
        <ul className={styles.core}>
          {content.coreSkills.map((skill) => (
            <li key={skill}>{skill}</li>
          ))}
        </ul>

        <h3 className={`${styles.subheading} ${styles.groupsTitle}`}>{ui.skills.groupsHeading}</h3>
        {/* A list, not a <dl>: Chrome's Reading mode only keeps headings, paragraphs and list
            items, so description-list text would vanish from it. */}
        <ul className={styles.groups}>
          {content.skillGroups.map(({ label, items }) => (
            <li key={label} className={styles.group}>
              <strong>{label}</strong> <span>{items}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default Skills;
