import type { Metadata } from "next";
import Link from "next/link";
import { BUSINESS } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact us",
  description: "Contact CV Tweak, a brand of Zereh Ventures. Questions about the resume builder, ATS checker, payments or refunds.",
  alternates: { canonical: "/contact" },
};

export default function Page() {
  const rows: [string, React.ReactNode][] = [
    ["Brand", BUSINESS.brand],
    ["Owned and operated by", BUSINESS.owner],
  ];
  if (BUSINESS.email) rows.push(["Email", <a key="e" href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a>]);
  if (BUSINESS.phone) rows.push(["Phone", <a key="p" href={`tel:${BUSINESS.phone.replace(/\s/g, "")}`}>{BUSINESS.phone}</a>]);
  if (BUSINESS.address) rows.push(["Registered address", BUSINESS.address]);

  return (
    <main>
      <section className="page-head" style={{ paddingBottom: 24 }}>
        <div className="wrap">
          <p className="crumbs"><Link href="/">Home</Link> / <span>Contact</span></p>
          <h1>Contact <span className="em-accent">us.</span></h1>
        </div>
      </section>
      <section style={{ paddingBottom: 104 }}>
        <div className="wrap">
          <div className="prose">
            <p><strong>{BUSINESS.brand} is a brand of {BUSINESS.owner}.</strong> All services, payments and refunds on this website are provided and processed by {BUSINESS.owner}.</p>
            <h2>Business details</h2>
            <table>
              <tbody>
                {rows.map(([k, v]) => (
                  <tr key={k}><th scope="row" style={{ textAlign: "left", width: "40%" }}>{k}</th><td>{v}</td></tr>
                ))}
              </tbody>
            </table>
            <h2>How we can help</h2>
            <ul>
              <li>Questions about the resume builder, templates or ATS score checker.</li>
              <li>Payments, invoices and refunds for the ₹99 and ₹249 packs (see <Link href="/pricing">pricing</Link> and our <Link href="/refund-policy">refund policy</Link>).</li>
              <li>Privacy and data requests (see our <Link href="/privacy">privacy policy</Link>).</li>
            </ul>
            <p>We reply within 2 working days.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
