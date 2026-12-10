import Link from "next/link";
import HeroVisual, { Aurora, HeroWords } from "@/components/HeroVisual";
import Compare from "@/components/Compare";
import { Arrow, Camera, Check, Doc, Gauge, Layout, Spark } from "@/components/Icons";
import { Faq, FinalCta, PricingPlans, TemplateGallery, faqJsonLd, type QA } from "@/components/Sections";
import { getAllPosts } from "@/lib/blog";
import { SITE_URL } from "@/lib/site";

const FAQS: QA[] = [
  { q: "Is CV Tweak really a free resume builder?", a: "Yes. Building your resume, using the three standard templates and downloading your PDF are free, with no sign-up and no watermark. You only pay if you want AI rewrites tailored to specific jobs or the premium templates." },
  { q: "What is an ATS score?", a: "Most companies use an applicant tracking system (ATS) to collect and filter resumes. An ATS score estimates how well your resume can be read by that software and how closely it matches the job description, so you can fix gaps before you apply." },
  { q: "Which resume format is best for freshers in India?", a: "A one-page, single-column resume with clear headings: contact details, a short summary, education, projects and internships, skills and certifications. All CV Tweak templates use this ATS-friendly structure." },
  { q: "Will the AI make things up on my resume?", a: "No. The AI only rewrites and reframes what you have written. If a number would make a bullet stronger, it adds a placeholder like [X%] for you to fill in with the real figure. You review every change before accepting it." },
  { q: "Is my resume data safe?", a: "Your resume is saved in your own browser, not on our servers. When you ask for an ATS score or AI rewrite, the text is sent securely to our AI provider to process that request and is not used to build profiles or sold." },
];

const ROLES = ["Software Engineer", "Data Analyst", "Product Manager", "Business Analyst", "Chartered Accountant", "Marketing Executive", "UX Designer", "Sales Manager", "HR Generalist", "Fresher, any stream"];

