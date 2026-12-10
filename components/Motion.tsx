"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Site-wide motion, re-run per page:
 * - adds .in to .reveal and .scene elements as they scroll into view
 * - gives template cards a gentle 3D tilt under the pointer (mouse only)
 * Everything is skipped when the visitor prefers reduced motion.
 */
export default function Motion() {
  const path = usePathname();
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>(".reveal:not(.in), .scene:not(.in)"));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("in")); return; }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }),
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px" },
    );
    els.forEach((e) => io.observe(e));

    const fine = window.matchMedia("(pointer: fine)").matches;
    const cards = fine ? Array.from(document.querySelectorAll<HTMLElement>(".tpl-card")) : [];
    const offs: (() => void)[] = cards.map((card) => {
      const thumb = card.querySelector<HTMLElement>(".tpl-thumb");
      if (!thumb) return () => {};
      const move = (e: PointerEvent) => {
        const r = thumb.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        thumb.style.setProperty("--ty", `${x * 10}deg`);
        thumb.style.setProperty("--tx", `${-y * 8}deg`);
      };
      const leave = () => { thumb.style.setProperty("--ty", "0deg"); thumb.style.setProperty("--tx", "0deg"); };
      card.addEventListener("pointermove", move);
      card.addEventListener("pointerleave", leave);
      return () => { card.removeEventListener("pointermove", move); card.removeEventListener("pointerleave", leave); };
    });
    return () => { io.disconnect(); offs.forEach((f) => f()); };
  }, [path]);
  return null;
}
