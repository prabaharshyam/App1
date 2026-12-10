"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import AtsReport from "./AtsReport";
import { Arrow, Doc, Gauge, Spark, Upload } from "./Icons";
import { atsLeftToday, recordAts } from "@/lib/usage";
import { resumeToText, type Resume } from "@/lib/resume";
import { FREE_ATS_PER_DAY } from "@/lib/site";
import type { AtsResult } from "@/app/api/ats-score/route";

const toBase64 = (f: File) =>
  new Promise<string>((ok, bad) => {
    const rd = new FileReader();
    rd.onload = () => ok(String(rd.result).split(",")[1] || "");
    rd.onerror = () => bad(new Error("Couldn't read that file."));
    rd.readAsDataURL(f);
  });

export default function AtsChecker() {
  const [mode, setMode] = useState<"upload" | "paste">("upload");
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState("");
  const [jd, setJd] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [res, setRes] = useState<AtsResult | null>(null);
  const [left, setLeft] = useState<number>(FREE_ATS_PER_DAY);
  const [hasBuilt, setHasBuilt] = useState(false);
  const out = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLeft(atsLeftToday());
    try { setHasBuilt(!!localStorage.getItem("cvt_resume_v1")); setJd(localStorage.getItem("cvt_jd_v1") || ""); } catch { /* ignore */ }
  }, []);

  const useBuilt = () => {
    try {
      const r = JSON.parse(localStorage.getItem("cvt_resume_v1") || "null") as Resume | null;
      if (r) { setText(resumeToText(r)); setMode("paste"); }
    } catch { /* ignore */ }
  };

  const onFile = (f: File | undefined) => {
    setErr("");
    if (!f) return;
    if (f.type !== "application/pdf") { setErr("Please upload a PDF. For Word files, open it and paste the text instead."); return; }
    if (f.size > 3 * 1024 * 1024) { setErr("Please upload a PDF under 3 MB."); return; }
    setFile(f);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    if (atsLeftToday() <= 0) { setErr(`You've used today's ${FREE_ATS_PER_DAY} free checks. They reset tomorrow, or get unlimited checks with any pack.`); return; }
    if (mode === "upload" && !file) { setErr("Upload your resume PDF first."); return; }
    if (mode === "paste" && text.trim().length < 150) { setErr("Paste your full resume text (it looks too short)."); return; }
    setBusy(true); setRes(null);
    try {
      const body = mode === "upload" && file ? { resumePdfBase64: await toBase64(file), jobDescription: jd } : { resumeText: text, jobDescription: jd };
      const r = await fetch("/api/ats-score", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Something went wrong.");
      recordAts();
      setLeft(atsLeftToday());
      setRes(data);
      setTimeout(() => out.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    } catch (e2) { setErr((e2 as Error).message); } finally { setBusy(false); }
  };

  return (
    <div className="ats-tool">
      <form className="ats-form" onSubmit={submit}>
        <div className="ats-col">
          <div className="ats-step"><span className="mono">01</span> Your resume</div>
          <div className="seg" role="tablist">
            <button type="button" role="tab" aria-selected={mode === "upload"} className={mode === "upload" ? "on" : ""} onClick={() => setMode("upload")}><Upload /> Upload PDF</button>
            <button type="button" role="tab" aria-selected={mode === "paste"} className={mode === "paste" ? "on" : ""} onClick={() => setMode("paste")}><Doc /> Paste text</button>
          </div>
          {mode === "upload" ? (
            <label className={`drop${file ? " has" : ""}`} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); onFile(e.dataTransfer.files?.[0]); }}>
              <input type="file" accept="application/pdf" className="sr" onChange={(e) => onFile(e.target.files?.[0])} />
              <Upload />
              {file ? <><strong>{file.name}</strong><span className="hint">{(file.size / 1024).toFixed(0)} KB · click to change</span></> : <><strong>Drop your resume PDF here</strong><span className="hint">or click to browse · max 3 MB</span></>}
            </label>
          ) : (
            <textarea className="textarea" rows={11} value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste your complete resume text here…" />
          )}
          {hasBuilt && <button type="button" className="linkish" onClick={useBuilt}>Use the resume I made in the builder</button>}
        </div>
        <div className="ats-col">
          <div className="ats-step"><span className="mono">02</span> Job description <span className="pill">recommended</span></div>
          <textarea className="textarea" rows={11} value={jd} onChange={(e) => setJd(e.target.value)} placeholder="Paste the job description from Naukri, LinkedIn or the company site. Leave empty for a general ATS check." />
        </div>
        <div className="ats-submit">
          <button className="btn btn-accent btn-lg" disabled={busy}>
            {busy ? <><span className="spinner" /> Scoring your resume…</> : <><Gauge /> Check my ATS score</>}
          </button>
          <span className="hint">{Number.isFinite(left) ? `${left} of ${FREE_ATS_PER_DAY} free checks left today` : "Unlimited checks"} · Free, no sign-up</span>
        </div>
        {err && <p className="notice err">{err}</p>}
      </form>

      <div ref={out}>
        {busy && <div className="loading"><span className="spinner" /> <span>Reading your resume like an ATS would…</span><span className="hint">This usually takes 15–30 seconds.</span></div>}
        {res && (
          <div className="ats-result">
            <AtsReport r={res} />
            <div className="ats-next">
              <Spark />
              <div><strong>Fix these in minutes.</strong><p>Open the free builder, then let AI rewrite your resume for this exact job. Your first rewrite is free.</p></div>
              <Link href="/resume-builder" className="btn btn-glow">Improve my resume <Arrow /></Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
