import { TEMPLATES } from "@/lib/templates";
import Link from "next/link";
import BlogCover from "@/components/BlogCover";
import HeroVisual, { HeroWords } from "@/components/HeroVisual";
import Compare from "@/components/Compare";
import { MiniAts, MiniBuilder, MiniCoach } from "@/components/Features";
import { Arrow, Check, Layout } from "@/components/Icons";
import { Faq, FinalCta, PricingPlans, TemplateGallery, faqJsonLd, type QA } from "@/components/Sections";
import { getAllPosts } from "@/lib/blog";
import JsonLd from "@/components/JsonLd";
import { ENTITY, PAGES, metaFor, webAppLd } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = metaFor(PAGES.home);

const FAQS: QA[] = [
  { q: "Is CV Tweak really a free resume builder?", a: "Yes. Building your resume, using the standard templates and downloading your PDF are free, with no watermark. You only pay if you want AI rewrites tailored to specific jobs or the premium templates." },
  { q: "Can I upload my old resume instead of typing it again?", a: "Yes. In the builder, click “Import my resume” and upload a PDF or Word (.docx) file. We fill in every section with your own words, so you can switch templates, check your ATS score or improve it with Spotlight Coach in minutes." },
  { q: "Can I download my resume in Word format?", a: "Yes. Besides the PDF, you can download a Word (.docx) file for free, in a clean single-column layout that job portals like Naukri read well and recruiters can edit. Use the PDF when you apply directly, and Word when a recruiter or portal asks for it." },
  { q: "What is an ATS score?", a: "Most companies use an applicant tracking system (ATS) to collect and filter resumes. An ATS score estimates how well your resume can be read by that software and how closely it matches the job description, so you can fix gaps before you apply." },
  { q: "Which resume format is best for freshers in India?", a: "A one-page, single-column resume with clear headings: contact details, a short summary, education, projects and internships, skills and certifications. All CV Tweak templates use this ATS-friendly structure." },
  { q: "Will the AI make things up on my resume?", a: "No. The AI only rewrites and reframes what you have written. If a number would make a bullet stronger, it adds a placeholder like [X%] for you to fill in with the real figure. You review every change before accepting it. Spotlight Coach goes a step further: it asks about your real work and writes new lines only from your answers." },
  { q: "Is my resume data safe?", a: "When you ask for an ATS score, AI rewrite, coaching session or resume import, the text is sent securely to our AI provider to process that request. It is never sold and never used to build advertising profiles." },
];

const Tick = () => <Check />;

