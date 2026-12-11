import type { Metadata } from "next";
import { BUSINESS, SITE_NAME, SITE_URL } from "./site";

/*
 * SEO + AEO single source of truth.
 * - PAGES: one entry per indexable static route, with its title, description,
 *   one-line summary (used by /llms.txt) and the keywords it owns. Never give two
 *   pages the same primary keyword (see docs/SEO_KEYWORDS.md).
 * - pageMeta(): full Next.js metadata (canonical, Open Graph, Twitter, hreflang).
 * - *Ld(): schema.org JSON-LD builders. Render them with <JsonLd />.
 */

/** The entity definition every answer engine should be able to quote. */
export const ENTITY =
  "CV Tweak is a free resume builder, ATS score checker and AI resume rewriter for job seekers in India, made by Zereh Ventures.";

/** When the static pages' content last changed (sitemap lastModified). Bump when you edit them. */
export const PAGES_UPDATED = "2026-12-11";

export type PageSeo = {
  path: string;
  /** Short name, used for breadcrumbs and /llms.txt link text. */
  name: string;
  /** <title> before " | CV Tweak". Keep it ≤ 48 characters so the full title stays under 60. */
  title: string;
  /** Meta description, ≤ 155 characters. */
  description: string;
  /** One line for /llms.txt. */
  summary: string;
  primary: string;
  secondary: string[];
};

