"use client";
import { useEffect, useRef, useState } from "react";
import ScaledResume from "./ScaledResume";
import { sampleResume } from "@/lib/resume";
import { Spark } from "./Icons";

const SAMPLE = sampleResume();
const C = 2 * Math.PI * 26; // ring circumference

export function Aurora() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    const host = cv?.parentElement;
    if (!cv || !host) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cv.style.background = "radial-gradient(60% 60% at 25% 30%, oklch(42% 0.09 168 / .55), transparent 60%), radial-gradient(50% 50% at 78% 30%, oklch(55% 0.1 150 / .35), transparent 60%)";
      return;
    }
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let W = 0, H = 0, raf = 0, visible = true;
    const blobs = [
      { x: .22, y: .3, r: .55, c: [46, 120, 96], a: .55, sx: .00007, sy: .00005, px: 0, py: 0 },
      { x: .76, y: .25, r: .48, c: [70, 150, 120], a: .5, sx: -.00006, sy: .00008, px: 1.7, py: .6 },
      { x: .62, y: .75, r: .62, c: [120, 170, 110], a: .3, sx: .00005, sy: -.00006, px: 3.1, py: 2.2 },
      { x: .38, y: .62, r: .44, c: [40, 90, 110], a: .42, sx: -.00008, sy: -.00004, px: .9, py: 4 },
    ];
    const size = () => { W = cv.width = Math.floor(host.offsetWidth * dpr); H = cv.height = Math.floor(host.offsetHeight * dpr); };
    size();
    window.addEventListener("resize", size);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(draw); });
    io.observe(host);
    const t0 = performance.now();
    function draw(now: number) {
      raf = 0;
      if (!visible || !ctx) return;
      const t = now - t0;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      blobs.forEach((b, i) => {
        const bx = (b.x + Math.sin(t * b.sx + b.px) * 0.08) * W;
        const by = (b.y + Math.cos(t * b.sy + b.py) * 0.09) * H;
        const rad = b.r * Math.min(W, H) * (0.9 + 0.1 * Math.sin(t * 0.0004 + i));
        const g = ctx.createRadialGradient(bx, by, 0, bx, by, rad);
        g.addColorStop(0, `rgba(${b.c.join(",")},${b.a})`);
        g.addColorStop(1, `rgba(${b.c.join(",")},0)`);
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(bx, by, rad, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalCompositeOperation = "source-over";
      raf = requestAnimationFrame(draw);
    }
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener("resize", size); };
  }, []);
  return <canvas ref={ref} aria-hidden="true" />;
}

export function HeroWords({ lines }: { lines: { text: string; em?: boolean }[][] }) {
  const [on, setOn] = useState(false);
  useEffect(() => { const t = setTimeout(() => setOn(true), 120); return () => clearTimeout(t); }, []);
  let i = 0;
  return (
    <>
      {lines.map((line, li) => (
        <span className="line" key={li}>
          {line.map((w, wi) => {
            const d = 120 + i++ * 85;
            return (
              <span key={wi}>
                <span className={`word${w.em ? " em-grad" : ""}${on ? " in" : ""}`} style={{ transitionDelay: `${d}ms` }}>{w.text}</span>
                {wi < line.length - 1 ? " " : ""}
              </span>
            );
          })}
        </span>
      ))}
    </>
  );
}

export default function HeroVisual() {
  const stage = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [score, setScore] = useState(0);

  useEffect(() => {
    const target = 92;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setScore(target); return; }
    let raf = 0;
    const start = performance.now() + 700;
    const tick = (t: number) => {
      const p = Math.max(0, Math.min(1, (t - start) / 1500));
      setScore(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const st = stage.current, el = inner.current;
    if (!st || !el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !window.matchMedia("(pointer: fine)").matches) return;
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    const apply = () => {
      cx += (tx - cx) * 0.1; cy += (ty - cy) * 0.1;
      el.style.transform = `rotateY(${cx * 14}deg) rotateX(${-cy * 10}deg)`;
      el.style.setProperty("--glx", `${30 + cx * 60}%`);
      el.querySelectorAll<HTMLElement>("[data-depth]").forEach((f) => {
        const d = Number(f.dataset.depth);
        f.style.transform = `translate3d(${cx * -d}px, ${cy * -d * 0.7}px, ${d * 2}px)`;
      });
      raf = Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001 ? requestAnimationFrame(apply) : 0;
    };
    const move = (e: PointerEvent) => {
      const r = st.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - 0.5; ty = (e.clientY - r.top) / r.height - 0.5;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const leave = () => { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(apply); };
    st.addEventListener("pointermove", move);
    st.addEventListener("pointerleave", leave);
    return () => { st.removeEventListener("pointermove", move); st.removeEventListener("pointerleave", leave); cancelAnimationFrame(raf); };
  }, []);

  return (
    <div className="stage reveal" data-d="2" ref={stage} aria-hidden="true">
      <div className="stage-inner" ref={inner}>
        <div className="sheet">
          <ScaledResume resume={SAMPLE} template="modern" />
        </div>
        <div className="float score" data-depth="26">
          <div className="ring">
            <svg width="64" height="64" viewBox="0 0 64 64">
              <circle className="track" cx="32" cy="32" r="26" fill="none" strokeWidth="6" />
              <circle className="meter" cx="32" cy="32" r="26" fill="none" strokeWidth="6" strokeDasharray={C} strokeDashoffset={C * (1 - score / 100)} />
            </svg>
            <span className="val">{score}</span>
          </div>
          <div><div className="k">ATS score</div><div className="v">Strong match</div></div>
        </div>
        <div className="float chips" data-depth="34">
          <div className="k">Keywords matched</div>
          <div className="row">{["SQL", "Power BI", "Python", "A/B testing", "Stakeholders"].map((k) => <span className="chip" key={k}>{k}</span>)}</div>
        </div>
        <div className="float ai" data-depth="18"><Spark /> Rewritten by AI, in your words</div>
      </div>
    </div>
  );
}
