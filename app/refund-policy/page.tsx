import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/LegalPage";
import { BUSINESS, PRICING } from "@/lib/site";

export const metadata: Metadata = {
  title: "Refund & Cancellation Policy",
  description: "CV Tweak refund and cancellation policy: full refund within 7 days of purchase, no subscriptions, no auto-renewal.",
  alternates: { canonical: "/refund-policy" },
};

export default function Page() {
  return (
    <LegalPage crumb="Refund & cancellation" title="Refund &" accent="cancellation.">
      <p>This policy covers purchases on CV Tweak, a brand of {BUSINESS.owner}. Our paid packs are the {PRICING.starter.name} (₹{PRICING.starter.price} for {PRICING.starter.rewrites} AI rewrites) and the {PRICING.pro.name} (₹{PRICING.pro.price} for {PRICING.pro.rewrites} AI rewrites), both including premium templates.</p>

      <h2>7-day refund</h2>
      <p>If a pack didn&apos;t help you, ask for a refund within <strong>7 days of purchase</strong> and we&apos;ll refund the full amount. You don&apos;t need to have used all your rewrites, and we won&apos;t make you jump through hoops.</p>

      <h2>How to ask for a refund</h2>
      <ol>
        <li>Write to us using the details on our <Link href="/contact">contact page</Link>.</li>
        <li>Include your payment ID or the UPI transaction reference, and the date you paid.</li>
        <li>A line on why it didn&apos;t work for you is welcome. It helps us improve, but it isn&apos;t required.</li>
      </ol>

      <h2>When you&apos;ll get your money</h2>
      <p>We confirm your request within 2 working days. Once approved, the refund goes back to your original payment method. Banks and UPI apps usually credit it within <strong>5–7 working days</strong>.</p>

      <h2>Cancellation</h2>
      <p>Packs are a one-time payment. There is <strong>no subscription and nothing renews automatically</strong>, so there is nothing to cancel. After a refund, any rewrites and premium access left in the pack are removed.</p>

      <h2>Failed or duplicate payments</h2>
      <ul>
        <li><strong>Money deducted but pack not activated:</strong> failed payments are normally reversed automatically by your bank within 5–7 working days. If it isn&apos;t, contact us with the transaction reference and we&apos;ll either activate your pack or refund it.</li>
        <li><strong>Charged twice:</strong> we refund the duplicate payment in full.</li>
      </ul>

      <h2>Exceptions</h2>
      <p>Requests made more than 7 days after purchase aren&apos;t eligible, except for failed or duplicate payments. We may decline repeated refund requests from the same person where we see clear misuse.</p>
    </LegalPage>
  );
}
