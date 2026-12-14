type P = { className?: string };
const s = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

/** CV Tweak mark: a resume page with three fine faders (dot knobs rising left to right) and a gold shortlist ribbon. */
export const Logo = (p: P) => (
  <svg viewBox="12 6 40 52" aria-hidden="true" {...p}>
    <defs>
      <mask id="cvt-faders" maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64">
        <rect width="64" height="64" fill="#fff" />
        <rect x="21.1" y="25" width="1.8" height="23" rx=".9" fill="#000" /><rect x="31.1" y="25" width="1.8" height="23" rx=".9" fill="#000" /><rect x="41.1" y="25" width="1.8" height="23" rx=".9" fill="#000" />
        <circle cx="22" cy="43" r="3.3" fill="#000" /><circle cx="32" cy="37" r="3.3" fill="#000" /><circle cx="42" cy="31" r="3.3" fill="#000" />
      </mask>
    </defs>
    <rect x="12" y="6" width="40" height="52" rx="7" fill="#2B1A3F" mask="url(#cvt-faders)" />
    <path d="M39 6h6v10l-3-2.4-3 2.4z" fill="#D4AE5E" />
  </svg>
);
/** "cvtweak" wordmark (Satoshi Bold + Black, outlined, hand-kerned). Height = top of the "k" to the baseline,
 *  which matches the mark's height, so the two sit on one baseline. "cv" uses --brand-soft, "tweak" currentColor. */
