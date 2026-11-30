import { use, useEffect, useRef, useState } from "react";
import { ContentContext } from "../content/context";
import styles from "./skills.module.scss";

// "Programação" -> "programacao": ASCII ids, accents stripped.
const slug = (text) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");

const Skills = () => {
  const { content, ui } = use(ContentContext);
  const barsRef = useRef(null);
  // Bars start empty and fill once they scroll into view. The prerendered HTML has them empty too
  // (so hydration matches); without JavaScript the stylesheet shows them full.
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (inView) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(barsRef.current);
    return () => observer.disconnect();
  }, [inView]);

  return (
    <section id="skills" className="section section--surface">
      <div className={`container ${styles.skills}`}>
        <h2 className="section-title">
          <span>{ui.skills.heading}</span>
        </h2>
        <ul ref={barsRef} className={styles.bars} data-in-view={inView}>
          {content.skillBars.map(({ label, value }) => {
            const id = `skill-${slug(label)}`;
            return (
              <li key={label}>
                <span id={id} className={styles.label}>
                  {label}
                </span>
                <span
                  className={styles.track}
                  role="meter"
                  aria-labelledby={id}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={value}
                >
                  <span className={styles.fill} style={{ "--value": `${value}%` }} />
                </span>
              </li>
            );
          })}
        </ul>

        <h3 className={styles.groupsTitle}>{ui.skills.groupsHeading}</h3>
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
