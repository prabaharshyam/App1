"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Arrow, Doc, Search, Spark, Upload, User } from "./Icons";
import { resumeToText } from "@/lib/resume";
import { MAX_UPLOAD_BYTES, fileKind, resumeFilePayload } from "@/lib/fileText";
import { createVersion, ensureFromLegacy, loadStore, type Version } from "@/lib/versions";
import type { JobMatch as Match, MatchResult } from "@/app/api/jobs/match/route";
import { track } from "@/lib/track";

const SAVED = "cvt_jobs_v1";
const CITIES = ["Any", "Bengaluru", "Mumbai", "Pune", "Hyderabad", "Chennai", "Delhi NCR", "Remote"];
type Mode = "builder" | "upload" | "paste";

const ago = (iso: string) => {
  if (!iso) return "";
  const d = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  return d <= 0 ? "today" : d === 1 ? "yesterday" : d < 30 ? `${d} days ago` : d < 60 ? "a month ago" : `${Math.floor(d / 30)} months ago`;
};

export default function JobMatch() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("upload");
  const [base, setBase] = useState<Version | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState("");
  const [role, setRole] = useState("");
  const [city, setCity] = useState("Any");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [res, setRes] = useState<MatchResult | null>(null);
  const [tailoring, setTailoring] = useState("");
  const out = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const s = loadStore() || ensureFromLegacy();
      const v = s?.list.find((x) => x.id === s.active) || s?.list[0];
      if (v) { setBase(v); setMode("builder"); setRole(v.resume.title || ""); }
      const saved = JSON.parse(localStorage.getItem(SAVED) || "null") as { res: MatchResult; role: string; city: string } | null;
      if (saved?.res?.matches) { setRes(saved.res); setRole(saved.role); setCity(saved.city); }
    } catch { /* ignore */ }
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
    if (!role.trim()) { setErr("Tell us the role you want, e.g. Data Analyst."); return; }
    if (mode === "upload" && !file) { setErr("Upload your resume first."); return; }
    if (mode === "paste" && text.trim().length < 150) { setErr("Paste your full resume text (it looks too short)."); return; }
    setBusy(true);
    try {
      let body: Record<string, string> = { role, city };
      if (mode === "builder" && base) body.resumeText = resumeToText(base.resume);
      if (mode === "paste") body.resumeText = text;
      if (mode === "upload" && file) {
        const p = await resumeFilePayload(file);
        body = { ...body, ...("pdfBase64" in p ? { resumePdfBase64: p.pdfBase64 } : { resumeText: p.text }) };
      }
      const r = await fetch("/api/jobs/match", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Something went wrong.");
      setRes(data);
      try { localStorage.setItem(SAVED, JSON.stringify({ res: data, role, city })); } catch { /* storage full */ }
      track("job_match", { n: data.matches.length, city, resume: mode });
      setTimeout(() => out.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    } catch (e2) { setErr((e2 as Error).message); }
    setBusy(false);
  };

  /** Save the job to the tracker with its description, as a new resume version to tailor. */
  const tailor = async (m: Match) => {
    if (!base) return;
    setTailoring(m.id);
    let jd = "";
    try { const r = await fetch(`/api/jobs/detail?id=${encodeURIComponent(m.id)}`); if (r.ok) jd = (await r.json()).text || ""; } catch { /* tailor without it */ }
    const v = createVersion({ resume: base.resume, template: base.template, style: base.style || {}, jd }, { role: m.title, company: m.company, link: m.url });
    track("job_tailor", { company: m.company, has_jd: !!jd });
    setTailoring("");
    if (!v) { setErr("You have 30 resume versions already. Delete some in the job tracker first."); return; }
    router.push(`/resume-builder?v=${v.id}`);
  };

  const modes: { id: Mode; label: string; icon: React.ReactNode }[] = [
    ...(base ? [{ id: "builder" as Mode, label: "My CV Tweak resume", icon: <User /> }] : []),
    { id: "upload", label: "Upload", icon: <Upload /> },
    { id: "paste", label: "Paste", icon: <Doc /> },
  ];

  return (
    <div className="ats-tool">
      <form className="ats-form" onSubmit={submit}>
        <div className="ats-col">
          <div className="ats-step"><span className="mono">01</span> Your resume</div>
          <div className="seg" role="tablist">
            {modes.map((m) => <button key={m.id} type="button" role="tab" aria-selected={mode === m.id} className={mode === m.id ? "on" : ""} onClick={() => setMode(m.id)}>{m.icon} {m.label}</button>)}
          </div>
          {mode === "builder" && base && <div className="iv-using"><User /> <span>Using <strong>{base.resume.name || "your resume"}</strong> · {base.label}</span></div>}
          {mode === "upload" && (
            <label className={`drop${file ? " has" : ""}`} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); onFile(e.dataTransfer.files?.[0]); }}>
              <input type="file" accept=".pdf,.docx,.doc,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword" className="sr" onChange={(e) => onFile(e.target.files?.[0])} />
              <Upload />
              {file ? <><strong>{file.name}</strong><span className="hint">{(file.size / 1024).toFixed(0)} KB · click to change</span></> : <><strong>Drop your resume here</strong><span className="hint">PDF or Word (.docx) · max 3 MB</span></>}
            </label>
          )}
          {mode === "paste" && <textarea className="textarea" rows={9} value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste your resume text…" aria-label="Resume text" />}
        </div>
        <div className="ats-col">
          <div className="ats-step"><span className="mono">02</span> What you&apos;re looking for</div>
          <div className="field"><label htmlFor="jm-role">Role you want</label><input id="jm-role" className="input" value={role} onChange={(e) => setRole(e.target.value)} maxLength={100} placeholder="e.g. Data Analyst, Backend Engineer, Account Executive" /></div>
          <div className="field"><label htmlFor="jm-city">City</label>
            <select id="jm-city" className="select" value={city} onChange={(e) => setCity(e.target.value)}>{CITIES.map((c) => <option key={c} value={c}>{c === "Any" ? "Anywhere in India" : c}</option>)}</select>
          </div>
          <p className="hint">Live openings from company career pages, refreshed every few hours. You apply on the company&apos;s own site.</p>
        </div>
        <div className="ats-submit">
          <button className="btn btn-accent btn-lg" disabled={busy}>{busy ? <><span className="spinner" /> Finding your matches…</> : <><Search /> Find my matches</>}</button>
          <span className="hint">Free, no sign-up · usually 15–30 seconds</span>
        </div>
        {err && <p className="notice err">{err}</p>}
      </form>

      <div ref={out}>
        {res && (
          <div className="ats-result jm-result">
            <p className="pf-for">{res.matches.length ? <><strong>{res.matches.length} matches</strong> for {role || "you"}{city !== "Any" ? ` in ${city}` : ""}</> : <>No strong matches for <strong>{role}</strong>{city !== "Any" ? ` in ${city}` : ""} right now.</>} · from {res.scanned.toLocaleString("en-IN")} openings at {res.companies} companies</p>
            {res.matches.length === 0 && <p className="hint">Try a broader role name (for example “Analyst” instead of “Credit Risk Analyst”) or “Anywhere in India”. New openings come in every day.</p>}
            {res.matches.map((m) => (
              <article key={m.id} className="jm-card">
                <div className="jm-top">
                  <div>
                    <h3>{m.title}</h3>
                    <p className="jm-meta">{m.company} · {m.location}{m.postedAt ? ` · ${ago(m.postedAt)}` : ""}</p>
                  </div>
                  <span className={`jm-fit ${m.fit >= 80 ? "hi" : m.fit >= 65 ? "mid" : "lo"}`} title="How well your resume fits">{m.fit}<small>fit</small></span>
                </div>
                <p className="jm-why">{m.why}</p>
                {m.gap && <p className="jm-gap"><strong>Might ask about:</strong> {m.gap}</p>}
                <div className="jm-actions">
                  {base ? (
                    <button type="button" className="btn btn-accent btn-sm" onClick={() => tailor(m)} disabled={!!tailoring}>
                      {tailoring === m.id ? <><span className="spinner sm" /> Saving…</> : <><Spark /> Tailor my resume</>}
                    </button>
                  ) : null}
                  <a className="btn btn-ghost btn-sm" href={m.url} target="_blank" rel="noopener noreferrer" onClick={() => track("job_apply_click", { company: m.company })}>View &amp; apply <Arrow /></a>
                </div>
              </article>
            ))}
            {!base && res.matches.length > 0 && (
              <div className="ats-next">
                <Spark />
                <div><strong>Tailor your resume to each job.</strong><p>Import your resume into the free builder, then one click saves a job to your tracker with a resume version made for it.</p></div>
                <Link href="/resume-builder" className="btn btn-glow">Open the builder <Arrow /></Link>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
