import type { Metadata } from "next";
import Link from "next/link";
import AtsChecker from "@/components/AtsChecker";
import { Faq, FinalCta, faqJsonLd, type QA } from "@/components/Sections";
import "../builder.css";

export const metadata: Metadata = {
  title: "Free ATS Score Checker: Check Your Resume Score Online",
  description:
    "Check your resume's ATS score online for free. Upload your PDF or Word file, add the job description, and see your match score, missing keywords, what a recruiter notices in 6 seconds, and top fixes.",
  alternates: { canonical: "/ats-score-checker" },
  keywords: ["ats score checker", "ats score online", "resume checker", "ats resume checker free", "resume score", "resume optimiser"],
};

const FAQS: QA[] = [
  { q: "What is a good ATS score?", a: "Treat 80 or above as strong and 60–79 as decent but worth improving. Below 60 usually means missing keywords, vague bullets or a layout the software struggles to read. Scores vary by tool, so focus on the specific fixes rather than the exact number." },
  { q: "How is the ATS score calculated?", a: "CV Tweak reads your resume the way applicant tracking systems do, then compares it with the job description. It weighs keyword and requirement match most heavily, then the strength of your bullet points, structure and readability, and explains each gap it finds." },
  { q: "What is the recruiter read?", a: "Passing the software is only half the job: a person then skims your resume for about six seconds. The recruiter read shows what they notice first, the strong points they'd miss because of where they sit, and anything that makes them hesitate, with a fix for each. You get it alongside your ATS score in the same check." },
  { q: "Is this ATS resume checker free?", a: "Yes. You get three free checks every day with no sign-up. Any paid pack makes checks unlimited." },
  { q: "Do I need to add a job description?", a: "It's optional but recommended. Without one, you get a general ATS-readiness score for the role your resume targets. With one, you see exactly which keywords and requirements from that job you're missing." },
  { q: "Is my resume stored?", a: "No. Your file is sent securely to our AI provider only to produce your score and is not saved on our servers or used to build a profile." },
];

export default function Page() {
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(FAQS)) }} />
      <section className="page-head">
        <div className="wrap">
          <p className="crumbs"><Link href="/">Home</Link> / <span>ATS score checker</span></p>
          <h1>Free ATS score checker for your <span className="em-accent">resume.</span></h1>
          <p className="lede">See your resume the way hiring software sees it, and the way a busy recruiter skims it. Get your ATS match score, the keywords you&apos;re missing, what a recruiter notices in 6 seconds, and the fixes that move the needle most.</p>
        </div>
      </section>
      <section style={{ paddingBottom: 96 }}>
        <div className="wrap"><AtsChecker /></div>
      </section>

      <section className="block bg-2 ruled">
        <div className="wrap">
          <div className="head reveal">
            <h2>Four things every ATS <span className="em-accent">cares about.</span></h2>
          </div>
          <div className="steps" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))" }}>
            <div className="step reveal" data-d="1"><span className="num">Keywords</span><h3>Job match</h3><p>Skills, tools and qualifications from the job description, and which ones your resume is missing.</p></div>
            <div className="step reveal" data-d="2"><span className="num">Impact</span><h3>Bullet strength</h3><p>Whether your points show results and scope, or just list duties.</p></div>
            <div className="step reveal" data-d="3"><span className="num">Structure</span><h3>Parseability</h3><p>Standard headings, clean layout and contact details software can read.</p></div>
            <div className="step reveal" data-d="4"><span className="num">Clarity</span><h3>Recruiter read</h3><p>Is it clear in six seconds who you are and why you fit?</p></div>
          </div>
        </div>
      </section>

      <section className="block">
        <div className="wrap">
          <div className="head center reveal"><h2>About ATS <span className="em-accent">scores.</span></h2></div>
          <div className="reveal"><Faq items={FAQS} /></div>
        </div>
      </section>
      <FinalCta title={<>Turn your score into an interview.</>} body="Build a clean, ATS-friendly resume in minutes, free." />
    </main>
  );
}