export default function Home() {
  const posts = getAllPosts().slice(0, 3);
  const app = webAppLd({
    name: "CV Tweak",
    path: "/",
    description: ENTITY,
    features: ["Free resume builder with ATS-friendly templates", "ATS score checker", "AI resume rewrite", "Spotlight Coach", "PDF and Word download", "Resume import from PDF or Word"],
  });

  return (
    <main>
      <JsonLd data={[app, faqJsonLd(FAQS)]} />

      <section className="hero">
        <div className="wrap">
          <div>
            <h1 aria-label="Get your resume shortlisted, not skipped.">
              <HeroWords lines={[[{ text: "Get" }, { text: "your" }, { text: "resume" }], [{ text: "shortlisted," }], [{ text: "not", em: true }, { text: "skipped.", em: true }]]} />
            </h1>
            <p className="sub rise" data-d="2">Get past the ATS, then win the six-second recruiter scan. CV Tweak frames your real skills, projects and results the way hiring managers read, without making anything up.</p>
            <div className="cta rise" data-d="3">
              <Link href="/resume-builder" className="btn btn-accent btn-lg">Build my resume <Arrow /></Link>
              <Link href="/ats-score-checker" className="btn btn-ghost btn-lg">Check my ATS score</Link>
            </div>
            <p className="facts rise" data-d="4">
              <span><Tick /> Free PDF, no watermark</span>
              <span><Tick /> AI rewrites from ₹99</span>
              <span><Tick /> Pay by UPI, no subscription</span>
            </p>
          </div>
          <HeroVisual />
        </div>
      </section>

      <section className="block">
        <div className="wrap">
          <div className="head reveal">
            <h2>From blank page to interview call.</h2>
            <p>Four tools that work on the same resume, so nothing gets copy-pasted between five websites.</p>
          </div>

          <div className="frow">
            <div className="reveal">
              <h3>A builder that shows the page as you type.</h3>
              <p className="lead">Fill in one section at a time. The A4 preview updates live as you type. If you&apos;re a fresher, your education and projects move up automatically, because that&apos;s what campus recruiters look for first.</p>
              <ul className="ticks">
                <li><Tick /> {TEMPLATES.length} designs, every one readable by ATS software</li>
                <li><Tick /> Your numbers in bold, so results catch the eye first</li>
                <li><Tick /> Download a text-based PDF, free</li>
              </ul>
              <Link href="/resume-builder" className="btn btn-ink go">Start building <Arrow /></Link>
            </div>
            <MiniBuilder />
          </div>

          <div className="frow flip">
            <div className="reveal">
              <h3>See your resume the way the software does.</h3>
              <p className="lead">Upload a PDF or paste your resume, add the job description, and get a match score with the exact keywords you&apos;re missing.</p>
              <ul className="ticks">
                <li><Tick /> Keyword match against the real job post</li>
                <li><Tick /> Fixes ranked by how much they matter</li>
                <li><Tick /> {"Three free checks every day"}</li>
              </ul>
              <Link href="/ats-score-checker" className="btn btn-ink go">Check my score <Arrow /></Link>
            </div>
            <MiniAts />
          </div>

          <div className="frow">
            <div className="reveal">
              <h3>A coach that brings out your best work.</h3>
              <p className="lead">Most people undersell what they&apos;ve done. Spotlight Coach asks you a few smart questions about your experience, picked for the job you want, and turns your answers into lines recruiters notice.</p>
              <ul className="ticks">
                <li><Tick /> Questions tailored to your resume and the job</li>
                <li><Tick /> Answer by typing or speaking, rough notes are fine</li>
                <li><Tick /> Your stories are saved for your next application</li>
              </ul>
              <Link href="/resume-builder" className="btn btn-ink go">Try Spotlight Coach <Arrow /></Link>
            </div>
            <MiniCoach />
          </div>
        </div>
      </section>

      <section className="block bg-2 ruled">
        <div className="wrap">
          <div className="head center reveal">
            <h2>Same experience. <span className="em-accent">Said better.</span></h2>
            <p>The AI rewrite turns vague duties into results a hiring manager remembers, leads each role with your strongest point, and uses the job&apos;s keywords. Only what&apos;s already true.</p>
          </div>
          <Compare />
        </div>
      </section>

      <section className="block">
        <div className="wrap">
          <div className="head reveal">
            <h2>Templates recruiters read and software understands.</h2>
            <p>Clean enough for any ATS to parse. Designed for the six seconds a recruiter spends on the first look.</p>
          </div>
          <TemplateGallery />
          <p className="reveal" style={{ marginTop: 44, display: "flex", justifyContent: "center" }}>
            <Link href="/resume-templates" className="btn btn-ghost"><Layout /> See all {TEMPLATES.length} templates</Link>
          </p>
        </div>
      </section>

      <section className="block bg-2 ruled" id="pricing">
        <div className="wrap">
          <div className="head center reveal">
            <h2>Free to build. <span className="em-accent">₹99 to perfect.</span></h2>
            <p>No subscription and no auto-renew. Pay once, only when you&apos;re actively applying.</p>
          </div>
          <PricingPlans />
        </div>
      </section>

      {posts.length > 0 && (
        <section className="block tight guides">
          <div className="wrap">
            <div className="guides-head reveal">
              <h2>Career guides that get to the point.</h2>
              <Link href="/blog" className="guides-all">All guides <span aria-hidden="true">→</span></Link>
            </div>
            <div className="post-grid home-guides">
              {posts.map((p, i) => (
                <Link key={p.slug} href={`/blog/${p.slug}`} className="post-card reveal" data-d={String(i + 1)}>
                  <BlogCover slug={p.slug} className="post-cover" />
                  <span className="tag">{p.category}</span>
                  <h3>{p.title}</h3>
                  <p>{p.description}</p>
                  <span className="meta"><span>{p.readingTime} min read</span></span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="block bg-2 ruled tight" id="faq">
        <div className="wrap">
          <div className="head center reveal"><h2>Good to know.</h2></div>
          <div className="reveal"><Faq items={FAQS} compact /></div>
        </div>
      </section>

      <FinalCta title={<>Your next interview starts with one good page.</>} body="Build it in minutes, check it against the job, and download it free." />
    </main>
  );
}
