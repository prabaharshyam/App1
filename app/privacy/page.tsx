import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy",
  description: "How CV Tweak handles your resume data.",
  alternates: { canonical: "/privacy" },
};

export default function Page() {
  return (
    <main>
      <section className="page-head" style={{ paddingBottom: 24 }}>
        <div className="wrap">
          <p className="crumbs"><Link href="/">Home</Link> / <span>Privacy</span></p>
          <h1>Privacy, in <span className="em-accent">plain English.</span></h1>
        </div>
      </section>
      <section style={{ paddingBottom: 104 }}>
        <div className="wrap">
          <div className="prose">
            <p><strong>Your resume stays with you.</strong> What you type in the resume builder is saved only in your own browser (local storage). We don&apos;t have an account system and we don&apos;t store your resume on our servers.</p>
            <h2>When you use AI features</h2>
            <p>When you ask for an ATS score, an AI rewrite, a coaching session or a resume import, the resume text (or file) and any job description you add are sent over an encrypted connection to our AI provider, Anthropic, only to produce your result. We don&apos;t keep a copy, and we don&apos;t use your resume to build profiles, train models or for advertising.</p>
            <h2>Your photo</h2>
            <p>If you add a photo, it is resized in your browser and saved there with your resume. It is never uploaded to our servers.</p>
            <h2>Anonymous usage counts</h2>
            <p>To learn which templates and features people use, we count a few anonymous events, such as which template was downloaded or that the AI headshot button was clicked. These counts carry a random ID stored in your browser and never include your resume, name, email or phone number.</p>
            <h2>What we never do</h2>
            <ul>
              <li>Sell or share your personal data.</li>
              <li>Show your resume to employers or recruiters without you sending it yourself.</li>
              <li>Add tracking pixels from ad networks.</li>
            </ul>
            <h2>Deleting your data</h2>
            <p>Because your resume lives in your browser, clearing this site&apos;s data in your browser settings (or using &ldquo;Start blank&rdquo; in the builder) deletes it completely.</p>
            <h2>Questions</h2>
            <p>Your rights under India&apos;s Digital Personal Data Protection Act, 2023 apply. If you have a question about your data, <Link href="/contact">contact us</Link> and we&apos;ll respond promptly.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