export const Wordmark = (p: P) => (
  <svg viewBox="0 0 382.6 75.4" role="img" aria-label="CV Tweak" {...p}>
    <path fill="var(--brand-soft, #7A6A8F)" d="M0 50.6C0 66.3 9.8 76.7 24.8 76.7C37.7 76.7 47.3 68.8 48.8 57.3L36.5 57.3C35.2 62.7 30.9 65.7 24.8 65.7C17 65.7 12.2 59.9 12.2 50.6C12.2 41.3 17.4 35.4 25.2 35.4C31 35.4 35.1 38.3 36.5 43.9L48.7 43.9C47.4 32 38.2 24.5 24.7 24.5C10.1 24.5 0 35.3 0 50.6ZM68.8 75.4L80.8 75.4L101.4 26L88.8 26L79.8 48.7C77.7 54.1 75.9 59.3 75.2 62.4C74.6 59.7 72.9 54.6 70.8 48.7L62.2 26L49.2 26Z" />
    <path fill="currentColor" d="M133.1 75.4L133.1 38.2L142.6 38.2L142.6 25.4L133.1 25.4L133.1 9.9L117.7 9.9L117.7 25.4L108.2 25.4L108.2 38.2L117.7 38.2L117.7 75.4ZM156.6 75.4L171.6 75.4L176.4 59.8C179.6 49.3 180.5 45.4 180.9 43.3C181.2 45.4 182.5 51.3 185 59.5L189.8 75.4L204.1 75.4L221.6 25.4L205.3 25.4L200.5 41.7C200 43.5 197.6 52.3 197 55.9C196.5 52.7 194.1 43.4 193.6 41.7L188.9 25.4L173.1 25.4L168 41.7C165.8 48.7 165.3 50.6 164.4 55.9C163.6 50.9 162.5 46 161.3 41.7L156.7 25.4L140.5 25.4ZM246.5 76.7C260.2 76.7 270.1 69.6 271.9 58.5L257.8 58.5C256.7 62.1 252.6 64.2 246.8 64.2C240 64.2 236.3 61.1 235.4 54.5L271.7 54.3L271.7 50.4C271.7 34.1 261.9 23.8 246.2 23.8C231.1 23.8 220.6 34.7 220.6 50.3C220.6 65.7 231.4 76.7 246.5 76.7ZM246.3 36.3C252.5 36.3 256.4 39.7 256.4 45L235.6 45C236.8 39.0 240.2 36.3 246.3 36.3ZM293 76.7C300.5 76.7 307.1 73.4 308.7 68.8L309.7 75.4L323.3 75.4L323.3 46.2C323.3 31.9 315.1 23.8 300.6 23.8C286.3 23.8 277 31.2 277 42.5L289.8 42.5C289.8 38.0 293.3 35.5 299.8 35.5C305.3 35.5 308.3 38.1 308.3 43.0L308.3 43.8L294.3 44.9C282.3 45.8 275.8 51.5 275.8 60.7C275.8 70.5 282.4 76.7 293 76.7ZM298.4 65.3C293.7 65.3 291.5 63.6 291.5 60.0C291.5 56.8 293.9 55.3 300.6 54.7L308.4 54L308.4 56.7C308.4 62.4 304.3 65.3 298.4 65.3ZM347.1 75.4L347.1 62.9L353.0 56.7L364.2 75.4L382.0 75.4L363.8 45.2L382.6 25.4L363.3 25.4L347.1 43.4L347.1 0L331.7 0L331.7 75.4Z" />
  </svg>
);
export const Arrow = (p: P) => (<svg viewBox="0 0 24 24" {...s} {...p}><path d="M5 12h14M13 6l6 6-6 6" /></svg>);
export const Check = (p: P) => (<svg viewBox="0 0 24 24" {...s} {...p}><path d="M20 6L9 17l-5-5" /></svg>);
export const Cross = (p: P) => (<svg viewBox="0 0 24 24" {...s} {...p}><circle cx="12" cy="12" r="10" /><path d="M15 9l-6 6M9 9l6 6" /></svg>);
export const Plus = (p: P) => (<svg viewBox="0 0 24 24" {...s} {...p}><path d="M12 5v14M5 12h14" /></svg>);
export const Spark = (p: P) => (<svg viewBox="0 0 24 24" {...s} {...p}><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" /><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z" /></svg>);
export const Doc = (p: P) => (<svg viewBox="0 0 24 24" {...s} {...p}><path d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9z" /><path d="M14 3v6h6M8 13h8M8 17h5" /></svg>);
export const Gauge = (p: P) => (<svg viewBox="0 0 24 24" {...s} {...p}><path d="M12 14l4-4" /><path d="M3.5 18a10 10 0 1117 0" /></svg>);
export const Camera = (p: P) => (<svg viewBox="0 0 24 24" {...s} {...p}><path d="M4 8h3l2-3h6l2 3h3a1 1 0 011 1v10a1 1 0 01-1 1H4a1 1 0 01-1-1V9a1 1 0 011-1z" /><circle cx="12" cy="13.5" r="3.5" /></svg>);
export const Layout = (p: P) => (<svg viewBox="0 0 24 24" {...s} {...p}><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18M9 21V9" /></svg>);
export const Download = (p: P) => (<svg viewBox="0 0 24 24" {...s} {...p}><path d="M12 4v12M6 11l6 6 6-6M5 20h14" /></svg>);
export const Lock = (p: P) => (<svg viewBox="0 0 24 24" {...s} {...p}><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 018 0v4" /></svg>);
export const Shield = (p: P) => (<svg viewBox="0 0 24 24" {...s} {...p}><path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z" /><path d="M9 12l2 2 4-4" /></svg>);
export const Upload = (p: P) => (<svg viewBox="0 0 24 24" {...s} {...p}><path d="M12 16V4M6 9l6-6 6 6M5 20h14" /></svg>);
export const Trash = (p: P) => (<svg viewBox="0 0 24 24" {...s} {...p}><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>);
export const Menu = (p: P) => (<svg viewBox="0 0 24 24" {...s} {...p}><path d="M4 7h16M4 12h16M4 17h16" /></svg>);
export const Close = (p: P) => (<svg viewBox="0 0 24 24" {...s} {...p}><path d="M6 6l12 12M18 6L6 18" /></svg>);
export const Eye = (p: P) => (<svg viewBox="0 0 24 24" {...s} {...p}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg>);
export const Pen = (p: P) => (<svg viewBox="0 0 24 24" {...s} {...p}><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="M13 7l4 4" /></svg>);
export const Mic = (p: P) => (<svg viewBox="0 0 24 24" {...s} {...p}><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0014 0M12 18v3" /></svg>);
export const Chat = (p: P) => (<svg viewBox="0 0 24 24" {...s} {...p}><path d="M21 12a8 8 0 01-11.6 7.1L4 20l1-4.6A8 8 0 1121 12z" /><path d="M9 11h.01M12 11h.01M15 11h.01" /></svg>);
export const Copy = (p: P) => (<svg viewBox="0 0 24 24" {...s} {...p}><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V5a2 2 0 012-2h10" /></svg>);
export const User = (p: P) => (<svg viewBox="0 0 24 24" {...s} {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0116 0" /></svg>);
export const Search = (p: P) => (<svg viewBox="0 0 24 24" {...s} {...p}><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>);
