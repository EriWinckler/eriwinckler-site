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
        <dl className={styles.groups}>
          {content.skillGroups.map(({ label, items }) => (
            <div key={label} className={styles.group}>
              <dt>{label}</dt>
              <dd>{items}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};

export default Skills;
