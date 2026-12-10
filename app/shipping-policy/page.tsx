import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/LegalPage";
import { BUSINESS } from "@/lib/site";

export const metadata: Metadata = {
  title: "Shipping & Delivery Policy",
  description: "CV Tweak is a digital service. Paid packs are delivered online instantly after payment. Nothing is shipped.",
  alternates: { canonical: "/shipping-policy" },
};

export default function Page() {
  return (
    <LegalPage crumb="Shipping & delivery" title="Shipping &" accent="delivery.">
      <p>CV Tweak, a brand of {BUSINESS.owner}, sells <strong>digital services only</strong>. We don&apos;t sell or ship any physical products, so no shipping charges apply.</p>

      <h2>How your purchase is delivered</h2>
      <ul>
        <li>Your AI rewrites and premium templates are activated <strong>instantly</strong> on this website, in the same browser you paid from, as soon as the payment succeeds.</li>
        <li>Resumes you create are downloaded as PDF files straight from your browser.</li>
        <li>We serve customers across India, and prices are in Indian Rupees (₹).</li>
      </ul>

      <h2>If your pack doesn&apos;t appear</h2>
      <p>If your pack isn&apos;t active within 30 minutes of a successful payment, <Link href="/contact">contact us</Link> with your payment ID and we&apos;ll activate it or refund you, as described in our <Link href="/refund-policy">refund policy</Link>.</p>
    </LegalPage>
  );
}
