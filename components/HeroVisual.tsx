"use client";
import { useEffect, useState } from "react";
import ScaledResume from "./ScaledResume";
import { sampleResume } from "@/lib/resume";
import Tape from "./Tape";

const SAMPLE = sampleResume();
const TARGET = 86;

/** Headline words that rise into place on load. */
export function HeroWords({ lines }: { lines: { text: string; em?: boolean }[][] }) {
  // Pure CSS entrance: the headline animates from first paint instead of waiting for JavaScript.
  let i = 0;
  return (
    <>
      {lines.map((line, li) => (
        <span className="line" key={li}>
          {line.map((w, wi) => {
            const d = 60 + i++ * 70;
            return (
              <span key={wi}>
                <span className={`word${w.em ? " em-accent" : ""}`} style={{ animationDelay: `${d}ms` }}>{w.text}</span>
                {wi < line.length - 1 ? " " : ""}
              </span>
            );
          })}
        </span>
      ))}
    </>
  );
}

/**
 * The hero's one authored moment: a resume being fitted. The measuring tape unrolls up the sheet's edge,
 * the chalk mark climbs to the ATS fit, then one AI change arrives tacked with basting stitches for review.
 * Illustrative example data; static when motion is reduced.
 */
export default function HeroVisual() {
  const [score, setScore] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setScore(TARGET); return; }
    let raf = 0;
    const start = performance.now() + 900;
    const tick = (now: number) => {
      const p = Math.max(0, Math.min(1, (now - start) / 1500));
      setScore(Math.round(TARGET * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="fit" aria-hidden="true">
      <Tape dir="v" value={score}>
        <span className="fit-flag"><b>{score}</b><span>ATS fit for this job</span></span>
      </Tape>
      <div className="fit-sheet"><ScaledResume resume={SAMPLE} template="modern" /></div>
      <p className="fit-cap">Sample resume and score, for illustration</p>
      <div className="tack">
        <div className="tack-k">AI rewrite, tacked for your review</div>
        <p className="tack-old">Responsible for making weekly sales reports.</p>
        <p className="tack-new"><span className="basted">Built a weekly Power BI sales dashboard used by <span className="ph">[X]</span> regional managers</span></p>
        <div className="tack-act"><span>Keep</span><span>Undo</span></div>
      </div>
    </div>
  );
}
