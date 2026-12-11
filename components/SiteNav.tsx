"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Close, Logo, Menu } from "./Icons";

/* App-style icon glyphs, drawn on a 40x40 rounded tile (colours come from CSS). */
const G = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
const IconBuilder = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2.2" {...G} /><path d="M8.5 7.5h5M8.5 11h7M8.5 14.5h7" {...G} /><path d="M8.5 18h3.5" {...G} stroke="var(--tile-accent)" /></svg>
);
const IconTemplates = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="7.5" height="9.5" rx="1.6" {...G} /><rect x="13" y="3.5" width="7.5" height="5.5" rx="1.6" {...G} /><rect x="3.5" y="15" width="7.5" height="5.5" rx="1.6" {...G} /><rect x="13" y="11" width="7.5" height="9.5" rx="1.6" {...G} /></svg>
);
const IconAts = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 17a8 8 0 1116 0" {...G} /><path d="M12 17l4.2-4.6" {...G} stroke="var(--tile-accent)" /><circle cx="12" cy="17" r="1.4" fill="currentColor" /></svg>
);
const IconTracker = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4" width="17" height="16" rx="2.2" {...G} /><path d="M9.2 4v16M14.8 4v16" {...G} /><path d="M5.6 8h1.6M11.2 8h1.6M11.2 11.5h1.6M16.8 8h1.6" {...G} stroke="var(--tile-accent)" /></svg>
);

const TOOLS = [
  { href: "/resume-builder", label: "Resume builder", note: "Build and download, free", tone: "plum", Icon: IconBuilder },
  { href: "/resume-templates", label: "Templates", note: "ATS-friendly designs", tone: "gold", Icon: IconTemplates },
  { href: "/ats-score-checker", label: "ATS checker", note: "Score your resume for a job", tone: "night", Icon: IconAts },
  { href: "/job-tracker", label: "Job tracker", note: "A tailored resume per job", tone: "ivory", Icon: IconTracker },
];

const LINKS = [
  { href: "/jobs", label: "Jobs" },
  { href: "/pricing", label: "Pricing" },
  { href: "/blog", label: "Blog" },
];

function ToolTile({ t, onPick }: { t: (typeof TOOLS)[number]; onPick?: () => void }) {
  return (
    <Link href={t.href} className="tool-item" onClick={onPick}>
      <span className={`app-tile ${t.tone}`}><t.Icon /></span>
      <span className="tool-text"><b>{t.label}</b><small>{t.note}</small></span>
    </Link>
  );
}

export default function SiteNav() {
  const path = usePathname();
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const [tools, setTools] = useState(false);
  const toolsRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const hoverT = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!tools) return;
    const away = (e: PointerEvent) => { if (!toolsRef.current?.contains(e.target as Node)) setTools(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { setTools(false); btnRef.current?.focus(); } };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", esc); };
  }, [tools]);

  const hover = (on: boolean) => {
    if (hoverT.current) clearTimeout(hoverT.current);
    hoverT.current = setTimeout(() => setTools(on), on ? 60 : 160);
  };
  const onTool = TOOLS.some((t) => path.startsWith(t.href));

  useEffect(() => {
    setOpen(false);
    setTools(false);
    const on = () => setSolid(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [path]);

  if (path === "/resume-builder") return null; // the builder has its own app bar

  return (
    <header className={`nav${solid || open ? " solid" : ""}${open ? " open" : ""}`}>
      <div className="bar">
        <Link className="brand" href="/" aria-label="CV Tweak home"><span className="mk"><Logo /></span>CV Tweak</Link>
        <nav className="nav-links" aria-label="Primary">
          <div className={`tools${tools ? " open" : ""}`} ref={toolsRef} onMouseEnter={() => hover(true)} onMouseLeave={() => hover(false)}>
            <button ref={btnRef} className="tools-btn" aria-expanded={tools} aria-controls="tools-menu" data-current={onTool || undefined} onClick={() => setTools((v) => !v)}>
              Tools
              <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5L6 7.5L9 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
            <div className="tools-menu" id="tools-menu" hidden={!tools}>
              {TOOLS.map((t) => <ToolTile key={t.href} t={t} onPick={() => setTools(false)} />)}
            </div>
          </div>
          {LINKS.map((l) => <Link key={l.href} href={l.href} aria-current={path.startsWith(l.href) ? "page" : undefined}>{l.label}</Link>)}
        </nav>
        <div className="nav-right">
          <Link href="/ats-score-checker" className="btn btn-ghost btn-sm hide-sm hide-md">Check ATS score</Link>
          <Link href="/resume-builder" className="btn btn-accent btn-sm hide-sm">Build my resume</Link>
          <button className="nav-toggle" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? <Close /> : <Menu />}
          </button>
        </div>
      </div>
      <div className="mobile-menu">
        <div className="mobile-tools">
          {TOOLS.map((t) => <ToolTile key={t.href} t={t} />)}
        </div>
        {LINKS.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}
        <Link href="/resume-builder" className="btn btn-accent btn-lg">Build my resume</Link>
      </div>
    </header>
  );
}
