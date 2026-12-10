import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/LegalPage";
import { BUSINESS } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Terms and conditions for using CV Tweak, a brand of Zereh Ventures: the resume builder, ATS score checker, AI rewrites and paid packs.",
  alternates: { canonical: "/terms" },
};

export default function Page() {
  const o = BUSINESS.owner;
  return (
    <LegalPage crumb="Terms & conditions" title="Terms &" accent="conditions.">
      <p>These terms apply when you use cvtweak.in (&ldquo;CV Tweak&rdquo;). CV Tweak is a brand of <strong>{o}</strong> (&ldquo;we&rdquo;, &ldquo;us&rdquo;). By using the site you agree to these terms. If you don&apos;t agree, please don&apos;t use it.</p>

      <h2>1. What we provide</h2>
      <p>CV Tweak offers a free resume builder, resume templates, an ATS (applicant tracking system) score checker and AI-assisted resume rewrites. Some features are free; others are part of paid packs described on our <Link href="/pricing">pricing page</Link>.</p>

      <h2>2. Who can use it</h2>
      <p>You must be at least 18 years old, or use the site with the consent of a parent or guardian.</p>

      <h2>3. No accounts; your data stays in your browser</h2>
      <p>You don&apos;t need an account. Your resume, and any packs you buy, are stored in the browser you use. Clearing your browser data or switching devices can remove them. If you lose a paid pack this way, <Link href="/contact">contact us</Link> with your payment ID and we&apos;ll restore it. See our <Link href="/privacy">privacy policy</Link> for how we handle data.</p>

      <h2>4. Payments</h2>
      <ul>
        <li>Prices are in Indian Rupees and shown before you pay. Any applicable taxes are shown at checkout.</li>
        <li>Payments are processed securely by our payment partner. We never see or store your card or UPI PIN details.</li>
        <li>Packs are one-time purchases with no auto-renewal. Unused rewrites don&apos;t expire.</li>
        <li>Refunds follow our <Link href="/refund-policy">refund &amp; cancellation policy</Link>. Delivery follows our <Link href="/shipping-policy">shipping &amp; delivery policy</Link>.</li>
      </ul>

      <h2>5. AI suggestions and ATS scores</h2>
      <ul>
        <li>AI rewrites are suggestions. You choose what to accept, and you&apos;re responsible for making sure everything on your resume is true.</li>
        <li>The ATS score is an estimate of how well your resume is likely to be read by screening software. Employers use different systems, so scores can differ.</li>
        <li>We help you present yourself well, but we <strong>can&apos;t guarantee</strong> interviews, shortlisting or job offers.</li>
      </ul>

      <h2>6. Fair use</h2>
      <p>Please don&apos;t misuse the service: no false or misleading information presented as fact, no attempts to break, overload or scrape the site, and no reselling of our features. We may limit or block access where we see abuse.</p>

      <h2>7. Ownership</h2>
      <p>Your resume content belongs to you. The CV Tweak name, logo, website design, templates and written content belong to {o}. You may use our templates freely for your own resume.</p>

      <h2>8. Liability</h2>
      <p>The service is provided &ldquo;as is&rdquo;. To the extent the law allows, we aren&apos;t liable for indirect or consequential losses, and our total liability for any claim is limited to the amount you paid us for the pack concerned.</p>

      <h2>9. Changes</h2>
      <p>We may update these terms as the product changes. The date at the top shows the latest version. Changes don&apos;t affect packs you&apos;ve already bought.</p>

      <h2>10. Governing law</h2>
      <p>These terms are governed by the laws of India, and disputes are subject to the jurisdiction of the courts of India.</p>

      <h2>11. Contact</h2>
      <p>Questions about these terms? Reach us through our <Link href="/contact">contact page</Link>.</p>
    </LegalPage>
  );
}
