type P = { className?: string };
const s = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

/** CV Tweak mark: a woven label in bottle-green cloth, "cv" in Recia over a measuring-tape notch. */
export const Logo = (p: P) => (
  <svg viewBox="0 0 32 32" aria-hidden="true" {...p}>
    <rect width="32" height="32" rx="5" fill="#12352b"/><g fill="#f3f2ea"><path transform="translate(3.749 19.2) scale(0.0215 -0.0215)" d="M40 262Q40 389 113.0 465.0Q186 541 314 541Q346 541 482 506Q482 444 475 355H404L393 462Q331 480 312 480Q246 480 208.5 422.5Q171 365 171 269Q171 177 213.5 117.0Q256 57 330 57Q370 57 400.0 67.5Q430 78 472 102Q494 82 492 54Q399 -10 302 -10Q184 -10 112.0 64.0Q40 138 40 262Z"/><path transform="translate(15.015 19.2) scale(0.0215 -0.0215)" d="M7 508Q7 522 11 531H260Q264 522 264.0 508.0Q264 494 261 487L200 476L329 135L461 478L397 489Q392 499 392 509Q392 518 397 531H587Q591 522 591 509Q591 497 587 489L534 478L335 0H262L63 477L12 487Q7 497 7 508Z"/></g><rect x="7" y="23" width="18" height="2.4" rx=".4" fill="#f2c94c"/><g fill="#12352b"><rect x="11.5" y="23" width=".9" height="1.3"/><rect x="15.55" y="23" width=".9" height="1.6"/><rect x="19.6" y="23" width=".9" height="1.3"/></g>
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