export const PAGES = {
  home: {
    path: "/",
    name: "Home",
    title: "AI Resume Builder for India: Free, ATS-Friendly",
    description: "CV Tweak is a free AI resume builder for India. Pick an ATS-friendly template, check your ATS score, tailor it to each job and download a PDF.",
    summary: "Overview of CV Tweak: free resume builder, ATS score checker, AI rewrite and Spotlight Coach, with pricing and FAQs.",
    primary: "ai resume builder",
    secondary: ["resume builder india", "ats friendly resume builder", "resume maker", "cv tweak"],
  },
  builder: {
    path: "/resume-builder",
    name: "Free resume builder",
    title: "Free Resume Builder & CV Maker, No Sign-Up",
    description: "Free online resume builder and CV maker. Fill in your details, pick an ATS-friendly template and download a PDF or Word file. No sign-up, no watermark.",
    summary: "The free online resume builder and CV maker: live A4 preview, ATS-friendly templates, import an old resume, PDF and Word download, no sign-up.",
    primary: "free resume builder",
    secondary: ["resume maker online free", "cv maker online", "online resume builder", "resume builder for freshers"],
  },
  ats: {
    path: "/ats-score-checker",
    name: "ATS score checker",
    title: "Free ATS Score Checker: Check Your Resume Score",
    description: "Check your resume's ATS score free. Upload a PDF or Word file, add the job description, and see your match score, missing keywords and top fixes.",
    summary: "Free ATS score checker: upload a resume and a job description to get a match score, missing keywords, a recruiter's 6-second read and ranked fixes.",
    primary: "ats score checker",
    secondary: ["ats resume checker", "resume score checker", "check resume ats score free", "ats score online"],
  },
  templates: {
    path: "/resume-templates",
    name: "Resume templates",
    title: "Free Resume Templates: ATS-Friendly, PDF Format",
    description: "ATS-friendly resume templates for freshers and experienced professionals in India, many free. Fill one in online and download a clean PDF.",
    summary: "Gallery of ATS-friendly resume templates (free and premium, some with a photo) that open in the builder.",
    primary: "resume templates",
    secondary: ["resume format", "ats friendly resume template", "professional resume template", "cv format", "resume template with photo"],
  },
  examples: {
    path: "/resume-examples",
    name: "Resume examples",
    title: "Resume Examples & Samples for Jobs in India",
    description: "Free resume examples for jobs in India, from freshers and engineers to accountants, nurses and teachers, with before-and-after bullet points.",
    summary: "Resume examples for common roles in India, grouped by field, each with a sample resume, skills list, bullet rewrites and tips.",
    primary: "resume examples",
    secondary: ["resume samples", "sample resume", "cv examples india"],
  },
  interview: {
    path: "/interview-prep",
    name: "Interview prep",
    title: "Interview Preparation Tool: Questions & Answers",
    description: "Paste the job description and get the interview questions you're likely to be asked, why they ask them, and sample answers from your resume. Free.",
    summary: "Free AI interview preparation: predicts likely interview questions from a job description and drafts sample answers from your resume.",
    primary: "interview preparation",
    secondary: ["interview questions and answers", "how to prepare for interview", "hr interview questions", "mock interview questions"],
  },
  jobs: {
    path: "/jobs",
    name: "Jobs for you",
    title: "Jobs Matching Your Resume: Openings in India",
    description: "Upload your resume and see live job openings in India that fit you, with a fit score and the reason for each. Tailor your resume in one click. Free.",
    summary: "Free job matcher: ranks live openings from company career pages in India by how well they fit your resume.",
    primary: "jobs matching my resume",
    secondary: ["resume job match", "job search india", "jobs for freshers india", "tech jobs bangalore"],
  },
  linkedin: {
    path: "/linkedin-profile-optimizer",
    name: "LinkedIn & Naukri profile optimizer",
    title: "LinkedIn & Naukri Profile Optimizer (Free)",
    description: "Turn your resume into a LinkedIn headline and About section, plus a Naukri headline, profile summary and key skills that recruiters find. Free.",
    summary: "Free LinkedIn and Naukri profile optimizer: writes a LinkedIn headline and About section and a Naukri headline, summary and key skills from your resume.",
    primary: "linkedin profile optimization",
    secondary: ["linkedin headline generator", "linkedin about section generator", "naukri profile optimization"],
  },
  tracker: {
    path: "/job-tracker",
    name: "Job application tracker",
    title: "Job Application Tracker: A Resume for Every Job",
    description: "Track every job you apply to, from applied to interview to offer, with a tailored resume version and ATS match score for each one. Free, no sign-up.",
    summary: "Free job application tracker that keeps a tailored resume version and ATS match score for each job, saved in your browser.",
    primary: "job application tracker",
    secondary: ["job tracker", "track job applications", "job search tracker"],
  },
  pricing: {
    path: "/pricing",
    name: "Pricing",
    title: "Pricing: Free Builder, AI Rewrites from ₹99",
    description: "Build and download your resume free. AI rewrites tailored to each job are ₹99 for 3 or ₹249 for 10, premium templates included. One-time UPI payment.",
    summary: "Pricing: the builder, free templates and downloads are free; one-time UPI packs of ₹99 (3 AI rewrites) and ₹249 (10), no subscription.",
    primary: "cv tweak pricing",
    secondary: ["resume builder price", "free resume builder no subscription"],
  },
  blog: {
    path: "/blog",
    name: "Blog",
    title: "Resume & Interview Guides for Indian Job Seekers",
    description: "Practical guides on writing a resume that passes ATS, and answering interview questions like 'tell me about yourself' and 'why should we hire you'.",
    summary: "All CV Tweak career guides: resume writing, ATS, Naukri profiles and interview answers.",
    primary: "resume tips",
    secondary: ["career advice india", "interview tips"],
  },
  contact: {
    path: "/contact",
    name: "Contact",
    title: "Contact CV Tweak (Zereh Ventures)",
    description: "Contact CV Tweak, a brand of Zereh Ventures. Questions about the resume builder, ATS checker, payments or refunds.",
    summary: "Contact details. CV Tweak is a brand of Zereh Ventures.",
    primary: "cv tweak contact",
    secondary: [],
  },
  privacy: {
    path: "/privacy",
    name: "Privacy policy",
    title: "Privacy Policy",
    description: "How CV Tweak handles your data: your resume stays in your browser, AI requests are not stored, and we never sell or share your personal data.",
    summary: "Privacy policy: resumes stay in your browser; AI requests are processed, not stored; data is never sold.",
    primary: "cv tweak privacy",
    secondary: [],
  },
  terms: {
    path: "/terms",
    name: "Terms & conditions",
    title: "Terms & Conditions",
    description: "Terms and conditions for using CV Tweak, a brand of Zereh Ventures: the resume builder, ATS score checker, AI rewrites and paid packs.",
    summary: "Terms and conditions of use.",
    primary: "cv tweak terms",
    secondary: [],
  },
  refund: {
    path: "/refund-policy",
    name: "Refund & cancellation policy",
    title: "Refund & Cancellation Policy",
    description: "CV Tweak refund and cancellation policy: full refund within 7 days of purchase, no subscriptions, no auto-renewal.",
    summary: "Refund policy: full refund within 7 days of purchase; no subscriptions.",
    primary: "cv tweak refund policy",
    secondary: [],
  },
  shipping: {
    path: "/shipping-policy",
    name: "Shipping & delivery policy",
    title: "Shipping & Delivery Policy",
    description: "CV Tweak is a digital service. Paid packs are delivered online instantly after payment. Nothing is shipped.",
    summary: "Shipping policy: digital service, delivered online instantly.",
    primary: "cv tweak shipping policy",
    secondary: [],
  },
} satisfies Record<string, PageSeo>;

