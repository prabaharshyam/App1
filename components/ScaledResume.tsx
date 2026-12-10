"use client";
import { useEffect, useRef, useState } from "react";
import ResumePreview, { type ResumeStyle } from "./ResumePreview";
import type { Resume } from "@/lib/resume";
import type { TemplateId } from "@/lib/templates";

/** Renders the 794px-wide A4 resume scaled to fit its container's width. */
export default function ScaledResume({ resume, template, watermark, fitHeight = false, style }: { resume: Resume; template: TemplateId; watermark?: boolean; fitHeight?: boolean; style?: ResumeStyle }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.4);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => {
      const w = el.clientWidth / 794;
      setScale(fitHeight ? Math.min(w, el.clientHeight / 1123) : w);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [fitHeight]);

  return (
    <div className="resume-scaler" ref={box}>
      <div style={{ position: "absolute", top: 0, left: 0, transform: `scale(${scale})`, transformOrigin: "top left" }}>
        <ResumePreview resume={resume} template={template} watermark={watermark} style={style} />
      </div>
    </div>
  );
}
