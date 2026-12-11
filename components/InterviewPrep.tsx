"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Arrow, Chat, Check, Doc, Spark, Upload, User } from "./Icons";
import { resumeToText, type Resume } from "@/lib/resume";
import { MAX_UPLOAD_BYTES, fileKind, resumeFilePayload } from "@/lib/fileText";
import { ensureFromLegacy, loadStore, versionName } from "@/lib/versions";
import type { InterviewPrep as Prep } from "@/app/api/interview-prep/route";
import { track } from "@/lib/track";

const SAVED = "cvt_prep_v1";
type Mode = "builder" | "upload" | "paste" | "none";

export default function InterviewPrep() {
  const [jd, setJd] = useState("");
  const [mode, setMode] = useState<Mode>("none");
  const [built, setBuilt] = useState<{ resume: Resume; label: string } | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [prep, setPrep] = useState<Prep | null>(null);
  const out = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      // ?v=<version id> comes from the job tracker: use that job's resume version and job description.
      const want = new URL(window.location.href).searchParams.get("v");
      const store = loadStore() || ensureFromLegacy();
      const v = store?.list.find((x) => x.id === (want || store.active));
      if (v) {
        setBuilt({ resume: v.resume, label: versionName(v) });
        setMode("builder");
        setJd(v.jd || (want ? "" : localStorage.getItem("cvt_jd_v1") || ""));
      } else {
        setMode("upload");
        setJd(localStorage.getItem("cvt_jd_v1") || "");
      }
      const s = JSON.parse(localStorage.getItem(SAVED) || "null") as Prep | null;
      if (s?.questions) setPrep(s);
    } catch { setMode("upload"); }
  }, []);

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
    if (jd.trim().length < 80) { setErr("Paste the full job description (it looks too short)."); return; }
    if (mode === "upload" && !file) { setErr("Upload your resume, or choose “Skip”."); return; }
    setBusy(true);
    try {
      let body: Record<string, string> = { jobDescription: jd };
      if (mode === "builder" && built) body.resumeText = resumeToText(built.resume);
      if (mode === "paste" && text.trim()) body.resumeText = text;
      if (mode === "upload" && file) {
        const p = await resumeFilePayload(file);
        if ("pdfBase64" in p) body.resumePdfBase64 = p.pdfBase64; else body.resumeText = p.text;
      }
      const r = await fetch("/api/interview-prep", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Something went wrong.");
      setPrep(data);
      try { localStorage.setItem(SAVED, JSON.stringify(data)); } catch { /* storage full */ }
      track("interview_prep", { resume: mode });
      setTimeout(() => out.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    } catch (e2) { setErr((e2 as Error).message); }
    setBusy(false);
  };

  const modes: { id: Mode; label: string; icon: React.ReactNode }[] = [
    ...(built ? [{ id: "builder" as Mode, label: "My CV Tweak resume", icon: <User /> }] : []),
    { id: "upload", label: "Upload", icon: <Upload /> },
    { id: "paste", label: "Paste", icon: <Doc /> },
    { id: "none", label: "Skip", icon: null },
  ];

  return (
    <div className="ats-tool">
      <form className="ats-form" onSubmit={submit}>
        <div className="ats-col">
          <div className="ats-step"><span className="mono">01</span> Job description</div>
          <textarea className="textarea" rows={13} value={jd} onChange={(e) => setJd(e.target.value)} aria-label="Job description"
            placeholder="Paste the job description from Naukri, LinkedIn or the company site. The more detail, the better the questions." />
        </div>
        <div className="ats-col">
          <div className="ats-step"><span className="mono">02</span> Your resume <span className="pill">for answers in your words</span></div>
          <div className="seg" role="tablist">
            {modes.map((m) => (
              <button key={m.id} type="button" role="tab" aria-selected={mode === m.id} className={mode === m.id ? "on" : ""} onClick={() => setMode(m.id)}>{m.icon} {m.label}</button>
            ))}
          </div>
          {mode === "builder" && built && (
            <div className="iv-using"><Check /> <span>Using <strong>{built.resume.name || "your resume"}</strong> · {built.label}</span></div>
          )}
          {mode === "upload" && (
            <label className={`drop${file ? " has" : ""}`} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); onFile(e.dataTransfer.files?.[0]); }}>
              <input type="file" accept=".pdf,.docx,.doc,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword" className="sr" onChange={(e) => onFile(e.target.files?.[0])} />
              <Upload />
              {file ? <><strong>{file.name}</strong><span className="hint">{(file.size / 1024).toFixed(0)} KB · click to change</span></> : <><strong>Drop your resume here</strong><span className="hint">PDF or Word (.docx) · max 3 MB</span></>}
            </label>
          )}
          {mode === "paste" && <textarea className="textarea" rows={9} value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste your resume text…" aria-label="Resume text" />}
          {mode === "none" && <p className="hint">Without a resume you still get the questions, with fill-in-the-blank answers.</p>}
          <div className="pf-what">
            <strong>Your prep pack:</strong>
            <ul>
              <li><Check /> 10 questions this panel is likely to ask, and why</li>
              <li><Check /> Sample answers built from your own experience</li>
              <li><Check /> A “tell me about yourself” pitch for this job</li>
              <li><Check /> Gaps they may probe, and smart questions to ask them</li>
            </ul>
          </div>
        </div>
        <div className="ats-submit">
          <button className="btn btn-accent btn-lg" disabled={busy}>
            {busy ? <><span className="spinner" /> Preparing your questions…</> : <><Chat /> Prepare me for this interview</>}
          </button>
          <span className="hint">Free, no sign-up · usually 30–60 seconds</span>
        </div>
        {err && <p className="notice err">{err}</p>}
      </form>

      <div ref={out}>
        {prep && (
          <div className="ats-result iv-result">
            <div className="iv-head">
              <span className="pill">Interview prep</span>
              <h2>{prep.role}{prep.company ? <span> at {prep.company}</span> : null}</h2>
              <p>{prep.whatTheyTest}</p>
            </div>

            <div className="pf-field">
              <strong>“Tell me about yourself” <span className="hint">about 60–90 seconds when spoken</span></strong>
              <p className="pf-text">{prep.pitch}</p>
            </div>

            <div className="iv-qs">
              <h3>Questions to prepare</h3>
              {prep.questions.map((q, i) => (
                <details key={i} className="iv-q" open={i === 0} onToggle={(e) => (e.currentTarget as HTMLDetailsElement).open && track("prep_question_open", { i })}>
                  <summary><span className="iv-n">{i + 1}</span><span className="iv-qt"><span className="iv-cat">{q.category}</span>{q.question}</span></summary>
                  <div className="iv-body">
                    <p><strong>Why they ask:</strong> {q.why}</p>
                    <p><strong>How to answer:</strong> {q.howToAnswer}</p>
                    <div className="iv-sample"><span>Sample answer</span><p>{q.sampleAnswer}</p></div>
                  </div>
                </details>
              ))}
            </div>

            {prep.gaps.length > 0 && (
              <div className="pf-field">
                <strong>Gaps they may probe</strong>
                {prep.gaps.map((g) => (
                  <div className="iv-gap" key={g.gap}><p className="g">{g.gap}</p><p>{g.howToHandle}</p></div>
                ))}
              </div>
            )}

            <div className="pf-field">
              <strong>Questions to ask them</strong>
              <ul className="pf-wins">{prep.askThem.map((q) => <li key={q}><Check /> {q}</li>)}</ul>
            </div>

            <div className="ats-next">
              <Spark />
              <div><strong>Is your resume ready for this job too?</strong><p>Check your ATS match for this job description, and let Spotlight Coach bring your best work forward.</p></div>
              <Link href="/ats-score-checker" className="btn btn-glow">Check my resume <Arrow /></Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
