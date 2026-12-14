"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo, Wordmark } from "./Icons";

export default function SiteFooter() {
  if (usePathname() === "/resume-builder") return null;
  return (
    <footer className="site">
      <div className="wrap">
        <div className="foot-grid">
          <div>
            <Link className="brand" href="/" aria-label="CV Tweak home"><span className="mk"><Logo /></span><Wordmark /></Link>
            <p className="foot-note">CV Tweak is a free resume builder, ATS score checker and AI resume rewriter for job seekers in India.</p>
          </div>
          <div>
            <h2>Tools</h2>
            <ul>
              <li><Link href="/resume-builder">Free resume builder</Link></li>
              <li><Link href="/ats-score-checker">ATS score checker</Link></li>
              <li><Link href="/resume-templates">Resume templates</Link></li>
              <li><Link href="/resume-examples">Resume examples</Link></li>
              <li><Link href="/job-tracker">Job application tracker</Link></li>
              <li><Link href="/jobs">Jobs for you</Link></li>
              <li><Link href="/interview-prep">Interview prep</Link></li>
              <li><Link href="/linkedin-profile-optimizer">LinkedIn &amp; Naukri profile</Link></li>
              <li><Link href="/pricing">Pricing</Link></li>
            </ul>
          </div>
          <div>
            <h2>Guides</h2>
            <ul>
              <li><Link href="/blog/resume-best-practices-2026">Resume best practices</Link></li>
              <li><Link href="/blog/things-not-to-put-on-resume-2026">What not to put on a resume</Link></li>
              <li><Link href="/blog/how-to-answer-tell-me-about-yourself">Tell me about yourself</Link></li>
              <li><Link href="/blog/strengths-and-weaknesses-interview-answers">Strengths and weaknesses</Link></li>
              <li><Link href="/blog/resume-format-for-freshers">Resume format for freshers</Link></li>
              <li><Link href="/blog/resume-summary-examples">Resume summary examples</Link></li>
              <li><Link href="/blog/resume-headline-examples">Resume headline examples</Link></li>
              <li><Link href="/blog/naukri-profile-tips">Naukri profile tips</Link></li>
            </ul>
          </div>
          <div>
            <h2>Company</h2>
            <ul>
              <li><Link href="/blog">Blog</Link></li>
              <li><Link href="/pricing#faq">FAQ</Link></li>
              <li><Link href="/contact">Contact us</Link></li>
              <li><Link href="/terms">Terms &amp; conditions</Link></li>
              <li><Link href="/refund-policy">Refund &amp; cancellation</Link></li>
              <li><Link href="/shipping-policy">Shipping &amp; delivery</Link></li>
              <li><Link href="/privacy">Privacy</Link></li>
            </ul>
          </div>
        </div>
        <div className="foot-bottom">
          <span>© {new Date().getFullYear()} CV Tweak, a brand of Zereh Ventures. Made in India.</span>
          <span>We never sell your data.</span>
        </div>
      </div>
    </footer>
  );
}
