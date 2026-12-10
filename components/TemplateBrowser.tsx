"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import ScaledResume from "./ScaledResume";
import { sampleResume } from "@/lib/resume";
import { CATEGORIES, TEMPLATES, getTemplate, type TemplateDef } from "@/lib/templates";

// Gallery sample uses an illustrated stand-in, so photo templates show how a headshot sits.
const SAMPLE = { ...sampleResume(), photo: "/sample-headshot.svg" };
type Filter = "All" | "Free" | (typeof CATEGORIES)[number];
const FILTERS: Filter[] = ["All", "Free", ...CATEGORIES];

/** Renders the resume only once the card is near the viewport: 45 live previews stay cheap. */
function LazyThumb({ id }: { id: string }) {
  const def = getTemplate(id);
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) { setShow(true); return; }
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setShow(true); io.disconnect(); } }, { rootMargin: "600px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className="tb-paper">{show && <ScaledResume resume={def.sample ? { ...SAMPLE, ...def.sample } : SAMPLE} template={id} />}</div>;
}

export default function TemplateBrowser({ onPick, selected, unlocked = false, dense = false }: {
  onPick?: (id: string) => void;
  selected?: string;
  unlocked?: boolean;
  dense?: boolean;
}) {
  const [filter, setFilter] = useState<Filter>("All");
  const list = useMemo(
    () => TEMPLATES.filter((t) => filter === "All" || (filter === "Free" ? !t.premium : t.category === filter)),
    [filter],
  );
  const count = (f: Filter) => TEMPLATES.filter((t) => f === "All" || (f === "Free" ? !t.premium : t.category === f)).length;

  const card = (t: TemplateDef) => {
    const inner = (
      <>
        <div className="tb-thumb">
          <LazyThumb id={t.id} />
          {!onPick && <span className="open"><span className="btn btn-accent btn-sm">Use this template</span></span>}
        </div>
        <div className="tb-meta">
          <strong>{t.name}</strong>
          {t.premium && !unlocked ? <span className="pill gold">Premium</span> : !t.premium ? <span className="pill green">Free</span> : null}
        </div>
        {!dense && <p className="tb-best">{t.bestFor}</p>}
      </>
    );
    return onPick ? (
      <button key={t.id} type="button" className={`tb-card${selected === t.id ? " on" : ""}`} onClick={() => onPick(t.id)} aria-pressed={selected === t.id}>{inner}</button>
    ) : (
      <Link key={t.id} href={`/resume-builder?template=${t.id}`} className="tb-card">{inner}</Link>
    );
  };

  return (
    <div className={`tb${dense ? " dense" : ""}`}>
      <div className="tb-filters" role="tablist" aria-label="Filter templates">
        {FILTERS.map((f) => (
          <button key={f} role="tab" aria-selected={filter === f} className={`tb-filter${filter === f ? " on" : ""}`} onClick={() => setFilter(f)}>
            {f === "Photo" ? "With photo" : f} <span>{count(f)}</span>
          </button>
        ))}
      </div>
      <div className="tb-grid">{list.map(card)}</div>
    </div>
  );
}
