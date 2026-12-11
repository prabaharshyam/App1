"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import ScorePanel, { type Check, type ScoreTab } from "./ScorePanel";
import { Arrow, Doc, Gauge, Spark, Upload } from "./Icons";
import { atsLeftToday, recordAts } from "@/lib/usage";
import { resumeToText, type Resume } from "@/lib/resume";
import { FREE_ATS_PER_DAY } from "@/lib/site";
import type { AtsResult } from "@/app/api/ats-score/route";
import type { RecruiterRead } from "@/app/api/recruiter-read/route";
import { track } from "@/lib/track";

import { MAX_UPLOAD_BYTES, fileKind, resumeFilePayload } from "@/lib/fileText";

export default function AtsChecker() {
  const [mode, setMode] = useState<"upload" | "paste">("upload");
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState("");
  const [jd, setJd] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const idle = { data: null, busy: false, err: "" };
  const [ats, setAts] = useState<Check<AtsResult>>(idle);
  const [rr, setRr] = useState<Check<RecruiterRead>>(idle);
  const [tab, setTab] = useState<ScoreTab>("ats");
  const [started, setStarted] = useState(false);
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
    const kind = fileKind(f);
    if (kind === "doc") { setErr("That's an old Word (.doc) file. Open it and use “Save as” .docx or PDF, then upload again."); return; }
    if (kind === "other") { setErr("Please upload a PDF or Word (.docx) file."); return; }
    if (f.size > MAX_UPLOAD_BYTES) { setErr("Please upload a file under 3 MB."); return; }
    setFile(f);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    if (atsLeftToday() <= 0) { setErr(`You've used today's ${FREE_ATS_PER_DAY} free checks. They reset tomorrow, or get unlimited checks with any pack.`); return; }
    if (mode === "upload" && !file) { setErr("Upload your resume first."); return; }
    if (mode === "paste" && text.trim().length < 150) { setErr("Paste your full resume text (it looks too short)."); return; }
    setBusy(true);
    let body: Record<string, string>;
    try {
      body = { resumeText: text, jobDescription: jd };
      if (mode === "upload" && file) {
        const p = await resumeFilePayload(file);
        body = "pdfBase64" in p ? { resumePdfBase64: p.pdfBase64, jobDescription: jd } : { resumeText: p.text, jobDescription: jd };
      }
    } catch (e2) { setErr((e2 as Error).message); setBusy(false); return; }

    // Both scores at once: software (ATS) and a human recruiter's 6-second skim.
    setStarted(true); setTab("ats");
    setAts({ data: null, busy: true, err: "" });
    setRr({ data: null, busy: true, err: "" });
    setTimeout(() => out.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    const call = async <T,>(url: string, set: (c: Check<T>) => void) => {
      try {
        const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
        const data = await r.json();
        if (!r.ok) throw new Error(data.error || "Something went wrong.");
        set({ data, busy: false, err: "" });
        return true;
      } catch (e2) { set({ data: null, busy: false, err: (e2 as Error).message }); return false; }
    };
    const [okA, okB] = await Promise.all([call<AtsResult>("/api/ats-score", setAts), call<RecruiterRead>("/api/recruiter-read", setRr)]);
    if (okA || okB) { recordAts(); setLeft(atsLeftToday()); track("score_check", { ats: okA, recruiter: okB, has_jd: !!jd, page: "checker" }); }
    setBusy(false);
  };

  return (
    <div className="ats-tool">
      <form className="ats-form" onSubmit={submit}>
        <div className="ats-col">
          <div className="ats-step"><span className="mono">01</span> Your resume</div>
          <div className="seg" role="tablist">
            <button type="button" role="tab" aria-selected={mode === "upload"} className={mode === "upload" ? "on" : ""} onClick={() => setMode("upload")}><Upload /> Upload file</button>
            <button type="button" role="tab" aria-selected={mode === "paste"} className={mode === "paste" ? "on" : ""} onClick={() => setMode("paste")}><Doc /> Paste text</button>
          </div>
          {mode === "upload" ? (
            <label className={`drop${file ? " has" : ""}`} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); onFile(e.dataTransfer.files?.[0]); }}>
              <input type="file" accept=".pdf,.docx,.doc,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword" className="sr" onChange={(e) => onFile(e.target.files?.[0])} />
              <Upload />
              {file ? <><strong>{file.name}</strong><span className="hint">{(file.size / 1024).toFixed(0)} KB · click to change</span></> : <><strong>Drop your resume here</strong><span className="hint">PDF or Word (.docx) · click to browse · max 3 MB</span></>}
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
            {busy ? <><span className="spinner" /> Checking your resume…</> : <><Gauge /> Check my ATS score</>}
          </button>
          <span className="hint">{Number.isFinite(left) ? `${left} of ${FREE_ATS_PER_DAY} free checks left today` : "Unlimited checks"} · Free, no sign-up</span>
        </div>
        {err && <p className="notice err">{err}</p>}
      </form>

      <div ref={out}>
        {started && (
          <div className="ats-result">
            <ScorePanel ats={ats} rr={rr} tab={tab} setTab={(t) => { setTab(t); track("score_tab", { tab: t, page: "checker" }); }} />
            {!busy && (ats.data || rr.data) && <div className="ats-next">
              <Spark />
              <div><strong>Fix these in minutes.</strong><p>Import this resume into the free builder. Spotlight Coach brings your best work forward, and AI tailors it to this exact job.</p></div>
              <Link href="/resume-builder" className="btn btn-glow">Improve my resume <Arrow /></Link>
            </div>}
          </div>
        )}
      </div>
    </div>
  );
}
