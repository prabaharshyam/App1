"use client";
import { useEffect, useRef, useState } from "react";
import { Arrow, Check, Cross } from "./Icons";
import { useInView } from "./useInView";

/** Counts from `from` to `to` once, when first on screen. Shows the final number without motion. */
function CountUp({ from, to, delay = 0 }: { from: number; to: number; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const { inView, reduce } = useInView(ref, 0.6);
  const [n, setN] = useState(to);
  const done = useRef(false);
  useEffect(() => { if (!reduce && !done.current) setN(from); }, [from, reduce]);
  useEffect(() => {
    if (!inView || reduce || done.current) return;
    done.current = true;
    let raf = 0;
    const t0 = performance.now() + delay, dur = 1400;
    const step = (now: number) => {
      const k = Math.min(1, Math.max(0, (now - t0) / dur));
      setN(Math.round(from + (to - from) * (1 - Math.pow(1 - k, 4))));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduce, from, to, delay]);
  return <span ref={ref}>{n}</span>;
}

/** Before and after, side by side: the draft sits back, the rewrite comes forward. */
export default function Compare() {
  return (
    <>
      <div className="cmp2">
        <div className="cmp-card before reveal">
          <span className="cmp-badge">Your draft</span>
          <div className="cmp-role">Data Analyst application</div>
          <div className="cmp-score">48<small> / 100 ATS</small></div>
          <div className="cmp-list">
            <div className="cmp-item"><Cross /> <span>&ldquo;Responsible for working with data and making reports.&rdquo;</span></div>
            <div className="cmp-item"><Cross /> <span>Summary says &ldquo;hardworking team player&rdquo;, none of the job&apos;s keywords.</span></div>
            <div className="cmp-item"><Cross /> <span>Two-column design that screening software reads out of order.</span></div>
          </div>
        </div>
        <span className="cmp-arrow" aria-hidden="true"><Arrow /></span>
        <div className="cmp-card after reveal" data-d="2">
          <span className="cmp-badge">After CV Tweak</span>
          <div className="cmp-role">Data Analyst application</div>
          <div className="cmp-score"><CountUp from={48} to={91} delay={700} /><small> / 100 ATS</small></div>
          <div className="cmp-list">
            <div className="cmp-item" style={{ ["--i" as string]: 1 }}><Check /> <span>Built <em>Power BI</em> dashboards with <em>SQL</em>, replacing 6 manual Excel reports.</span></div>
            <div className="cmp-item" style={{ ["--i" as string]: 2 }}><Check /> <span>Summary mirrors the role: <em>A/B testing</em>, <em>stakeholder</em> reporting.</span></div>
            <div className="cmp-item" style={{ ["--i" as string]: 3 }}><Check /> <span>Clean single-column template every ATS can parse.</span></div>
          </div>
        </div>
      </div>
      <p className="cmp-hint">Illustrative example. Nothing is invented: the AI only reframes what&apos;s already true.</p>
    </>
  );
}
