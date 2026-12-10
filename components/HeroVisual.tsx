"use client";
import { useEffect, useRef, useState } from "react";
import ScaledResume from "./ScaledResume";
import { sampleResume } from "@/lib/resume";
import { Spark } from "./Icons";

const SAMPLE = sampleResume();
const TARGET = 86;

/** Headline words that rise into place on load. */
export function HeroWords({ lines }: { lines: { text: string; em?: boolean }[][] }) {
  const [on, setOn] = useState(false);
  useEffect(() => { const t = setTimeout(() => setOn(true), 60); return () => clearTimeout(t); }, []);
  let i = 0;
  return (
    <>
      {lines.map((line, li) => (
        <span className="line" key={li}>
          {line.map((w, wi) => {
            const d = 60 + i++ * 70;
            return (
              <span key={wi}>
                <span className={`word${w.em ? " em-accent" : ""}${on ? " in" : ""}`} style={{ transitionDelay: `${d}ms` }}>{w.text}</span>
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
 * The hero's one authored motion moment: a deck of three resume sheets fans out in 3D,
 * then follows the pointer (mouse only) and parts slightly as the page scrolls.
 * Transforms only, so it stays smooth on mid-range phones; static when motion is reduced.
 */
export default function HeroVisual() {
  const deck = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const cards = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = setTimeout(() => setOn(true), reduce ? 0 : 150);
    if (reduce) { setScore(TARGET); return () => clearTimeout(t); }
    let raf = 0;
    const start = performance.now() + 1100;
    const tick = (now: number) => {
      const p = Math.max(0, Math.min(1, (now - start) / 1600));
      setScore(Math.round(TARGET * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { clearTimeout(t); cancelAnimationFrame(raf); };
  }, []);

  useEffect(() => {
    const el = inner.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fine = window.matchMedia("(pointer: fine)").matches;
    let px = 0, py = 0, cx = 0, cy = 0, sy = 0, cs = 0, raf = 0;
    const apply = () => {
      cx += (px - cx) * 0.08; cy += (py - cy) * 0.08; cs += (sy - cs) * 0.12;
      el.style.transform = `rotateY(${cx * 10}deg) rotateX(${-cy * 7 + cs * 6}deg) translate3d(0, ${cs * -40}px, 0)`;
      el.style.setProperty("--sheen", `${110 - (cx + 0.5) * 80}%`);
      if (cards.current) cards.current.style.transform = `translate3d(${cx * -18}px, ${cy * -14 + cs * -70}px, 0)`;
      raf = Math.abs(px - cx) + Math.abs(py - cy) + Math.abs(sy - cs) > 0.0005 ? requestAnimationFrame(apply) : 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(apply); };
    const move = (e: PointerEvent) => { px = e.clientX / window.innerWidth - 0.5; py = e.clientY / window.innerHeight - 0.5; kick(); };
    const scroll = () => { sy = Math.min(1, window.scrollY / 700); kick(); };
    if (fine) window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", scroll, { passive: true });
    return () => { window.removeEventListener("pointermove", move); window.removeEventListener("scroll", scroll); cancelAnimationFrame(raf); };
  }, []);

  return (
    <div className={`deck${on ? " on" : ""}`} ref={deck} aria-hidden="true">
      <div className="deck-inner" ref={inner}>
        <div className="sheet s3"><ScaledResume resume={SAMPLE} template="bold" /></div>
        <div className="sheet s2"><ScaledResume resume={SAMPLE} template="executive" /></div>
        <div className="sheet s1"><ScaledResume resume={SAMPLE} template="modern" /></div>
      </div>
      <div className="deck-cards" ref={cards}>
        <div className="card c1">
          <div className="k">ATS score for this job</div>
          <div className="score-line"><b>{score}</b><small>/ 100</small></div>
          <div className="bar-t"><i style={{ transform: `scaleX(${score / 100})` }} /></div>
        </div>
        <div className="card c2">
          <div className="k">Keywords added from the job post</div>
          <div className="chips-row">{["SQL", "Power BI", "A/B testing", "Stakeholders"].map((k) => <span className="chip add" key={k}>+ {k}</span>)}</div>
        </div>
        <div className="card c3"><span className="dot"><Spark /></span>Bullet rewritten, in your words</div>
      </div>
    </div>
  );
}
