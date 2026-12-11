"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Arrow, Check, Copy, Doc, Spark, Upload, User } from "./Icons";
import { resumeToText, type Resume } from "@/lib/resume";
import { MAX_UPLOAD_BYTES, fileKind, resumeFilePayload } from "@/lib/fileText";
import { PROFILE_LIMITS as L } from "@/lib/profile";
import type { ProfileKit } from "@/app/api/profile/route";
import { track } from "@/lib/track";

const SAVED = "cvt_profile_v1";

function CopyBtn({ text, label = "Copy" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); } catch { /* clipboard blocked: user can select the text */ }
    setDone(true); setTimeout(() => setDone(false), 1600);
    track("profile_copy", { label });
  };
  return <button type="button" className="btn btn-ghost btn-xs pf-copy" onClick={copy} aria-label={`${label}: copy to clipboard`}>{done ? <><Check /> Copied</> : <><Copy /> Copy</>}</button>;
}

function Field({ title, hint, text, limit, label }: { title: string; hint?: string; text: string; limit?: number; label: string }) {
  const over = limit !== undefined && text.length > limit;
  return (
    <div className="pf-field">
      <div className="pf-fhead">
        <div><strong>{title}</strong>{hint && <span className="hint">{hint}</span>}</div>
        <CopyBtn text={text} label={label} />
      </div>
      <p className="pf-text">{text}</p>
      {limit !== undefined && <span className={`pf-count${over ? " over" : ""}`}>{text.length} / {limit} characters{over ? " (trim before pasting)" : ""}</span>}
    </div>
  );
}

function Chips({ title, hint, items, label }: { title: string; hint?: string; items: string[]; label: string }) {
  return (
    <div className="pf-field">
      <div className="pf-fhead">
        <div><strong>{title}</strong>{hint && <span className="hint">{hint}</span>}</div>
        <CopyBtn text={items.join(", ")} label={label} />
      </div>
      <div className="pf-chips">{items.map((s) => <span key={s}>{s}</span>)}</div>
    </div>
  );
}

function Wins({ items }: { items: string[] }) {
  if (!items.length) return null;
  return (
    <div className="pf-field">
      <strong>Quick wins</strong>
      <ul className="pf-wins">{items.map((w) => <li key={w}><Check /> {w}</li>)}</ul>
    </div>
  );
}

