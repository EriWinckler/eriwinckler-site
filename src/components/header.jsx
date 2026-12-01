import { NebulaParticles } from "nebula-particles/react";
import { Component, use } from "react";
import { LINKS } from "../content/index";
import { ContentContext } from "../content/context";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { ChevronDownIcon, DownloadIcon, GitHubIcon, LinkedInIcon } from "./icons";
import styles from "./header.module.scss";

// The page is prerendered, so an error thrown while the animation mounts would make React remove
// the whole visible CV. This boundary limits the damage to the decorative canvas (React still logs
// the error to the console).
class AnimationBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const Header = ({ variant }) => {
  const { content, ui } = use(ContentContext);
  const reducedMotion = usePrefersReducedMotion();

  return (
    <header id="home" className={styles.hero}>
      <div className={styles.banner}>
        <h1 className={styles.name}>{content.name}</h1>
        <hr className={styles.rule} />
        <p className={styles.headline}>{variant.headline}</p>
        <p className={styles.location}>{content.location}</p>
        <div className="button-row">
          <a className="btn btn--primary" href={variant.resumeUrl} target="_blank" rel="noopener noreferrer">
            <DownloadIcon />
            {ui.header.resume}
          </a>
          <a className="btn btn--light" href={LINKS.linkedin} target="_blank" rel="noopener noreferrer">
            <LinkedInIcon />
            LinkedIn
          </a>
          <a className="btn btn--light" href={LINKS.github} target="_blank" rel="noopener noreferrer">
            <GitHubIcon />
            GitHub
          </a>
        </div>
      </div>
      <a className={styles.scrolldown} href="#about" aria-label={ui.header.scrollDown}>
        <ChevronDownIcon size={28} />
      </a>
      {/* The package scales the particle count to the canvas area (150 at 1280x900 and above,
          never below 30), so phones are not buried. */}
      {!reducedMotion && (
        <AnimationBoundary>
          <NebulaParticles />
        </AnimationBoundary>
      )}
    </header>
  );
};

export default Header;
