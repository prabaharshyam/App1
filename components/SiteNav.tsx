"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Close, Logo, Menu } from "./Icons";

const LINKS = [
  { href: "/resume-builder", label: "Resume builder" },
  { href: "/resume-templates", label: "Templates" },
  { href: "/ats-score-checker", label: "ATS checker" },
  { href: "/jobs", label: "Jobs" },
  { href: "/job-tracker", label: "Job tracker" },
  { href: "/pricing", label: "Pricing" },
  { href: "/blog", label: "Blog" },
];

export default function SiteNav() {
  const path = usePathname();
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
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
        {LINKS.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}
        <Link href="/resume-builder" className="btn btn-accent btn-lg">Build my resume</Link>
      </div>
    </header>
  );
}
