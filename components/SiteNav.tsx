"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Close, Logo, Menu, Wordmark } from "./Icons";

/* Minimal line icons: one weight, one colour (set in CSS). */
const G = { fill: "none", stroke: "currentColor", strokeWidth: 1.4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
const IconBuilder = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3.5H7a1.5 1.5 0 00-1.5 1.5v14A1.5 1.5 0 007 20.5h10a1.5 1.5 0 001.5-1.5V8z" {...G} /><path d="M14 3.5V8h4.5M9 12.5h6M9 16h4" {...G} /></svg>
);
const IconTemplates = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="3.5" width="11" height="14" rx="1.5" {...G} /><path d="M5.5 7v11.5A2 2 0 007.5 20.5H15" {...G} /></svg>
);
const IconAts = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 17.5a8.5 8.5 0 1117 0" {...G} /><path d="M12 17.5l4-4.5" {...G} /><path d="M3.5 20h17" {...G} /></svg>
);
const IconTracker = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="7.5" width="17" height="12" rx="1.5" {...G} /><path d="M9 7.5V6a1.5 1.5 0 011.5-1.5h3A1.5 1.5 0 0115 6v1.5M3.5 12.5h17" {...G} /></svg>
);

const TOOLS = [
  { href: "/resume-builder", label: "Resume builder", note: "Build and download, free", Icon: IconBuilder },
  { href: "/resume-templates", label: "Templates", note: "ATS-friendly designs", Icon: IconTemplates },
  { href: "/ats-score-checker", label: "ATS checker", note: "Score your resume for a job", Icon: IconAts },
  { href: "/job-tracker", label: "Job tracker", note: "A tailored resume per job", Icon: IconTracker },
];

const LINKS = [
  { href: "/jobs", label: "Jobs" },
  { href: "/pricing", label: "Pricing" },
  { href: "/blog", label: "Blog" },
];

function ToolTile({ t, onPick }: { t: (typeof TOOLS)[number]; onPick?: () => void }) {
  return (
    <Link href={t.href} className="tool-item" onClick={onPick}>
      <span className="app-tile"><t.Icon /></span>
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
        <Link className="brand" href="/" aria-label="CV Tweak home"><span className="mk"><Logo /></span><Wordmark /></Link>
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