export default function Home() {
  const posts = getAllPosts().slice(0, 3);
  const app = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "CV Tweak Resume Builder",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    url: `${SITE_URL}/resume-builder`,
    offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
  };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([app, faqJsonLd(FAQS)]) }} />

      <section className="hero">
        <Aurora />
        <div className="wrap">
          <div>
            <p className="tag light reveal">Free resume builder · Made for India</p>
            <h1 aria-label="The free resume builder that gets you interviews.">
              <HeroWords lines={[[{ text: "The" }, { text: "free" }, { text: "resume" }], [{ text: "builder" }, { text: "that" }, { text: "gets" }], [{ text: "you" }, { text: "interviews.", em: true }]]} />
            </h1>
            <p className="sub reveal" data-d="2">Pick a template, fill in your details and watch your ATS score climb as you type. Download a clean PDF for free. Let AI sharpen it for each job when you need an edge.</p>
            <div className="cta reveal" data-d="3">
              <Link href="/resume-builder" className="btn btn-glow btn-lg">Build my resume, free <Arrow /></Link>
              <Link href="/ats-score-checker" className="btn btn-ghost-light btn-lg">Check my ATS score</Link>
            </div>
            <p className="micro reveal" data-d="4">
              <span><Check /> No sign-up</span><span><Check /> Free PDF, no watermark</span><span><Check /> ATS-friendly templates</span>
            </p>
          </div>
          <HeroVisual />
        </div>
      </section>

      <div className="marquee" aria-hidden="true">
        <div className="track">{[...ROLES, ...ROLES].map((r, i) => <span key={i}>{r}</span>)}</div>
      </div>

      <section className="block">
        <div className="wrap">
          <div className="head reveal">
            <p className="tag">Everything in one place</p>
            <h2>From blank page to <span className="em-accent">interview call.</span></h2>
            <p>Four tools that work together, so you never have to copy-paste between five websites again.</p>
          </div>
          <div className="tools">
            <Link href="/resume-builder" className="tool span7 dark reveal">
              <span className="ic"><Doc /></span>
              <h3>Free resume builder</h3>
              <p>Guided sections, live preview and one-click PDF. Works on your phone too. Your resume is saved automatically in your browser.</p>
              <span className="go">Start building <Arrow /></span>
            </Link>
            <Link href="/ats-score-checker" className="tool span5 reveal" data-d="1">
              <span className="ic"><Gauge /></span>
              <h3>ATS score checker</h3>
              <p>Upload your PDF or paste your resume, add the job description, and get a score with the exact keywords you&apos;re missing.</p>
              <span className="go">Check my score <Arrow /></span>
            </Link>
            <Link href="/resume-builder" className="tool span5 reveal">
              <span className="ic"><Spark /></span>
              <h3>AI rewrite, tailored to the job</h3>
              <p>Turns flat duties into results-first bullets in your own voice, matched to the role. Never invents experience.</p>
              <span className="go">Try one free <Arrow /></span>
            </Link>
            <div className="tool span7 reveal" data-d="1">
              <span className="soon pill gold">Coming soon</span>
              <span className="ic"><Camera /></span>
              <h3>AI headshot generator</h3>
              <p>Turn a few everyday selfies into a professional LinkedIn and Naukri profile photo. Included in every paid pack when it launches.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="block bg-2 ruled">
        <div className="wrap">
          <div className="head reveal">
            <p className="tag">Resume templates</p>
            <h2>Templates recruiters read <span className="em-accent">and software understands.</span></h2>
            <p>Every template is single-column and ATS-friendly. Three are free forever; three premium designs come with any pack.</p>
          </div>
          <TemplateGallery />
          <p className="reveal" style={{ marginTop: 36, textAlign: "center" }}>
            <Link href="/resume-templates" className="btn btn-ghost"><Layout /> See all templates</Link>
          </p>
        </div>
      </section>

      <section className="block">
        <div className="wrap">
          <div className="head center reveal">
            <p className="tag">The difference</p>
            <h2>Same experience. <span className="em-accent">Said better.</span></h2>
            <p>The AI rewrite turns vague duties into specific, keyword-matched achievements.</p>
          </div>
          <Compare />
        </div>
      </section>

      <section className="block bg-2 ruled">
        <div className="wrap">
          <div className="head reveal">
            <p className="tag">How it works</p>
            <h2>Three steps. <span className="em-accent">About ten minutes.</span></h2>
          </div>
          <div className="steps">
            <div className="step reveal" data-d="1"><span className="num">01</span><h3>Fill in, or start from an example</h3><p>Add your details section by section. The preview updates as you type, in the template you pick.</p></div>
            <div className="step reveal" data-d="2"><span className="num">02</span><h3>Check your ATS score</h3><p>Paste the job description and see your match score, missing keywords and the fixes that matter most.</p></div>
            <div className="step reveal" data-d="3"><span className="num">03</span><h3>Download and apply</h3><p>Save a clean, text-based PDF that applicant tracking systems can read. Free, no watermark.</p></div>
          </div>
        </div>
      </section>

      <section className="block" id="pricing">
        <div className="wrap">
          <div className="head center reveal">
            <p className="tag">Pricing</p>
            <h2>Free to build. <span className="em-accent">Cheap to perfect.</span></h2>
            <p>No subscription and no auto-renew. Pay once, only when you&apos;re actively applying.</p>
          </div>
          <PricingPlans />
        </div>
      </section>

      {posts.length > 0 && (
        <section className="block bg-2 ruled">
          <div className="wrap">
            <div className="head reveal">
              <p className="tag">Career guides</p>
              <h2>Advice that <span className="em-accent">actually helps.</span></h2>
            </div>
            <div className="post-grid">
              {posts.map((p, i) => (
                <Link key={p.slug} href={`/blog/${p.slug}`} className={`post-card reveal${i === 0 ? " feature" : ""}`} data-d={String(i + 1)}>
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

      <section className="block" id="faq">
        <div className="wrap">
          <div className="head center reveal"><p className="tag">Questions</p><h2>Good to <span className="em-accent">know.</span></h2></div>
          <div className="reveal"><Faq items={FAQS} /></div>
        </div>
      </section>

      <FinalCta title={<>Your next interview starts with <span className="em-grad">one good page.</span></>} body="Build it in minutes, check it against the job, and download it free." />
    </main>
  );
}
