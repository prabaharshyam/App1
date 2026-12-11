import type { Metadata } from "next";
import Link from "next/link";
import InterviewPrep from "@/components/InterviewPrep";
import { Faq, FinalCta, faqJsonLd, type QA } from "@/components/Sections";
import "../builder.css";

export const metadata: Metadata = {
  title: "Free Interview Preparation: Likely Questions & Answers for Your Job",
  description:
    "Paste the job description and get the interview questions you're most likely to be asked, why they ask them, and sample answers built from your own resume. Free, no sign-up.",
  alternates: { canonical: "/interview-prep" },
  keywords: ["interview preparation", "interview questions and answers", "how to prepare for interview", "hr interview questions", "tell me about yourself answer"],
};

const FAQS: QA[] = [
  { q: "How does it know what they'll ask?", a: "It reads the job description the way a hiring panel does: the must-have skills, the seniority, the industry and the team. It then predicts the technical, behavioural and HR questions that panel usually asks for a job like this. No tool can know the exact questions, so prepare the themes, not word-for-word answers." },
  { q: "Why add my resume?", a: "Interviewers ask about your own experience. With your resume, the sample answers and your “tell me about yourself” pitch use your real projects and results, and you see the gaps between your resume and the job that the panel may probe." },
  { q: "Should I memorise the sample answers?", a: "No. Use them to pick the story and the numbers you'll mention, then practise saying it in your own words, out loud, two or three times. Memorised answers sound rehearsed." },
  { q: "Is my data stored?", a: "No. Your job description and resume are sent securely to our AI provider only to prepare your questions, and aren't saved on our servers. Your last prep pack stays in your browser so you can come back to it." },
];

export default function Page() {
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(FAQS)) }} />
      <section className="page-head">
        <div className="wrap">
          <p className="crumbs"><Link href="/">Home</Link> / <span>Interview prep</span></p>
          <h1>Walk in knowing what <span className="em-accent">they&apos;ll ask.</span></h1>
          <p className="lede">Paste the job description. Get the questions this panel is most likely to ask, why they ask them, and answers built from your own experience.</p>
        </div>
      </section>
      <section style={{ paddingBottom: 96 }}>
        <div className="wrap"><InterviewPrep /></div>
      </section>
      <section className="block">
        <div className="wrap">
          <div className="head center reveal"><h2>About interview <span className="em-accent">prep.</span></h2></div>
          <div className="reveal"><Faq items={FAQS} /></div>
        </div>
      </section>
      <FinalCta title={<>Got the interview? Track every one.</>} body="Keep each application, its resume version and its interview stage in one free tracker." />
    </main>
  );
}
