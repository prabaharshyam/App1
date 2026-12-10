"use client";
import { useEffect, useRef } from "react";
import { Check, Cross } from "./Icons";

export default function Compare() {
  const box = useRef<HTMLDivElement>(null), after = useRef<HTMLDivElement>(null), handle = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const c = box.current, a = after.current, h = handle.current;
    if (!c || !a || !h) return;
    let drag = false, kp = 50;
    const set = (pct: number) => { kp = pct; a.style.clipPath = `inset(0 0 0 ${pct}%)`; h.style.left = `${pct}%`; h.setAttribute("aria-valuenow", String(Math.round(pct))); };
    const fromX = (x: number) => { const r = c.getBoundingClientRect(); set(Math.max(0, Math.min(100, ((x - r.left) / r.width) * 100))); };
    const down = (e: PointerEvent) => { drag = true; fromX(e.clientX); };
    const move = (e: PointerEvent) => { if (drag) fromX(e.clientX); };
    const up = () => { drag = false; };
    const key = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") set(Math.max(0, kp - 5)); else if (e.key === "ArrowRight") set(Math.min(100, kp + 5)); else return;
      e.preventDefault();
    };
    c.addEventListener("pointerdown", down); window.addEventListener("pointermove", move); window.addEventListener("pointerup", up); h.addEventListener("keydown", key);

    let io: IntersectionObserver | undefined;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        io?.disconnect();
        const steps = [38, 62, 50]; let i = 0;
        const nudge = () => {
          if (i >= steps.length) { a.style.transition = h.style.transition = ""; return; }
          a.style.transition = "clip-path .55s var(--ease)"; h.style.transition = "left .55s var(--ease)";
          set(steps[i++]); setTimeout(nudge, 600);
        };
        nudge();
      }, { threshold: 0.5 });
      io.observe(c);
    }
    return () => { c.removeEventListener("pointerdown", down); window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); h.removeEventListener("keydown", key); io?.disconnect(); };
  }, []);

  return (
    <>
      <div className="compare reveal" ref={box}>
        <div className="cmp-before">
          <div className="cmp-pane">
            <span className="cmp-badge">Your draft</span>
            <div className="cmp-role">Data Analyst application</div>
            <div className="cmp-score">48<small> / 100 ATS</small></div>
            <div className="cmp-list">
              <div className="cmp-item"><Cross /> &ldquo;Responsible for working with data and making reports.&rdquo;</div>
              <div className="cmp-item"><Cross /> Summary says &ldquo;hardworking team player&rdquo;, none of the job&apos;s keywords.</div>
              <div className="cmp-item"><Cross /> Two-column design that screening software reads out of order.</div>
            </div>
          </div>
        </div>
        <div className="cmp-after" ref={after}>
          <div className="cmp-pane">
            <span className="cmp-badge">After CV Tweak</span>
            <div className="cmp-role">Data Analyst application</div>
            <div className="cmp-score">91<small> / 100 ATS</small></div>
            <div className="cmp-list">
              <div className="cmp-item"><Check /> Built <em>Power BI</em> dashboards with <em>SQL</em>, replacing 6 manual Excel reports.</div>
              <div className="cmp-item"><Check /> Summary mirrors the role: <em>A/B testing</em>, <em>stakeholder</em> reporting.</div>
              <div className="cmp-item"><Check /> Clean single-column template every ATS can parse.</div>
            </div>
          </div>
        </div>
        <div className="handle" ref={handle} tabIndex={0} role="slider" aria-label="Compare before and after" aria-valuemin={0} aria-valuemax={100} aria-valuenow={50}>
          <span className="grip"><svg viewBox="0 0 24 24"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5" /></svg></span>
        </div>
      </div>
      <p className="cmp-hint">Illustrative example. Drag the handle. Nothing is invented: the AI only reframes what&apos;s true.</p>
    </>
  );
}
