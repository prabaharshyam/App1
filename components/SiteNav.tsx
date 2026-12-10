"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Close, Logo, Menu } from "./Icons";

const LINKS = [
  { href: "/resume-builder", label: "Resume builder" },
  { href: "/resume-templates", label: "Templates" },
  { href: "/ats-score-checker", label: "ATS score" },
  { href: "/pricing", label: "Pricing" },
  { href: "/blog", label: "Blog" },
];

export default function SiteNav() {
  const path = usePathname();
  const dark = path === "/";
  const [solid, setSolid] = useState(!dark);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
    if (!dark) { setSolid(true); return; }
    const on = () => setSolid(window.scrollY > Math.max(320, window.innerHeight * 0.75));
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [dark, path]);

  if (path === "/resume-builder") return null; // the builder has its own app bar

  return (
    <header className={`nav${dark ? " dark" : ""}${solid ? " solid" : ""}${open ? " open" : ""}`}>
      <div className="bar">
        <Link className="brand" href="/" aria-label="CV Tweak home"><span className="mk"><Logo /></span>CV Tweak</Link>
        <nav className="nav-links" aria-label="Primary">
          {LINKS.map((l) => <Link key={l.href} href={l.href} aria-current={path.startsWith(l.href) ? "page" : undefined}>{l.label}</Link>)}
        </nav>
        <div className="nav-right">
          <Link href="/ats-score-checker" className="btn btn-ghost btn-sm hide-sm">Check ATS score</Link>
          <Link href="/resume-builder" className="btn btn-ink btn-sm hide-sm">Build my resume</Link>
          <button className="nav-toggle" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? <Close className="" /> : <Menu className="" />}
          </button>
        </div>
      </div>
      <div className="mobile-menu">
        {LINKS.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}
        <Link href="/resume-builder" className="btn btn-ink">Build my resume, free</Link>
      </div>
    </header>
  );
}