export default function ProfileOptimizer() {
  const [mode, setMode] = useState<"upload" | "paste">("upload");
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState("");
  const [role, setRole] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [kit, setKit] = useState<ProfileKit | null>(null);
  const [tab, setTab] = useState<"li" | "nk">("li");
  const [hasBuilt, setHasBuilt] = useState(false);
  const out = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      setHasBuilt(!!localStorage.getItem("cvt_resume_v1"));
      const s = JSON.parse(localStorage.getItem(SAVED) || "null") as { kit: ProfileKit; role: string } | null;
      if (s?.kit?.linkedin) { setKit(s.kit); setRole(s.role || ""); }
    } catch { /* ignore */ }
  }, []);

  const useBuilt = () => {
    try {
      const r = JSON.parse(localStorage.getItem("cvt_resume_v1") || "null") as Resume | null;
      if (r) { setText(resumeToText(r)); setMode("paste"); if (!role && r.title) setRole(r.title); }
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
    if (mode === "upload" && !file) { setErr("Upload your resume first."); return; }
    if (mode === "paste" && text.trim().length < 150) { setErr("Paste your full resume text (it looks too short)."); return; }
    setBusy(true);
    try {
      let body: Record<string, string> = { resumeText: text, targetRole: role };
      if (mode === "upload" && file) {
        const p = await resumeFilePayload(file);
        body = "pdfBase64" in p ? { resumePdfBase64: p.pdfBase64, targetRole: role } : { resumeText: p.text, targetRole: role };
      }
      const r = await fetch("/api/profile", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Something went wrong.");
      setKit(data); setTab("li");
      try { localStorage.setItem(SAVED, JSON.stringify({ kit: data, role })); } catch { /* storage full */ }
      track("profile_made", { has_role: !!role });
      setTimeout(() => out.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    } catch (e2) { setErr((e2 as Error).message); }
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
            <textarea className="textarea" rows={11} value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste your complete resume text here…" aria-label="Resume text" />
          )}
          {hasBuilt && <button type="button" className="linkish" onClick={useBuilt}>Use the resume I made in the builder</button>}
        </div>
        <div className="ats-col">
          <div className="ats-step"><span className="mono">02</span> Role you want <span className="pill">optional</span></div>
          <input className="input" value={role} onChange={(e) => setRole(e.target.value)} maxLength={120} placeholder="e.g. Data Analyst, Java Developer, HR Executive" aria-label="Role you want" />
          <div className="pf-what">
            <strong>You&apos;ll get, ready to paste:</strong>
            <ul>
              <li><Check /> 3 LinkedIn headlines and a full About section</li>
              <li><Check /> Naukri resume headline and profile summary</li>
              <li><Check /> The skills and job titles recruiters search for</li>
              <li><Check /> Quick fixes that make your profile show up more</li>
            </ul>
          </div>
        </div>
        <div className="ats-submit">
          <button className="btn btn-accent btn-lg" disabled={busy}>
            {busy ? <><span className="spinner" /> Writing your profile…</> : <><User /> Optimise my profile</>}
          </button>
          <span className="hint">Free, no sign-up · usually 20–40 seconds</span>
        </div>
        {err && <p className="notice err">{err}</p>}
      </form>

      <div ref={out}>
        {kit && (
          <div className="ats-result pf-result">
            <p className="pf-for">Optimised for <strong>{kit.targetRole}</strong></p>
            <div className="sp-tabs" role="tablist" aria-label="Profile site">
              <button type="button" role="tab" aria-selected={tab === "li"} className={tab === "li" ? "on" : ""} onClick={() => setTab("li")}>
                <User /><span><strong>LinkedIn</strong><small>Headline, About, skills</small></span>
              </button>
              <button type="button" role="tab" aria-selected={tab === "nk"} className={tab === "nk" ? "on" : ""} onClick={() => setTab("nk")}>
                <Doc /><span><strong>Naukri</strong><small>Resume headline, summary, key skills</small></span>
              </button>
            </div>
            <div role="tabpanel" className="pf-panel">
              {tab === "li" ? (
                <>
                  <div className="pf-field">
                    <strong>Headline <span className="hint">pick one · max {L.liHeadline} characters</span></strong>
                    {kit.linkedin.headlines.map((h, i) => (
                      <div className="pf-option" key={i}>
                        <p className="pf-text">{h}</p>
                        <div className="pf-orow"><span className={`pf-count${h.length > L.liHeadline ? " over" : ""}`}>{h.length} / {L.liHeadline}</span><CopyBtn text={h} label={`LinkedIn headline ${i + 1}`} /></div>
                      </div>
                    ))}
                  </div>
                  <Field title="About" hint="the first 2 lines show before “see more”" text={kit.linkedin.about} limit={L.liAbout} label="LinkedIn About" />
                  <Chips title="Skills to add" hint="pin the first 5 as top skills" items={kit.linkedin.topSkills} label="LinkedIn skills" />
                  <Chips title="“Open to work” job titles" hint="set these in your job preferences" items={kit.linkedin.jobTitles} label="LinkedIn job titles" />
                  <Wins items={kit.linkedin.quickWins} />
                </>
              ) : (
                <>
                  <Field title="Resume headline" text={kit.naukri.headline} limit={L.nkHeadline} label="Naukri headline" />
                  <Field title="Profile summary" text={kit.naukri.summary} limit={L.nkSummary} label="Naukri summary" />
                  <Chips title="Key skills" hint="add each one in Key skills" items={kit.naukri.keySkills} label="Naukri key skills" />
                  <Wins items={kit.naukri.quickWins} />
                </>
              )}
            </div>
            <div className="ats-next">
              <Spark />
              <div><strong>Make the resume match the profile.</strong><p>Recruiters check both. Build a resume in the free builder and tailor it to every job you apply for.</p></div>
              <Link href="/resume-builder" className="btn btn-glow">Open the builder <Arrow /></Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
