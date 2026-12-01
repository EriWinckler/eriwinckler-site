// Inline SVG icons. Sources and licenses:
// - GitHub: Simple Icons (https://simpleicons.org), CC0 1.0.
// - LinkedIn ("linkedin-in"): Font Awesome Free 7.3.1 by @fontawesome, https://fontawesome.com,
//   icons licensed CC BY 4.0 (https://fontawesome.com/license/free).
// - Download, Mail, ChevronDown, ChevronUp, Menu, X, Pause, Play: Lucide (https://lucide.dev), ISC License.
// - Brazil and US flags: simplified drawings of the national flags (public designs), made for this site.
// Every icon is decorative: the link or button that holds it carries the accessible name.

const decorative = { "aria-hidden": "true", focusable: "false" };

const Stroke = ({ children, size = 20 }) => (
  <svg
    {...decorative}
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {children}
  </svg>
);

export const GitHubIcon = ({ size = 20 }) => (
  <svg {...decorative} width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
  </svg>
);

export const LinkedInIcon = ({ size = 20 }) => (
  <svg {...decorative} width={size} height={size} viewBox="0 0 448 512" fill="currentColor">
    <path d="M100.3 448l-92.9 0 0-299.1 92.9 0 0 299.1zM53.8 108.1C24.1 108.1 0 83.5 0 53.8 0 39.5 5.7 25.9 15.8 15.8s23.8-15.8 38-15.8 27.9 5.7 38 15.8 15.8 23.8 15.8 38c0 29.7-24.1 54.3-53.8 54.3zM447.9 448l-92.7 0 0-145.6c0-34.7-.7-79.2-48.3-79.2-48.3 0-55.7 37.7-55.7 76.7l0 148.1-92.8 0 0-299.1 89.1 0 0 40.8 1.3 0c12.4-23.5 42.7-48.3 87.9-48.3 94 0 111.3 61.9 111.3 142.3l0 164.3-.1 0z" />
  </svg>
);

export const DownloadIcon = (props) => (
  <Stroke {...props}>
    <path d="M12 15V3" />
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <path d="m7 10 5 5 5-5" />
  </Stroke>
);

export const MailIcon = (props) => (
  <Stroke {...props}>
    <path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" />
    <rect x="2" y="4" width="20" height="16" rx="2" />
  </Stroke>
);

export const ChevronDownIcon = (props) => (
  <Stroke {...props}>
    <path d="m6 9 6 6 6-6" />
  </Stroke>
);

export const ChevronUpIcon = (props) => (
  <Stroke {...props}>
    <path d="m18 15-6-6-6 6" />
  </Stroke>
);

export const PauseIcon = (props) => (
  <Stroke {...props}>
    <rect x="14" y="3" width="5" height="18" rx="1" />
    <rect x="5" y="3" width="5" height="18" rx="1" />
  </Stroke>
);

export const PlayIcon = (props) => (
  <Stroke {...props}>
    <path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" />
  </Stroke>
);

export const MenuIcon = (props) => (
  <Stroke {...props}>
    <path d="M4 5h16" />
    <path d="M4 12h16" />
    <path d="M4 19h16" />
  </Stroke>
);

export const CloseIcon = (props) => (
  <Stroke {...props}>
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </Stroke>
);

// Flags for the language link, 20x14 (simplified: no stars or motto at this size). Decorative: the
// link's aria-label names the language.
export const BrazilFlag = () => (
  <svg {...decorative} width="20" height="14" viewBox="0 0 20 14">
    <rect width="20" height="14" fill="#009c3b" />
    <path d="M10 1.6 18.4 7 10 12.4 1.6 7Z" fill="#ffdf00" />
    <circle cx="10" cy="7" r="3.4" fill="#002776" />
  </svg>
);

export const UsFlag = () => (
  <svg {...decorative} width="20" height="14" viewBox="0 0 20 13">
    <rect width="20" height="13" fill="#fff" />
    {[0, 2, 4, 6, 8, 10, 12].map((y) => (
      <rect key={y} y={y} width="20" height="1" fill="#b22234" />
    ))}
    <rect width="8" height="7" fill="#3c3b6e" />
  </svg>
);
