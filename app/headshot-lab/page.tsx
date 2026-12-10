import type { Metadata } from "next";
import HeadshotLab from "@/components/HeadshotLab";
import "./lab.css";

export const metadata: Metadata = {
  title: "Headshot lab (private)",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <main>
      <section className="page-head" style={{ paddingBottom: 16 }}>
        <div className="wrap">
          <h1>Headshot <span className="em-accent">lab.</span></h1>
          <p className="lede">Private test page. Compare AI headshot models on the same photos before we launch.</p>
        </div>
      </section>
      <section style={{ paddingBottom: 104 }}>
        <div className="wrap"><HeadshotLab /></div>
      </section>
    </main>
  );
}