const SHARE_ALT = "CV Tweak: free resume builder and ATS score checker for India";

export const abs = (path: string) => `${SITE_URL}${path === "/" ? "/" : path}`;

type MetaInput = {
  title: string;
  description: string;
  path: string;
  /** Use the title as-is, without " | CV Tweak". */
  absoluteTitle?: boolean;
  /** Social title, if different from the <title>. */
  ogTitle?: string;
  keywords?: string[];
  article?: { publishedTime: string; modifiedTime: string; section?: string; tags?: string[] };
  /** The route has its own opengraph-image file; don't point at the site-wide one. */
  ownImage?: boolean;
};

/** Full metadata for a route: title, description, canonical, hreflang, Open Graph and Twitter. */
export function pageMeta(m: MetaInput): Metadata {
  const fullTitle = m.absoluteTitle ? m.title : `${m.title} | ${SITE_NAME}`;
  const social = m.ogTitle || fullTitle;
  return {
    // Always absolute: the layout's "%s | CV Tweak" template doesn't reach the homepage (same segment).
    title: { absolute: fullTitle },
    description: m.description,
    ...(m.keywords?.length ? { keywords: m.keywords } : {}),
    alternates: { canonical: m.path, languages: { "en-IN": m.path, "x-default": m.path }, types: { "application/rss+xml": [{ url: "/blog/feed.xml", title: `${SITE_NAME} blog` }] } },
    openGraph: {
      type: m.article ? "article" : "website",
      url: m.path,
      siteName: SITE_NAME,
      locale: "en_IN",
      title: social,
      description: m.description,
      // The site-wide share image. Routes with their own opengraph-image file (blog posts,
      // resume examples) override this automatically.
      ...(m.ownImage ? {} : { images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: SHARE_ALT }] }),
      ...(m.article ? { publishedTime: m.article.publishedTime, modifiedTime: m.article.modifiedTime, section: m.article.section, tags: m.article.tags } : {}),
    },
    twitter: { card: "summary_large_image", title: social, description: m.description, ...(m.ownImage ? {} : { images: [{ url: "/opengraph-image", alt: SHARE_ALT }] }) },
  };
}

/** Metadata for one of the static PAGES. */
export const metaFor = (p: PageSeo, extra?: Partial<MetaInput>) =>
  pageMeta({ title: p.title, description: p.description, path: p.path, keywords: [p.primary, ...p.secondary], ...extra });

/* ---------- JSON-LD ---------- */

export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
const ORG_REF = { "@id": ORG_ID };

export function organizationLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORG_ID,
    name: SITE_NAME,
    url: SITE_URL,
    logo: { "@type": "ImageObject", url: `${SITE_URL}/logo.png`, width: 512, height: 512 },
    description: ENTITY,
    areaServed: { "@type": "Country", name: "India" },
    parentOrganization: { "@type": "Organization", name: BUSINESS.owner },
    ...(BUSINESS.email ? { email: BUSINESS.email, contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: BUSINESS.email, areaServed: "IN", availableLanguage: "English" } } : {}),
  };
}

export function websiteLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: SITE_NAME,
    url: SITE_URL,
    description: ENTITY,
    inLanguage: "en-IN",
    publisher: ORG_REF,
  };
}

/** A free web tool. Offer is the real price of using it: free (₹0). */
export function webAppLd(p: { name: string; path: string; description: string; category?: string; features?: string[] }) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "@id": `${abs(p.path)}#app`,
    name: p.name,
    url: abs(p.path),
    description: p.description,
    applicationCategory: p.category || "BusinessApplication",
    operatingSystem: "Any (web browser)",
    browserRequirements: "Requires JavaScript",
    inLanguage: "en-IN",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
    ...(p.features?.length ? { featureList: p.features } : {}),
    publisher: ORG_REF,
  };
}

/** Breadcrumbs. Pass the trail after Home, e.g. [{ name: "Blog", path: "/blog" }, ...]. */
export function breadcrumbLd(trail: { name: string; path: string }[]) {
  const items = [{ name: "Home", path: "/" }, ...trail];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: abs(c.path) })),
  };
}

/** A list of links, for hub pages (blog index, examples index). */
export function itemListLd(name: string, items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: items.length,
    itemListElement: items.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, url: abs(c.path) })),
  };
}

/** ISO date with India's time zone, for schema.org and article:published_time. */
export const isoDate = (d: string) => (d.includes("T") ? d : `${d}T00:00:00+05:30`);
